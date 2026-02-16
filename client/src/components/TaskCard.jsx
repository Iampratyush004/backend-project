const priorityColors = {
  low: '#28a745',
  medium: '#ffc107',
  high: '#dc3545',
};

const statusLabels = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

const TaskCard = ({ task, onEdit, onDelete }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={`task-card task-status-${task.status}`}>
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span
          className="priority-badge"
          style={{ backgroundColor: priorityColors[task.priority] }}
        >
          {task.priority}
        </span>
      </div>
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      <div className="task-meta">
        <span className={`status-badge status-${task.status}`}>
          {statusLabels[task.status]}
        </span>
        <span className="task-date">Due: {formatDate(task.dueDate)}</span>
      </div>
      <div className="task-actions">
        <button onClick={onEdit} className="btn btn-sm btn-edit">
          Edit
        </button>
        <button onClick={onDelete} className="btn btn-sm btn-delete">
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
