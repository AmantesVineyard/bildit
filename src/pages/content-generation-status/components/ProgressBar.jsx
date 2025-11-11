import React from 'react';

const ProgressBar = ({ progress, size = 'default', className = '' }) => {
  const progressValue = Math.min(Math.max(progress, 0), 100);
  
  const sizeClasses = {
    small: 'h-1',
    default: 'h-2',
    large: 'h-4'
  };

  return (
    <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${sizeClasses?.[size]} ${className}`}>
      <div
        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300 ease-out"
        style={{ width: `${progressValue}%` }}
      />
    </div>
  );
};

export default ProgressBar;