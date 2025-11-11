import React from 'react';
import Icon from '../../../components/AppIcon';

const RateLimitInfo = ({ rateLimitData }) => {
  const formatTimeRemaining = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getQueueStatusColor = (position) => {
    if (position <= 3) return 'text-success';
    if (position <= 10) return 'text-warning';
    return 'text-error';
  };

  if (!rateLimitData || !rateLimitData?.isActive) {
    return null;
  }

  return (
    <div className="industrial-card p-6 border-warning/20 bg-warning/5">
      <div className="flex items-start space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-warning/10 rounded-full">
          <Icon name="Clock" size={24} className="text-warning" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Rate Limit Active
          </h2>
          
          <p className="text-sm text-muted-foreground mb-4">
            You have reached the processing limit of 1 video per 10 minutes. Your project has been queued for processing.
          </p>

          {/* Queue Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-background border border-border rounded-md p-3">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Users" size={16} className="text-accent" />
                <span className="text-xs font-medium text-foreground">Queue Position</span>
              </div>
              <p className={`text-lg font-semibold ${getQueueStatusColor(rateLimitData?.queuePosition)}`}>
                #{rateLimitData?.queuePosition}
              </p>
            </div>

            <div className="bg-background border border-border rounded-md p-3">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Timer" size={16} className="text-accent" />
                <span className="text-xs font-medium text-foreground">Estimated Wait</span>
              </div>
              <p className="text-lg font-semibold text-foreground">
                {formatTimeRemaining(rateLimitData?.estimatedWaitSeconds)}
              </p>
            </div>

            <div className="bg-background border border-border rounded-md p-3">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Activity" size={16} className="text-accent" />
                <span className="text-xs font-medium text-foreground">Queue Status</span>
              </div>
              <p className="text-lg font-semibold text-accent">
                {rateLimitData?.queueStatus || 'Waiting'}
              </p>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-foreground">Processing Queue</span>
              <span className="text-xs text-muted-foreground">
                {rateLimitData?.processedToday || 0} / {rateLimitData?.dailyLimit || 50} processed today
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-warning h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.max(10, 100 - (rateLimitData?.queuePosition / rateLimitData?.totalInQueue) * 100)}%` 
                }}
              />
            </div>
          </div>

          {/* Rate Limit Details */}
          <div className="bg-background border border-border rounded-md p-3 mb-4">
            <h4 className="text-xs font-medium text-foreground mb-2">Rate Limit Information</h4>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>• Processing limit: 1 video per 10 minutes</p>
              <p>• Daily limit: {rateLimitData?.dailyLimit || 50} videos per day</p>
              <p>• Current usage: {rateLimitData?.processedToday || 0} videos today</p>
              <p>• Next available slot: {new Date(Date.now() + rateLimitData.estimatedWaitSeconds * 1000)?.toLocaleTimeString()}</p>
            </div>
          </div>

          {/* Live Updates */}
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <Icon name="RefreshCw" size={12} className="animate-spin" />
            <span>Queue position updates automatically</span>
          </div>

          {/* Upgrade Notice */}
          {rateLimitData?.showUpgradeOption && (
            <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-md">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Zap" size={16} className="text-primary" />
                <span className="text-sm font-medium text-primary">Upgrade Available</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                Upgrade to Pro for higher processing limits and priority queue access.
              </p>
              <button className="text-xs text-primary hover:underline">
                Learn more about Pro features →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RateLimitInfo;