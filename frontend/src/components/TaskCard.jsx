const TaskCard = ({ task }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Task Image */}
      <div className="h-48 w-full overflow-hidden">
        <img
          src={task.image_url || "/defaultimg.png"}
          alt="Task"
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-gray-800">{task.title}</h3>
          <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
            {task.reward} ETH
          </span>
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-3">{task.description}</p>
      
        
        <div className="flex justify-between items-center">
          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {task.location}
          </div>
          
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-200">
            Accept Task
          </button>
        </div>
        
        <div className="mt-4 flex justify-between text-sm text-gray-500">
          <span>Posted by: {task.poster?.slice(0, 6)}...{task.poster?.slice(-4)}</span>
          <span className={`px-2 py-1 rounded-full text-xs ${
            task.status === 'open' ? 'bg-green-100 text-green-800' : 
            task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' : 
            'bg-gray-100 text-gray-800'
          }`}>
            {task.status}
          </span>
        </div>
      </div>
    </div>
  );
};export default TaskCard;
