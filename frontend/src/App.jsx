import { useState, useEffect } from 'react'
// Simple wallet connection with ethers
import { ethers } from 'ethers'
import ErrorBoundary from './components/ErrorBoundary'
import TaskForm from './components/TaskForm'
import TaskCard from './components/TaskCard'
import TaskMap from './components/TaskMap'
import { taskService } from './lib/taskService'

function App() {
  const [activeTab, setActiveTab] = useState('browse')
  const [walletAddress, setWalletAddress] = useState(null)
  const [walletProvider, setWalletProvider] = useState(null)
  const [tasks, setTasks] = useState([])
  const [isLoadingTasks, setIsLoadingTasks] = useState(false)
  
  // Fetch tasks from blockchain when component mounts
  useEffect(() => {
    loadTasks();
  }, []);

  // Function to load tasks from Supabase
  const loadTasks = async () => {
    setIsLoadingTasks(true);
    try {
      const supabaseTasks = await taskService.getTasks();
      setTasks(supabaseTasks);
      console.log('Loaded tasks from Supabase:', supabaseTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  // Function to refresh tasks (can be called after posting a new task)
  const refreshTasks = () => {
    loadTasks();
  };
  
  // Sepolia network switching function
  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xAA36A7' }], // Sepolia chain ID in hex (11155111 in decimal)
      });
    } catch (switchError) {
      // If Sepolia is not added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xAA36A7',
                chainName: 'Sepolia Test Network',
                rpcUrls: ['https://sepolia.infura.io/v3/'],
                nativeCurrency: {
                  name: 'SepoliaETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
        } catch (addError) {
          console.error('Add chain error:', addError);
          throw addError;
        }
      } else {
        throw switchError;
      }
    }
  };

  // Simple wallet connection function
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        // First switch to Sepolia network
        await switchToSepolia();
        
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' })
        
        // Create provider and get signer
        const provider = new ethers.BrowserProvider(window.ethereum)
        const signer = await provider.getSigner()
        const address = await signer.getAddress()
        
        setWalletProvider(provider)
        setWalletAddress(address)
        
        console.log('Wallet connected:', address)
        console.log('Network: Sepolia Testnet')
      } else {
        alert('Please install MetaMask or another Ethereum wallet')
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      if (error.code === 4001) {
        alert('Please approve the network switch and wallet connection.')
      } else {
        alert('Failed to connect wallet. Please try again.')
      }
    }
  }
  
  const disconnectWallet = () => {
    setWalletAddress(null)
    setWalletProvider(null)
  }
  
  const authenticated = !!walletAddress
  const mockUser = { 
    email: { address: walletAddress ? `${walletAddress.slice(0, 6)}@wallet.local` : 'test@example.com' } 
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center">
                <h1 className="text-3xl font-bold text-gray-900">SkillSnap</h1>
                <span className="ml-2 text-sm text-gray-500">Decentralized Task Marketplace</span>
              </div>
              
              <div className="flex items-center space-x-4">
                {!authenticated ? (
                  <button 
                    onClick={connectWallet}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-200"
                  >
                    Connect Wallet
                  </button>
                ) : (
                  <div className="flex items-center space-x-4">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">
                        Connected
                      </div>
                      <div className="text-gray-500">
                        {walletAddress 
                          ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                          : 'No wallet'
                        }
                      </div>
                    </div>
                    <button 
                      onClick={disconnectWallet}
                      className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition duration-200"
                    >
                      Disconnect
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('browse')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'browse'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Browse Tasks
              </button>
              <button
                onClick={() => setActiveTab('post')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'post'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Post Task
              </button>
              <button
                onClick={() => setActiveTab('map')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'map'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Map View
              </button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'browse' && (
            <div>
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Available Tasks</h2>
                <button
                  onClick={refreshTasks}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-200 flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </button>
              </div>
              
              {isLoadingTasks ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600">Loading tasks from database...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No tasks available yet. Be the first to post one!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tasks.map(task => (
                    <TaskCard key={task.id} task={task} currentUser={mockUser} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'post' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Post a New Task</h2>
              <TaskForm currentUser={mockUser} walletAddress={walletAddress} onTaskCreated={refreshTasks} />
            </div>
          )}

          {activeTab === 'map' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Task Locations</h2>
              <TaskMap tasks={tasks} />
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}

export default App
