import { useState } from 'react';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import TaskMap from '../components/TaskMap';

const Home = () => {
  const [activeTab, setActiveTab] = useState('browse');
  
  // Sample data - replace with actual data from smart contract
  const sampleTasks = [
    {
      id: 1,
      title: "Help move furniture",
      description: "Need help moving a couch and some boxes to my new apartment. Should take about 2 hours.",
      reward: "0.05",
      location: "Downtown Boston",
      poster: "0x1234567890abcdef1234567890abcdef12345678",
      status: "open"
    },
    {
      id: 2,
      title: "Dog walking service",
      description: "Looking for someone to walk my golden retriever twice a day for a week while I'm away.",
      reward: "0.1",
      location: "Cambridge",
      poster: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      status: "open"
    },
    {
      id: 3,
      title: "Website design consultation",
      description: "Need advice on improving my small business website. Remote work possible.",
      reward: "0.08",
      location: "Remote",
      poster: "0x9876543210fedcba9876543210fedcba98765432",
      status: "in-progress"
    }
  ];

  return (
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
              <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-200">
                Connect Wallet
              </button>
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
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Tasks</h2>
              <div className="flex space-x-4 mb-6">
                <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All Categories</option>
                  <option>Physical Tasks</option>
                  <option>Digital Services</option>
                  <option>Consulting</option>
                </select>
                <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All Locations</option>
                  <option>Boston</option>
                  <option>Cambridge</option>
                  <option>Remote</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sampleTasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'post' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Post a New Task</h2>
            <TaskForm />
          </div>
        )}

        {activeTab === 'map' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Task Locations</h2>
            <TaskMap tasks={sampleTasks} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
