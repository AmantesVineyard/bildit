import React from 'react';
import Icon from '../../../components/AppIcon';

const ActivityFeed = ({ activities }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'info':
        return 'Info';
      case 'success':
        return 'CheckCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'error':
        return 'AlertCircle';
      case 'processing':
        return 'Activity';
      default:
        return 'Circle';
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'info':
        return 'text-accent';
      case 'success':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-error';
      case 'processing':
        return 'text-accent';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);

    if (diffSecs < 60) return `${diffSecs}s ago`;
    if (diffMins < 60) return `${diffMins}m ago`;
    return time?.toLocaleTimeString();
  };

  return (
    <div className="industrial-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Live Activity Feed</h2>
        <span className="text-xs text-muted-foreground">
          {activities?.length} events
        </span>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {activities?.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="Activity" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No activity yet</p>
          </div>
        ) : (
          activities?.map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 rounded-md hover:bg-muted/50 transition-colors duration-150">
              <Icon 
                name={getActivityIcon(activity?.type)} 
                size={16} 
                className={`${getActivityColor(activity?.type)} mt-0.5 ${activity?.type === 'processing' ? 'animate-processing' : ''}`}
              />
              
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">
                  {activity?.message}
                </p>
                
                {activity?.details && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {activity?.details}
                  </p>
                )}
                
                <span className="text-xs text-muted-foreground">
                  {formatTimestamp(activity?.timestamp)}
                </span>
              </div>

              {activity?.retryCount && activity?.retryCount > 0 && (
                <span className="text-xs bg-warning/10 text-warning px-2 py-1 rounded-full">
                  Retry {activity?.retryCount}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;