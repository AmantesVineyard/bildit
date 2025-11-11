import React from 'react';
import Icon from '../AppIcon';

const ProjectStatusIndicator = ({ 
  status = 'pending', 
  size = 'default', 
  showLabel = true, 
  className = '' 
}) => {
  const statusConfig = {
    pending: {
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      icon: 'Clock',
      label: 'Pending'
    },
    processing: {
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      icon: 'Activity',
      label: 'Processing'
    },
    ready: {
      color: 'text-success',
      bgColor: 'bg-success/10',
      icon: 'CheckCircle',
      label: 'Ready'
    },
    failed: {
      color: 'text-error',
      bgColor: 'bg-error/10',
      icon: 'AlertCircle',
      label: 'Failed'
    }
  };

  const sizeConfig = {
    sm: {
      container: 'px-2 py-1',
      icon: 12,
      text: 'text-xs'
    },
    default: {
      container: 'px-3 py-1.5',
      icon: 14,
      text: 'text-sm'
    },
    lg: {
      container: 'px-4 py-2',
      icon: 16,
      text: 'text-base'
    }
  };

  const config = statusConfig?.[status] || statusConfig?.pending;
  const sizing = sizeConfig?.[size] || sizeConfig?.default;

  return (
    <div className={`inline-flex items-center space-x-2 rounded-full ${config?.bgColor} ${sizing?.container} ${className}`}>
      <Icon 
        name={config?.icon} 
        size={sizing?.icon} 
        className={`${config?.color} ${status === 'processing' ? 'animate-processing' : ''}`}
      />
      {showLabel && (
        <span className={`font-medium ${config?.color} ${sizing?.text}`}>
          {config?.label}
        </span>
      )}
    </div>
  );
};

export default ProjectStatusIndicator;