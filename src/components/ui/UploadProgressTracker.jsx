import React from 'react';
import Icon from '../AppIcon';

const UploadProgressTracker = ({ 
  files = [], 
  onRemoveFile, 
  className = '' 
}) => {
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'uploading':
        return 'Upload';
      case 'completed':
        return 'CheckCircle';
      case 'error':
        return 'AlertCircle';
      default:
        return 'File';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'uploading':
        return 'text-accent';
      case 'completed':
        return 'text-success';
      case 'error':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  if (files?.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">
          Upload Progress ({files?.length} files)
        </h3>
        <span className="text-xs text-muted-foreground">
          {files?.filter(f => f?.status === 'completed')?.length} / {files?.length} completed
        </span>
      </div>
      <div className="space-y-2">
        {files?.map((file, index) => (
          <div key={index} className="industrial-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <Icon 
                  name={getStatusIcon(file?.status)} 
                  size={16} 
                  className={`${getStatusColor(file?.status)} ${file?.status === 'uploading' ? 'animate-processing' : ''}`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file?.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file?.size)}
                  </p>
                </div>
              </div>

              {onRemoveFile && (
                <button
                  onClick={() => onRemoveFile(index)}
                  className="p-1 text-muted-foreground hover:text-error transition-colors duration-150"
                >
                  <Icon name="X" size={14} />
                </button>
              )}
            </div>

            {/* Progress Bar */}
            {file?.status === 'uploading' && (
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-accent h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${file?.progress || 0}%` }}
                />
              </div>
            )}

            {/* Status Message */}
            {file?.status === 'error' && file?.error && (
              <p className="text-xs text-error mt-1">
                {file?.error}
              </p>
            )}

            {file?.status === 'completed' && (
              <p className="text-xs text-success mt-1">
                Upload completed successfully
              </p>
            )}
          </div>
        ))}
      </div>
      {/* Overall Progress Summary */}
      <div className="industrial-card p-3 bg-muted/50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Overall Progress</span>
          <span className="font-medium text-foreground">
            {Math.round((files?.filter(f => f?.status === 'completed')?.length / files?.length) * 100)}%
          </span>
        </div>
        <div className="w-full bg-background rounded-full h-2 mt-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-500 ease-out"
            style={{ 
              width: `${(files?.filter(f => f?.status === 'completed')?.length / files?.length) * 100}%` 
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default UploadProgressTracker;