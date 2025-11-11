import React from 'react';
import Icon from '../../../components/AppIcon';

const DashboardMetrics = ({ metrics, rateLimitStatus }) => {
  const formatTimeRemaining = (seconds) => {
    if (seconds <= 0) return '0m 0s';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const metricCards = [
    {
      title: 'Total Projects',
      value: metrics?.totalProjects,
      icon: 'FolderOpen',
      color: 'text-primary'
    },
    {
      title: 'Processing',
      value: metrics?.processingCount,
      icon: 'Activity',
      color: 'text-accent'
    },
    {
      title: 'Completed',
      value: metrics?.completedCount,
      icon: 'CheckCircle',
      color: 'text-success'
    },
    {
      title: 'Failed',
      value: metrics?.failedCount,
      icon: 'AlertCircle',
      color: 'text-error'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-6">
      {/* Metric Cards */}
      {metricCards?.map((metric, index) => (
        <div key={index} className="industrial-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {metric?.title}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {metric?.value}
              </p>
            </div>
            <div className={`p-3 rounded-full bg-muted ${metric?.color}`}>
              <Icon name={metric?.icon} size={20} />
            </div>
          </div>
        </div>
      ))}
      {/* Rate Limit Status */}
      <div className="industrial-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Rate Limit
            </p>
            {rateLimitStatus?.canCreate ? (
              <p className="text-sm font-semibold text-success mt-1">
                Available
              </p>
            ) : (
              <div className="mt-1">
                <p className="text-sm font-semibold text-warning">
                  Cooldown
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTimeRemaining(rateLimitStatus?.timeRemaining)}
                </p>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-full bg-muted ${
            rateLimitStatus?.canCreate ? 'text-success' : 'text-warning'
          }`}>
            <Icon name={rateLimitStatus?.canCreate ? "CheckCircle" : "Clock"} size={20} />
          </div>
        </div>
        
        {!rateLimitStatus?.canCreate && (
          <div className="mt-3">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-warning h-2 rounded-full transition-all duration-1000"
                style={{ 
                  width: `${((600 - rateLimitStatus?.timeRemaining) / 600) * 100}%` 
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardMetrics;