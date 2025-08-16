import { useState } from 'react';
import { ethers } from 'ethers';
import { getContract } from '../utils/useContract';
import { taskService } from '../lib/taskService';

const TaskForm = ({ currentUser, walletAddress, onTaskCreated }) => {
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    reward: '',
    location: '',
    category: 'Physical',
    deadline: '',
    contact: currentUser?.email?.address || ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const categories = [
    'Physical',
    'Digital',
    'Consulting',
    'Delivery',
    'Teaching',
    'Creative',
    'Other'
  ];

  const locations = [
    'Boston',
    'Cambridge',
    'Somerville',
    'Remote',
    'Other'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser || !walletAddress) {
      setSubmitMessage('Please connect your wallet first');
      return;
    }

    // Basic validation
    if (!taskData.title.trim()) {
      setSubmitMessage('Please enter a task title');
      return;
    }
    
    if (!taskData.description.trim()) {
      setSubmitMessage('Please enter a task description');
      return;
    }
    
    if (!taskData.reward || parseFloat(taskData.reward) <= 0) {
      setSubmitMessage('Please enter a valid reward amount');
      return;
    }
    
    if (!taskData.deadline) {
      setSubmitMessage('Please select a deadline');
      return;
    }

    // Check if deadline is in the future
    const deadlineDate = new Date(taskData.deadline);
    const now = new Date();
    if (deadlineDate <= now) {
      setSubmitMessage('Deadline must be in the future');
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      // Check if user is on the correct network
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const expectedNetworkId = parseInt(import.meta.env.VITE_NETWORK_ID);
      
      console.log('Current network:', network.chainId);
      console.log('Expected network:', expectedNetworkId);
      
      if (Number(network.chainId) !== expectedNetworkId) {
        setSubmitMessage('Please switch to Sepolia network in MetaMask');
        return;
      }

      // Convert deadline to timestamp (Unix timestamp in seconds)
      const deadlineTimestamp = Math.floor(new Date(taskData.deadline).getTime() / 1000);
      
      // Get the contract instance
      setSubmitMessage('Connecting to contract...');
      const contract = await getContract();
      
      if (!contract) {
        throw new Error('Failed to connect to contract');
      }

      // ENABLE IMAGE UPLOAD AND SUPABASE INTEGRATION
      console.log('Contract address:', import.meta.env.VITE_CONTRACT_ADDRESS);
      console.log('Network ID:', import.meta.env.VITE_NETWORK_ID);

      // Call the smart contract createTask function
      setSubmitMessage('Creating task on blockchain...');
      const rewardInWei = ethers.parseEther(taskData.reward);
      
      console.log('Creating task with params:', {
        title: taskData.title.trim(),
        description: taskData.description.trim(),
        location: taskData.location,
        category: taskData.category,
        deadline: deadlineTimestamp,
        reward: taskData.reward
      });

      const tx = await contract.createTask(
        taskData.title.trim(),
        taskData.description.trim(),
        taskData.location,
        taskData.category,
        deadlineTimestamp,
        { value: rewardInWei }
      );

      console.log('Transaction object:', tx);
      setSubmitMessage('Transaction submitted! Waiting for confirmation...');
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      // Upload image if selected
      let imageUrl = "/defaultimg.png";
      if (selectedImage) {
        setSubmitMessage('Uploading image...');
        const filename = `${walletAddress}-${Date.now()}.${selectedImage.name.split('.').pop()}`;
        imageUrl = await taskService.uploadImage(selectedImage, filename);
        console.log('Image uploaded:', imageUrl);
      }

      // Save to Supabase
      setSubmitMessage('Saving task data...');
      const newTask = {
        title: taskData.title.trim(),
        description: taskData.description.trim(),
        reward: parseFloat(taskData.reward),
        location: taskData.location,
        category: taskData.category,
        deadline: taskData.deadline,
        contact: taskData.contact || currentUser?.email?.address,
        poster_wallet: walletAddress,
        poster_email: currentUser?.email?.address,
        status: 'open',
        created_at: new Date().toISOString(),
        tx_hash: receipt.transactionHash,
        image_url: imageUrl
      };

      try {
        await taskService.createTask(newTask);
        console.log("Task saved to Supabase:", newTask);
        
        const txHash = receipt?.transactionHash || tx?.hash || 'unknown';
        setSubmitMessage(`Task posted successfully! 🎉 Transaction: ${txHash.slice(0, 10)}...`);
      } catch (supabaseError) {
        console.error('Supabase error:', supabaseError);
        const txHash = receipt?.transactionHash || tx?.hash || 'unknown';
        setSubmitMessage(`⚠️ Blockchain success (${txHash.slice(0, 10)}...), but failed to save to database. Please refresh to see your task.`);
      }
      
      // Reset form
      setTaskData({
        title: '',
        description: '',
        reward: '',
        location: '',
        category: 'Physical',
        deadline: '',
        contact: currentUser?.email?.address || ''
      });

      // Refresh task list if callback provided
      if (onTaskCreated) {
        setTimeout(() => {
          onTaskCreated();
        }, 2000); // Give blockchain time to confirm
      }

    } catch (error) {
      console.error('Error creating task:', error);
      
      if (error.code === 'ACTION_REJECTED') {
        setSubmitMessage('Transaction cancelled by user.');
      } else if (error.message?.includes('insufficient funds')) {
        setSubmitMessage('Insufficient ETH balance to create task.');
      } else if (error.message?.includes('user rejected')) {
        setSubmitMessage('Transaction rejected by user.');
      } else {
        setSubmitMessage(`Error creating task: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setTaskData({
      ...taskData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setSubmitMessage('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setSubmitMessage('Image size must be less than 5MB');
        return;
      }
      
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setSubmitMessage(''); // Clear any previous error
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('image');
    if (fileInput) fileInput.value = '';
  };

  // Get tomorrow's date as minimum deadline
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Post a Task</h2>
      
      {submitMessage && (
        <div className={`mb-4 p-4 rounded-md ${
          submitMessage.includes('successfully') || submitMessage.includes('🎉')
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {submitMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Task Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Task Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={taskData.title}
            onChange={handleChange}
            placeholder="e.g., Help me move furniture to new apartment"
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
            maxLength={100}
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Task Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={taskData.description}
            onChange={handleChange}
            rows={4}
            placeholder="Provide detailed information about the task, requirements, and expectations..."
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
            maxLength={500}
          />
          <p className="text-sm text-gray-500 mt-1">{taskData.description.length}/500 characters</p>
        </div>

        {/* Image Upload */}
        <div>
          <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
            Task Image (Optional)
          </label>
          
          {!imagePreview ? (
            <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center hover:border-gray-400 transition-colors">
              <div className="space-y-2">
                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="text-sm text-gray-600">
                  <label htmlFor="image" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                    <span>Upload an image</span>
                    <input
                      id="image"
                      name="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, JPEG up to 5MB</p>
              </div>
            </div>
          ) : (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Task preview"
                className="w-full h-48 object-cover rounded-md border border-gray-300"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="mt-2 text-sm text-gray-600">
                <span className="font-medium">{selectedImage?.name}</span>
                <span className="ml-2 text-gray-500">({(selectedImage?.size / 1024 / 1024).toFixed(2)} MB)</span>
              </div>
            </div>
          )}
        </div>

        {/* Category and Location Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              name="category"
              value={taskData.category}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location *
            </label>
            <select
              id="location"
              name="location"
              value={taskData.location}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select location</option>
              {locations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Reward and Deadline Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="reward" className="block text-sm font-medium text-gray-700 mb-2">
              Reward (ETH) *
            </label>
            <input
              type="number"
              id="reward"
              name="reward"
              value={taskData.reward}
              onChange={handleChange}
              step="0.001"
              min="0.001"
              placeholder="0.05"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <p className="text-sm text-gray-500 mt-1">Minimum: 0.001 ETH</p>
          </div>

          <div>
            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-2">
              Deadline *
            </label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              value={taskData.deadline}
              onChange={handleChange}
              min={minDate}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        {/* Contact Info */}
        <div>
          <label htmlFor="contact" className="block text-sm font-medium text-gray-700 mb-2">
            Contact Information
          </label>
          <input
            type="email"
            id="contact"
            name="contact"
            value={taskData.contact}
            onChange={handleChange}
            placeholder="your.email@example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="text-sm text-gray-500 mt-1">Contact info will be shared only after task is accepted</p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-3 px-6 rounded-md font-medium text-white transition duration-200 ${
            isSubmitting 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
          }`}
        >
          {isSubmitting ? 'Posting Task...' : 'Post Task'}
        </button>
      </form>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-blue-50 rounded-md">
        <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Your task is stored permanently on the blockchain</li>
          <li>• ETH reward is held in smart contract escrow</li>
          <li>• Funds are released automatically when task is completed</li>
          <li>• All transactions are transparent and verifiable</li>
          <li>• Contact info is shared only with accepted worker</li>
        </ul>
      </div>
    </div>
  );
};

export default TaskForm;
