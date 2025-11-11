import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const ProcessingStageIndicator = ({ 
  stages, 
  currentStage, 
  projectId, 
  realTimeProgress = null 
}) => {
  const [stageProgress, setStageProgress] = useState({});
  const [animatingStages, setAnimatingStages] = useState(new Set());

  // Update progress when real-time data is provided
  useEffect(() => {
    if (realTimeProgress?.stages) {
      const newProgress = {};
      realTimeProgress?.stages?.forEach(stage => {
        newProgress[stage.stage_type] = {
          progress: stage?.progress,
          status: stage?.status,
          startedAt: stage?.started_at,
          completedAt: stage?.completed_at,
          estimatedCompletion: stage?.estimated_completion,
          errorMessage: stage?.error_message
        };
      });
      setStageProgress(newProgress);
    }
  }, [realTimeProgress]);

  // Animate progress changes
  useEffect(() => {
    Object.keys(stageProgress)?.forEach(stageType => {
      const stageData = stageProgress?.[stageType];
      if (stageData?.status === 'processing') {
        setAnimatingStages(prev => new Set(prev)?.add(stageType));
      } else {
        setAnimatingStages(prev => {
          const newSet = new Set(prev);
          newSet?.delete(stageType);
          return newSet;
        });
      }
    });
  }, [stageProgress]);

  const getStageIcon = (stage) => {
    switch (stage?.type) {
      case 'analyzing':
        return 'FileSearch';
      case 'generating_images':
        return 'Image';
      case 'creating_video':
        return 'Video';
      case 'finalizing':
        return 'CheckCircle2';
      case 'parsing':
        return 'FileText';
      case 'matching':
        return 'Search';
      case 'animation':
        return 'Video';
      case 'voiceover':
        return 'Mic';
      case 'stitching':
        return 'Layers';
      default:
        return 'Circle';
    }
  };

  const getStageStatus = (stage, index) => {
    const stageType = stage?.type;
    const realTimeData = stageProgress?.[stageType];
    
    if (realTimeData) {
      return realTimeData?.status;
    }
    
    // Fallback to static logic
    if (index < currentStage) return 'completed';
    if (index === currentStage) return 'processing';
    return 'pending';
  };

  const getStageProgress = (stage, index) => {
    const stageType = stage?.type;
    const realTimeData = stageProgress?.[stageType];
    
    if (realTimeData) {
      return realTimeData?.progress;
    }
    
    // Fallback to static progress
    return stage?.progress || 0;
  };

  const getStatusColor = (status, isAnimating = false) => {
    switch (status) {
      case 'completed':
        return 'text-success bg-success/10 border-success/20';
      case 'processing':
        return `text-accent bg-accent/10 border-accent/20 ${isAnimating ? 'animate-pulse' : ''}`;
      case 'failed':
        return 'text-error bg-error/10 border-error/20';
      case 'pending':
      default:
        return 'text-muted-foreground bg-muted border-border';
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return null;
    return new Date(timestamp)?.toLocaleTimeString();
  };

  const getEstimatedTimeRemaining = (stage) => {
    const stageType = stage?.type;
    const realTimeData = stageProgress?.[stageType];
    
    if (realTimeData?.estimatedCompletion) {
      const now = new Date();
      const estimated = new Date(realTimeData.estimatedCompletion);
      const diffMs = estimated - now;
      
      if (diffMs > 0) {
        const minutes = Math.ceil(diffMs / (1000 * 60));
        return `${minutes}m remaining`;
      }
    }
    
    return stage?.estimatedTime;
  };

  return (
    <div className="industrial-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Processing Pipeline</h2>
        
        {realTimeProgress && (
          <div className="text-sm text-muted-foreground">
            Overall: {realTimeProgress?.overall_progress || 0}%
          </div>
        )}
      </div>
      <div className="space-y-4">
        {stages?.map((stage, index) => {
          const status = getStageStatus(stage, index);
          const progress = getStageProgress(stage, index);
          const isAnimating = animatingStages?.has(stage?.type);
          const stageType = stage?.type;
          const realTimeData = stageProgress?.[stageType];
          
          return (
            <div key={stage?.id || index} className="space-y-3">
              <div className="flex items-center space-x-4">
                {/* Stage Icon */}
                <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${getStatusColor(status, isAnimating)}`}>
                  <Icon 
                    name={getStageIcon(stage)} 
                    size={20} 
                    className={`transition-all duration-300 ${
                      status === 'processing' ? 'animate-pulse' : ''
                    } ${
                      status === 'failed' ? 'animate-bounce' : ''
                    }`}
                  />
                </div>
                
                {/* Stage Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-foreground">
                      {stage?.name}
                    </h3>
                    
                    <div className="flex items-center space-x-2">
                      {/* Progress Percentage */}
                      <span className="text-xs text-muted-foreground">
                        {status === 'completed' && '✓ Complete'}
                        {status === 'processing' && `${progress}%`}
                        {status === 'failed' && '✗ Failed'}
                        {status === 'pending' && 'Waiting...'}
                      </span>
                      
                      {/* Time Info */}
                      {realTimeData?.startedAt && status !== 'pending' && (
                        <span className="text-xs text-muted-foreground">
                          Started: {formatTime(realTimeData?.startedAt)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mb-3">
                    {stage?.description}
                  </p>

                  {/* Real-time Progress Bar - Only show for active stages */}
                  {status === 'processing' && (
                    <div className="w-full bg-muted rounded-full h-2 mb-2 overflow-hidden">
                      <div 
                        className={`h-2 rounded-full transition-all duration-1000 ease-out ${
                          isAnimating 
                            ? 'bg-gradient-to-r from-accent to-accent/70 animate-pulse' :'bg-accent'
                        }`}
                        style={{ 
                          width: `${Math.min(progress, 100)}%`,
                          transition: 'width 1s ease-out'
                        }}
                      >
                        {/* Animated shine effect for processing */}
                        {isAnimating && (
                          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                        )}
                      </div>
                    </div>
                  )}

                  {/* Completed Progress Bar */}
                  {status === 'completed' && (
                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div 
                        className="bg-success h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: '100%' }}
                      />
                    </div>
                  )}

                  {/* Failed Progress Bar */}
                  {status === 'failed' && (
                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div 
                        className="bg-error h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  {/* Time Estimates and Status Messages */}
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      {status === 'processing' && (
                        <p className="text-accent">
                          {getEstimatedTimeRemaining(stage) || 'Processing...'}
                        </p>
                      )}
                      {status === 'completed' && realTimeData?.completedAt && (
                        <p className="text-success">
                          Completed at {formatTime(realTimeData?.completedAt)}
                        </p>
                      )}
                      {status === 'failed' && realTimeData?.errorMessage && (
                        <p className="text-error">
                          Error: {realTimeData?.errorMessage}
                        </p>
                      )}
                    </div>
                    
                    {/* Processing Animation Indicator */}
                    {status === 'processing' && (
                      <div className="flex items-center space-x-1">
                        <div className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Connection Line - Only show between stages, not after last one */}
              {index < stages?.length - 1 && (
                <div className="ml-6 relative">
                  <div 
                    className={`w-0.5 h-8 transition-colors duration-300 ${
                      status === 'completed' ? 'bg-success/50' :
                      status === 'processing'? 'bg-accent/50' : 'bg-border'
                    }`}
                  />
                  
                  {/* Animated progress line for active connections */}
                  {status === 'processing' && (
                    <div className="absolute top-0 left-0 w-0.5 h-8 bg-gradient-to-b from-accent to-transparent animate-pulse" />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Processing Summary */}
      {realTimeProgress && (
        <div className="mt-6 pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Current Stage:</span>
              <span className="text-foreground font-medium">
                {realTimeProgress?.current_stage || 'Initializing...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Overall Progress:</span>
              <span className="text-foreground font-medium">
                {realTimeProgress?.overall_progress || 0}%
              </span>
            </div>
            {realTimeProgress?.is_ready_for_viewing && (
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-success font-medium flex items-center">
                  <Icon name="CheckCircle" size={12} className="mr-1" />
                  Ready to View
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessingStageIndicator;