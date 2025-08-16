import { ethers } from 'ethers';
import { getContract } from './useContract';

// Fetch all tasks from the smart contract
export const fetchTasksFromBlockchain = async () => {
  try {
    console.log('Fetching tasks from blockchain...');
    console.log('Contract address:', import.meta.env.VITE_CONTRACT_ADDRESS);
    console.log('RPC URL:', import.meta.env.VITE_RPC_URL);
    
    // Get contract instance (read-only, no signer needed)
    const provider = new ethers.JsonRpcProvider(import.meta.env.VITE_RPC_URL || 'https://rpc.sepolia.org');
    const contract = new ethers.Contract(
      import.meta.env.VITE_CONTRACT_ADDRESS,
      [
        // Correct functions from the actual contract
        "function getOpenTasks() view returns (uint256[])",
        "function getTask(uint256 _taskId) view returns (tuple(uint256 id, address poster, address assignee, string title, string description, uint256 reward, string location, string category, uint8 status, uint256 createdAt, uint256 deadline, bool disputed))",
        "event TaskCreated(uint256 indexed taskId, address indexed poster, string title, uint256 reward, string location)"
      ],
      provider
    );

    console.log('Contract connected:', contract.target);

    // Get all open task IDs
    const openTaskIds = await contract.getOpenTasks();
    console.log('Open task IDs:', openTaskIds);

    const tasks = [];

    // Fetch each task by ID
    for (const taskId of openTaskIds) {
      try {
        const task = await contract.getTask(taskId);
        console.log(`Task ${taskId}:`, task);
        
        // Convert blockchain task to our format
        const formattedTask = {
          id: Number(task.id),
          title: task.title,
          description: task.description,
          location: task.location,
          category: task.category,
          deadline: new Date(Number(task.deadline) * 1000).toISOString().split('T')[0], // Convert timestamp to date
          reward: ethers.formatEther(task.reward), // Convert wei to ETH
          poster: task.poster,
          status: 'open', // These are from getOpenTasks() so they're all open
          contact: '', // This would come from Supabase or be filled separately
          image_url: "/defaultimg.png" // Default image for all tasks
        };
        
        tasks.push(formattedTask);
      } catch (error) {
        console.error(`Error fetching task ${taskId}:`, error);
      }
    }

    console.log('Fetched tasks:', tasks);
    return tasks;

  } catch (error) {
    console.error('Error fetching tasks from blockchain:', error);
    console.error('Contract address:', import.meta.env.VITE_CONTRACT_ADDRESS);
    console.error('RPC URL:', import.meta.env.VITE_RPC_URL);
    return [];
  }
};

// Helper function to format task data consistently
export const formatTaskForDisplay = (task) => {
  return {
    ...task,
    // Ensure reward is a string with proper decimal places
    reward: typeof task.reward === 'string' ? task.reward : task.reward.toString(),
    // Ensure dates are properly formatted
    deadline: task.deadline instanceof Date ? task.deadline.toISOString().split('T')[0] : task.deadline,
    // Default status if not provided
    status: task.status || 'open'
  };
};
