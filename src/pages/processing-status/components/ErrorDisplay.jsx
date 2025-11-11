import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ErrorDisplay = ({ error, onRetry, onCancel }) => {
  const getErrorIcon = (errorType) => {
    switch (errorType) {
      case 'network':
        return 'Wifi';
      case 'api':
        return 'Server';
      case 'file':
        return 'FileX';
      case 'processing':
        return 'AlertCircle';
      case 'rate_limit':
        return 'Clock';
      default:
        return 'AlertTriangle';
    }
  };

  const getErrorTitle = (errorType) => {
    switch (errorType) {
      case 'network':
        return 'Network Connection Error';
      case 'api':
        return 'API Service Error';
      case 'file':
        return 'File Processing Error';
      case 'processing':
        return 'Processing Failed';
      case 'rate_limit':
        return 'Rate Limit Exceeded';
      default:
        return 'Processing Error';
    }
  };

  const getErrorDescription = (errorType) => {
    switch (errorType) {
      case 'network':
        return 'Unable to connect to processing services. Please check your internet connection.';
      case 'api':
        return 'The AI processing service is temporarily unavailable. Please try again in a few minutes.';
      case 'file':
        return 'There was an issue processing your uploaded files. Please verify file formats and try again.';
      case 'processing':
        return 'The AI processing pipeline encountered an error. This may be due to complex content or service limitations.';
      case 'rate_limit':
        return 'You have reached the processing limit. Please wait before starting a new project.';
      default:
        return 'An unexpected error occurred during processing. Please try again or contact support.';
    }
  };

  const getSuggestedActions = (errorType) => {
    switch (errorType) {
      case 'network':
        return [
          'Check your internet connection',
          'Refresh the page and try again',
          'Contact support if the issue persists'
        ];
      case 'api':
        return [
          'Wait a few minutes and retry',
          'Check FAL.ai service status',
          'Try processing a simpler project first'
        ];
      case 'file':
        return [
          'Verify markdown file format is correct',
          'Ensure images are in supported formats (JPG, PNG)',
          'Check file sizes are within limits (500MB total)'
        ];
      case 'processing':
        return [
          'Simplify the markdown content',
          'Reduce the number of assembly steps',
          'Use clearer component descriptions'
        ];
      case 'rate_limit':
        return [
          `Wait ${error?.waitTime || '10 minutes'} before retrying`,
          'Consider upgrading for higher limits',
          'Process smaller projects to stay within limits'
        ];
      default:
        return [
          'Try refreshing the page',
          'Check your internet connection',
          'Contact support with error details'
        ];
    }
  };

  return (
    <div className="industrial-card p-6 border-error/20 bg-error/5">
      <div className="flex items-start space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-error/10 rounded-full">
          <Icon name={getErrorIcon(error?.type)} size={24} className="text-error" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            {getErrorTitle(error?.type)}
          </h2>
          
          <p className="text-sm text-muted-foreground mb-4">
            {getErrorDescription(error?.type)}
          </p>

          {/* Error Details */}
          {error?.message && (
            <div className="bg-background border border-border rounded-md p-3 mb-4">
              <h4 className="text-xs font-medium text-foreground mb-1">Error Details:</h4>
              <p className="text-xs text-muted-foreground font-mono">
                {error?.message}
              </p>
              {error?.code && (
                <p className="text-xs text-muted-foreground mt-1">
                  Error Code: {error?.code}
                </p>
              )}
            </div>
          )}

          {/* Suggested Actions */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-foreground mb-2">Suggested Actions:</h4>
            <ul className="space-y-1">
              {getSuggestedActions(error?.type)?.map((action, index) => (
                <li key={index} className="flex items-start space-x-2 text-sm text-muted-foreground">
                  <Icon name="ChevronRight" size={14} className="mt-0.5 text-accent" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Rate Limit Info */}
          {error?.type === 'rate_limit' && error?.queuePosition && (
            <div className="bg-warning/10 border border-warning/20 rounded-md p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Clock" size={16} className="text-warning" />
                <span className="text-sm font-medium text-warning">Queue Information</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Position in queue: {error?.queuePosition}
              </p>
              <p className="text-xs text-muted-foreground">
                Estimated wait time: {error?.estimatedWait || 'Unknown'}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            {onRetry && error?.retryable !== false && (
              <Button
                variant="default"
                iconName="RotateCcw"
                iconPosition="left"
                onClick={onRetry}
                disabled={error?.type === 'rate_limit'}
              >
                {error?.type === 'rate_limit' ? 'Retry Disabled' : 'Retry Processing'}
              </Button>
            )}
            
            {onCancel && (
              <Button
                variant="outline"
                iconName="X"
                iconPosition="left"
                onClick={onCancel}
              >
                Cancel & Return
              </Button>
            )}
            
            <Button
              variant="ghost"
              iconName="ExternalLink"
              iconPosition="left"
              onClick={() => window.open('mailto:support@bildit.ai', '_blank')}
            >
              Contact Support
            </Button>
          </div>

          {/* Retry Count */}
          {error?.retryCount && error?.retryCount > 0 && (
            <p className="text-xs text-muted-foreground mt-3">
              Retry attempt {error?.retryCount} of {error?.maxRetries || 3}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;