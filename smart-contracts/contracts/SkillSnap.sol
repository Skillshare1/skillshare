// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SkillSnap {
    // Task status enum
    enum TaskStatus { Open, Assigned, InProgress, Completed, Cancelled }
    
    // Task structure
    struct Task {
        uint256 id;
        address payable poster;
        address payable assignee;
        string title;
        string description;
        uint256 reward;
        string location;
        string category;
        TaskStatus status;
        uint256 createdAt;
        uint256 deadline;
        bool disputed;
    }
    
    // State variables
    uint256 private taskCounter;
    mapping(uint256 => Task) public tasks;
    mapping(address => uint256[]) public posterTasks;
    mapping(address => uint256[]) public assigneeTasks;
    
    // Platform fee (2% in basis points)
    uint256 public constant PLATFORM_FEE = 200; // 2%
    uint256 public constant BASIS_POINTS = 10000;
    address payable public owner;
    
    // Events
    event TaskCreated(
        uint256 indexed taskId,
        address indexed poster,
        string title,
        uint256 reward,
        string location
    );
    
    event TaskAssigned(
        uint256 indexed taskId,
        address indexed assignee
    );
    
    event TaskCompleted(
        uint256 indexed taskId,
        address indexed poster,
        address indexed assignee,
        uint256 reward
    );
    
    event TaskCancelled(
        uint256 indexed taskId,
        address indexed poster
    );
    
    event DisputeRaised(
        uint256 indexed taskId,
        address indexed raiser
    );
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    modifier taskExists(uint256 _taskId) {
        require(_taskId > 0 && _taskId <= taskCounter, "Task does not exist");
        _;
    }
    
    modifier onlyPoster(uint256 _taskId) {
        require(tasks[_taskId].poster == msg.sender, "Only task poster can call this");
        _;
    }
    
    modifier onlyAssignee(uint256 _taskId) {
        require(tasks[_taskId].assignee == msg.sender, "Only assignee can call this");
        _;
    }
    
    constructor() {
        owner = payable(msg.sender);
        taskCounter = 0;
    }
    
    // Create a new task
    function createTask(
        string memory _title,
        string memory _description,
        string memory _location,
        string memory _category,
        uint256 _deadline
    ) external payable {
        require(msg.value > 0, "Reward must be greater than 0");
        require(_deadline > block.timestamp, "Deadline must be in the future");
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        
        taskCounter++;
        
        tasks[taskCounter] = Task({
            id: taskCounter,
            poster: payable(msg.sender),
            assignee: payable(address(0)),
            title: _title,
            description: _description,
            reward: msg.value,
            location: _location,
            category: _category,
            status: TaskStatus.Open,
            createdAt: block.timestamp,
            deadline: _deadline,
            disputed: false
        });
        
        posterTasks[msg.sender].push(taskCounter);
        
        emit TaskCreated(taskCounter, msg.sender, _title, msg.value, _location);
    }
    
    // Accept/assign a task
    function acceptTask(uint256 _taskId) external taskExists(_taskId) {
        Task storage task = tasks[_taskId];
        
        require(task.status == TaskStatus.Open, "Task is not available");
        require(task.poster != msg.sender, "Cannot accept your own task");
        require(block.timestamp <= task.deadline, "Task deadline has passed");
        
        task.assignee = payable(msg.sender);
        task.status = TaskStatus.Assigned;
        
        assigneeTasks[msg.sender].push(_taskId);
        
        emit TaskAssigned(_taskId, msg.sender);
    }
    
    // Start working on assigned task
    function startTask(uint256 _taskId) external taskExists(_taskId) onlyAssignee(_taskId) {
        Task storage task = tasks[_taskId];
        
        require(task.status == TaskStatus.Assigned, "Task is not assigned");
        require(block.timestamp <= task.deadline, "Task deadline has passed");
        
        task.status = TaskStatus.InProgress;
    }
    
    // Complete a task (called by assignee)
    function completeTask(uint256 _taskId) external taskExists(_taskId) onlyAssignee(_taskId) {
        Task storage task = tasks[_taskId];
        
        require(task.status == TaskStatus.InProgress, "Task is not in progress");
        
        task.status = TaskStatus.Completed;
        
        // Calculate platform fee
        uint256 platformFee = (task.reward * PLATFORM_FEE) / BASIS_POINTS;
        uint256 assigneeReward = task.reward - platformFee;
        
        // Transfer reward to assignee
        task.assignee.transfer(assigneeReward);
        
        // Transfer platform fee to owner
        owner.transfer(platformFee);
        
        emit TaskCompleted(_taskId, task.poster, task.assignee, assigneeReward);
    }
    
    // Cancel a task (called by poster)
    function cancelTask(uint256 _taskId) external taskExists(_taskId) onlyPoster(_taskId) {
        Task storage task = tasks[_taskId];
        
        require(
            task.status == TaskStatus.Open || task.status == TaskStatus.Assigned,
            "Cannot cancel task in this status"
        );
        
        task.status = TaskStatus.Cancelled;
        
        // Refund the poster
        task.poster.transfer(task.reward);
        
        emit TaskCancelled(_taskId, task.poster);
    }
    
    // Raise a dispute
    function raiseDispute(uint256 _taskId) external taskExists(_taskId) {
        Task storage task = tasks[_taskId];
        
        require(
            msg.sender == task.poster || msg.sender == task.assignee,
            "Only poster or assignee can raise dispute"
        );
        require(
            task.status == TaskStatus.InProgress || task.status == TaskStatus.Completed,
            "Cannot dispute task in this status"
        );
        require(!task.disputed, "Dispute already raised");
        
        task.disputed = true;
        
        emit DisputeRaised(_taskId, msg.sender);
    }
    
    // Resolve dispute (called by owner)
    function resolveDispute(uint256 _taskId, bool _favorPoster) external taskExists(_taskId) onlyOwner {
        Task storage task = tasks[_taskId];
        
        require(task.disputed, "No dispute to resolve");
        
        if (_favorPoster) {
            // Refund poster
            task.poster.transfer(task.reward);
        } else {
            // Pay assignee
            uint256 platformFee = (task.reward * PLATFORM_FEE) / BASIS_POINTS;
            uint256 assigneeReward = task.reward - platformFee;
            
            task.assignee.transfer(assigneeReward);
            owner.transfer(platformFee);
        }
        
        task.disputed = false;
        task.status = TaskStatus.Completed;
    }
    
    // Get task details
    function getTask(uint256 _taskId) external view taskExists(_taskId) returns (Task memory) {
        return tasks[_taskId];
    }
    
    // Get all open tasks
    function getOpenTasks() external view returns (uint256[] memory) {
        uint256[] memory openTasks = new uint256[](taskCounter);
        uint256 count = 0;
        
        for (uint256 i = 1; i <= taskCounter; i++) {
            if (tasks[i].status == TaskStatus.Open && block.timestamp <= tasks[i].deadline) {
                openTasks[count] = i;
                count++;
            }
        }
        
        // Resize array to actual count
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = openTasks[i];
        }
        
        return result;
    }
    
    // Get tasks posted by address
    function getPosterTasks(address _poster) external view returns (uint256[] memory) {
        return posterTasks[_poster];
    }
    
    // Get tasks assigned to address
    function getAssigneeTasks(address _assignee) external view returns (uint256[] memory) {
        return assigneeTasks[_assignee];
    }
    
    // Get contract balance
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // Withdraw platform fees (only owner)
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");
        
        owner.transfer(balance);
    }
    
    // Emergency functions
    function pause() external onlyOwner {
        // Could implement pausable pattern here
    }
    
    function unpause() external onlyOwner {
        // Could implement pausable pattern here
    }
}
