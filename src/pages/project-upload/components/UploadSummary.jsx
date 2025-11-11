import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import ProjectStatusIndicator from '../../../components/ui/ProjectStatusIndicator';

const UploadSummary = ({ 
  markdownFile, 
  images = [], 
  projectDetails = {},
  onStartProcessing,
  onClearAll,
  isProcessing = false,
  className = '' 
}) => {
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  const getTotalSize = () => {
    let total = markdownFile ? markdownFile?.size : 0;
    total += images?.reduce((sum, img) => sum + img?.size, 0);
    return total;
  };

  const isReadyToProcess = () => {
    const hasMarkdown = !!markdownFile;
    const hasImages = images?.length > 0;
    const hasProjectName = projectDetails?.name && projectDetails?.name?.trim()?.length > 0;
    const notProcessing = !isProcessing;
    
    console.log('🔍 Button readiness check:', {
      hasMarkdown,
      hasImages,
      hasProjectName,
      notProcessing,
      markdownFileName: markdownFile?.name,
      imagesCount: images?.length,
      projectName: projectDetails?.name
    });
    
    return hasMarkdown && hasImages && hasProjectName && notProcessing;
  };

  const getEstimatedProcessingTime = () => {
    const baseTime = 5; // 5 minutes base
    const imageTime = images?.length * 2; // 2 minutes per image
    const totalMinutes = baseTime + imageTime;
    
    if (totalMinutes < 60) {
      return `${totalMinutes} minutes`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      return `${hours}h ${minutes}m`;
    }
  };

  const handleStartProcessingClick = async () => {
    console.log('🚀 Start Processing clicked - beginning simplified flow');
    
    // Immediate validation with user feedback
    if (!markdownFile) {
      console.error('❌ Missing markdown file');
      alert('Please upload a markdown file first.');
      return;
    }

    if (!images || images?.length === 0) {
      console.error('❌ No images uploaded');
      alert('Please upload at least one component image.');
      return;
    }

    if (!projectDetails?.name?.trim()) {
      console.error('❌ Missing project name');
      alert('Please provide a project name.');
      return;
    }

    console.log('✅ All validations passed, calling onStartProcessing');
    
    // Direct call to parent handler - no complex logic here
    if (typeof onStartProcessing === 'function') {
      await onStartProcessing();
    } else {
      console.error('❌ onStartProcessing is not a function:', typeof onStartProcessing);
    }
  };

  return (
    <div className={`industrial-card ${className}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Upload Summary</h3>
          {isProcessing && (
            <ProjectStatusIndicator status="processing" size="sm" />
          )}
        </div>

        {/* Files Summary */}
        <div className="space-y-4 mb-6">
          {/* Markdown File */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <Icon name="FileText" size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {markdownFile ? markdownFile?.name : 'No markdown file selected'}
                </p>
                {markdownFile && (
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(markdownFile?.size)}
                  </p>
                )}
              </div>
            </div>
            {markdownFile && (
              <Icon name="CheckCircle" size={16} className="text-success" />
            )}
          </div>

          {/* Component Images */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-accent/10 rounded-md">
                <Icon name="Images" size={16} className="text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Component Images ({images?.length})
                </p>
                {images?.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Total: {formatFileSize(images?.reduce((sum, img) => sum + img?.size, 0))}
                  </p>
                )}
              </div>
            </div>
            {images?.length > 0 && (
              <Icon name="CheckCircle" size={16} className="text-success" />
            )}
          </div>

          {/* Project Details */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-warning/10 rounded-md">
                <Icon name="Settings" size={16} className="text-warning" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {projectDetails?.name || 'Project details incomplete'}
                </p>
                {projectDetails?.category && (
                  <p className="text-xs text-muted-foreground capitalize">
                    {projectDetails?.category} • {projectDetails?.priority} priority
                  </p>
                )}
              </div>
            </div>
            {projectDetails?.name && (
              <Icon name="CheckCircle" size={16} className="text-success" />
            )}
          </div>
        </div>

        {/* Processing Information */}
        {isReadyToProcess() && (
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-md mb-6">
            <div className="flex items-start space-x-3">
              <Icon name="Zap" size={16} className="text-primary mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary mb-1">Ready to Process</p>
                <p className="text-primary/80 mb-2">
                  Your project will be processed using AI to generate step-by-step build videos and interactive guides.
                </p>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-medium">Estimated Time:</span>
                    <br />
                    {getEstimatedProcessingTime()}
                  </div>
                  <div>
                    <span className="font-medium">Total Size:</span>
                    <br />
                    {formatFileSize(getTotalSize())}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleStartProcessingClick}
            disabled={!isReadyToProcess()}
            variant={isReadyToProcess() && !isProcessing ? "default" : "secondary"}
            size="lg"
            className="flex-1"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Icon name="Play" size={16} className="mr-2" />
                Start Processing
              </>
            )}
          </Button>

          <Button
            type="button"
            onClick={onClearAll}
            disabled={isProcessing}
            variant="outline"
            size="lg"
            className="sm:w-auto"
          >
            <Icon name="RotateCcw" size={16} className="mr-2" />
            Clear All
          </Button>
        </div>

        {/* Requirements Checklist */}
        {!isReadyToProcess() && !isProcessing && (
          <div className="mt-4 p-3 bg-muted/50 rounded-md">
            <p className="text-sm font-medium text-foreground mb-2">Requirements:</p>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <Icon 
                  name={markdownFile ? "CheckCircle" : "Circle"} 
                  size={12} 
                  className={markdownFile ? "text-success" : "text-muted-foreground"} 
                />
                <span className={markdownFile ? "text-success" : "text-muted-foreground"}>
                  Upload markdown schematic file
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon 
                  name={images?.length > 0 ? "CheckCircle" : "Circle"} 
                  size={12} 
                  className={images?.length > 0 ? "text-success" : "text-muted-foreground"} 
                />
                <span className={images?.length > 0 ? "text-success" : "text-muted-foreground"}>
                  Add component images
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon 
                  name={projectDetails?.name ? "CheckCircle" : "Circle"} 
                  size={12} 
                  className={projectDetails?.name ? "text-success" : "text-muted-foreground"} 
                />
                <span className={projectDetails?.name ? "text-success" : "text-muted-foreground"}>
                  Complete project details
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadSummary;