import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';



const ProjectHeader = ({ project, onExport, onEdit, onDelete }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showFullContent, setShowFullContent] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString)?.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 🚨 ENHANCED: Real markdown content display with debugging
  const renderMarkdownContent = () => {
    console.log('🔍 ProjectHeader: Rendering markdown content for project:', {
      projectId: project?.id,
      projectName: project?.name,
      hasMarkdownContent: !!project?.markdownContent,
      markdownContentType: typeof project?.markdownContent,
      markdownContentLength: project?.markdownContent?.length || 0,
      markdownFilePath: project?.markdownFilePath,
      projectKeys: Object.keys(project || {})
    });

    if (!project?.markdownContent || project?.markdownContent?.trim() === '') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">Markdown Content Status</h4>
            <div className="text-xs text-muted-foreground">
              {project?.markdownFilePath ? 'File uploaded but content not loaded' : 'No file uploaded'}
            </div>
          </div>
          <div className="bg-muted/30 border border-border rounded-md p-4">
            <div className="text-center text-muted-foreground">
              <div className="text-sm italic mb-2">
                No markdown content available
              </div>
              {project?.markdownFilePath && (
                <div className="text-xs">
                  File path: {project?.markdownFilePath}
                  <br />
                  This usually means the file was uploaded but content extraction failed.
                  <br />
                  Try re-uploading your markdown file.
                </div>
              )}
              {!project?.markdownFilePath && (
                <div className="text-xs">
                  No markdown file has been uploaded for this project.
                  <br />
                  Edit the project to add markdown content.
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Content exists - display it
    const contentLength = project?.markdownContent?.length || 0;
    const lineCount = project?.markdownContent?.split('\n')?.length || 0;
    const wordCount = project?.markdownContent?.split(/\s+/)?.filter(word => word?.length > 0)?.length || 0;
    
    // Determine preview length based on content size
    const previewLength = contentLength > 5000 ? 1500 : contentLength > 2000 ? 1000 : 2000;
    const isContentTruncated = contentLength > previewLength;
    const displayContent = showFullContent || !isContentTruncated 
      ? project?.markdownContent 
      : project?.markdownContent?.substring(0, previewLength) + '...';

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-foreground">Uploaded Markdown Content</h4>
          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
            <span>{lineCount} lines</span>
            <span>{wordCount} words</span>
            <span>{(contentLength / 1024)?.toFixed(1)}KB</span>
          </div>
        </div>
        
        <div className="bg-muted/30 border border-border rounded-md overflow-hidden">
          <div className={`p-3 overflow-y-auto ${showFullContent ? 'max-h-96' : 'max-h-64'}`}>
            <pre className="text-xs text-foreground whitespace-pre-wrap font-mono leading-relaxed">
              {displayContent}
            </pre>
          </div>
          
          {isContentTruncated && (
            <div className="border-t border-border bg-muted/50 px-3 py-2 flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                {showFullContent 
                  ? `Showing full content: ${contentLength} characters` 
                  : `Content truncated for preview. Full content: ${contentLength} characters`
                }
              </div>
              <button
                onClick={() => setShowFullContent(!showFullContent)}
                className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
              >
                {showFullContent ? 'Show Less' : 'Show Full Content'}
              </button>
            </div>
          )}
        </div>

        {/* Content metadata for debugging */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center justify-between">
            <span>Content loaded successfully</span>
            <span className="text-success">✓ Ready for processing</span>
          </div>
          {project?.markdownFilePath && (
            <div className="flex items-center justify-between">
              <span>Storage path</span>
              <span className="font-mono truncate max-w-xs">{project?.markdownFilePath}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete();
    }
    setShowDeleteModal(false);
  };

  return (
    <div className="industrial-card">
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Project Info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Title and Status */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <Icon name="FileText" size={20} className="text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">{project?.name}</h1>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center space-x-1">
                        <Icon name="Calendar" size={14} />
                        <span>{new Date(project?.createdAt)?.toLocaleDateString()}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Icon name="Clock" size={14} />
                        <span>{project?.videoDuration || 'N/A'}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Icon name="HardDrive" size={14} />
                        <span>{project?.videoSize ? `${project?.videoSize} MB` : 'N/A'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {project?.description && (
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {project?.description}
                  </p>
                )}

                {/* 🎯 REAL CONTENT: Display actual uploaded markdown */}
                {renderMarkdownContent()}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="p-2 text-muted-foreground hover:text-error hover:bg-error/10 rounded-md transition-colors duration-150"
                  title="Delete Project"
                >
                  <Icon name="Trash2" size={16} />
                </button>
                <button
                  onClick={onEdit}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-150"
                  title="Edit Project" 
                >
                  <Icon name="Edit" size={16} />
                </button>
              </div>
            </div>

            {/* Project Tags */}
            <div className="flex items-center space-x-2">
              {project?.category && (
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-md font-medium">
                  {project?.category}
                </span>
              )}
              {project?.priority && (
                <span className={`px-2 py-1 text-xs rounded-md font-medium ${
                  project?.priority === 'high' ? 'bg-error/10 text-error' :
                  project?.priority === 'medium'? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                }`}>
                  {project?.priority} priority
                </span>
              )}
              <span className={`px-2 py-1 text-xs rounded-md font-medium ${
                project?.status === 'completed' ? 'bg-success/10 text-success' :
                project?.status === 'processing' ? 'bg-warning/10 text-warning' :
                project?.status === 'failed'? 'bg-error/10 text-error' : 'bg-muted/50 text-muted-foreground'
              }`}>
                {project?.status}
              </span>
            </div>
          </div>

          {/* Right Column - Project Stats & Actions */}
          <div className="space-y-4">
            <div className="industrial-card bg-background">
              <div className="p-4">
                <h3 className="text-lg font-semibold text-foreground mb-3">Project Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Steps</span>
                    <span className="text-sm font-medium text-foreground">{project?.totalSteps || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Components</span>
                    <span className="text-sm font-medium text-foreground">{project?.components?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Processing</span>
                    <span className="text-sm font-medium text-foreground">{project?.processingProgress || 0}%</span>
                  </div>
                  {project?.markdownContent && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Content Size</span>
                      <span className="text-sm font-medium text-foreground">
                        {(project?.markdownContent?.length / 1024)?.toFixed(1)}KB
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Export Options */}
            <div className="industrial-card bg-background">
              <div className="p-4">
                <h3 className="text-lg font-semibold text-foreground mb-3">Export Options</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => onExport?.('pdf')}
                    className="w-full flex items-center space-x-3 p-3 text-left border border-border hover:bg-muted/50 rounded-md transition-colors duration-150"
                  >
                    <Icon name="FileText" size={16} className="text-primary" />
                    <div>
                      <div className="text-sm font-medium text-foreground">PDF Guide</div>
                      <div className="text-xs text-muted-foreground">Complete assembly instructions</div>
                    </div>
                  </button>
                  <button
                    onClick={() => onExport?.('video')}
                    className="w-full flex items-center space-x-3 p-3 text-left border border-border hover:bg-muted/50 rounded-md transition-colors duration-150"
                  >
                    <Icon name="Play" size={16} className="text-accent" />
                    <div>
                      <div className="text-sm font-medium text-foreground">Video Tutorial</div>
                      <div className="text-xs text-muted-foreground">Animated build process</div>
                    </div>
                  </button>
                  <button
                    onClick={() => onExport?.('interactive')}
                    className="w-full flex items-center space-x-3 p-3 text-left border border-border hover:bg-muted/50 rounded-md transition-colors duration-150"
                  >
                    <Icon name="MousePointer" size={16} className="text-success" />
                    <div>
                      <div className="text-sm font-medium text-foreground">Interactive Guide</div>
                      <div className="text-xs text-muted-foreground">Step-by-step walkthrough</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-error/10 rounded-md">
                <Icon name="AlertTriangle" size={20} className="text-error" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Delete Project</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete "{project?.name}"? This action cannot be undone and will remove all associated files and data.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground border border-border hover:bg-muted rounded-md transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm bg-error text-error-foreground hover:bg-error/90 rounded-md transition-colors duration-150"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectHeader;