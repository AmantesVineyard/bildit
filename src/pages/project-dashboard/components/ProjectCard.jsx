import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

import DropdownMenu, { DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../../components/ui/DropdownMenu';

const ProjectCard = ({ project, onView, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const [showActions, setShowActions] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleCardClick = () => {
    // FIXED: Ensure we're passing the project ID string, not the project object
    const projectId = project?.id;
    
    // Validate project ID before navigation
    if (!projectId || typeof projectId !== 'string') {
      console.error('Invalid project ID for navigation:', projectId, project);
      return;
    }

    if (onView) {
      onView(projectId);
    } else {
      // Pass project data via state to avoid loading issues
      navigate(`/project-view/${projectId}`, {
        state: { project }
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleView = () => {
    // FIXED: Ensure proper ID handling
    const projectId = project?.id;
    
    if (!projectId || typeof projectId !== 'string') {
      console.error('Cannot view project: Invalid ID:', projectId, project);
      return;
    }
    
    if (onView) {
      onView(projectId);
    } else {
      navigate(`/project-view/${projectId}`, {
        state: { project }
      });
    }
  };

  const handleDelete = () => {
    onDelete && onDelete(project);
  };

  // 🚨 ENHANCED: Real content indicators based on actual data
  const getContentIndicators = () => {
    const indicators = [];
    
    // Real markdown file indicator
    if (project?.markdownContent && project?.markdownContent?.length > 0) {
      const sizeKB = (project?.markdownContent?.length / 1024)?.toFixed(1);
      const lineCount = project?.markdownContent?.split('\n')?.length || 0;
      indicators?.push({
        icon: 'FileText',
        label: `MD File (${sizeKB}KB, ${lineCount} lines)`,
        color: 'text-primary',
        bgColor: 'bg-primary/10'
      });
    }
    
    // Real step count indicator
    if (project?.totalSteps && project?.totalSteps > 0) {
      indicators?.push({
        icon: 'List',
        label: `${project?.totalSteps} Steps`,
        color: 'text-accent',
        bgColor: 'bg-accent/10'
      });
    }
    
    // Real component count indicator  
    if (project?.components && project?.components?.length > 0) {
      indicators?.push({
        icon: 'Package',
        label: `${project?.components?.length} Components`,
        color: 'text-success',
        bgColor: 'bg-success/10'
      });
    }

    // Processing stage indicator
    if (project?.processingStage) {
      const stageLabels = {
        'analyzing': 'AI Analyzing',
        'generating_images': 'Creating Images', 
        'creating_video': 'Building Video',
        'finalizing': 'Finishing Up'
      };
      
      indicators?.push({
        icon: 'Zap',
        label: stageLabels?.[project?.processingStage] || 'Processing',
        color: 'text-warning',
        bgColor: 'bg-warning/10'
      });
    }

    return indicators;
  };

  // 🚨 ENHANCED: Real content preview
  const getContentPreview = () => {
    if (project?.markdownContent && project?.markdownContent?.length > 0) {
      // Extract first meaningful content from markdown
      const lines = project?.markdownContent?.split('\n');
      const nonEmptyLines = lines?.filter(line => line?.trim()?.length > 0);
      const previewLines = nonEmptyLines?.slice(0, 3);
      
      return previewLines?.join(' ')?.substring(0, 150) + 
             (project?.markdownContent?.length > 150 ? '...' : '');
    }
    
    if (project?.description && project?.description?.length > 0) {
      return project?.description?.substring(0, 150) + 
             (project?.description?.length > 150 ? '...' : '');
    }
    
    return 'No content preview available';
  };

  return (
    <div className="industrial-card hover:shadow-lg transition-all duration-200 group">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className={`p-2 rounded-md ${
                project?.status === 'completed' ? 'bg-success/10' :
                project?.status === 'processing' ? 'bg-warning/10' :
                project?.status === 'failed' ? 'bg-error/10' : 'bg-muted/50'
              }`}>
                <Icon 
                  name={
                    project?.status === 'completed' ? 'CheckCircle' :
                    project?.status === 'processing' ? 'Clock' :
                    project?.status === 'failed' ? 'AlertTriangle' : 'FileText'
                  } 
                  size={16} 
                  className={
                    project?.status === 'completed' ? 'text-success' :
                    project?.status === 'processing' ? 'text-warning' :
                    project?.status === 'failed' ? 'text-error' : 'text-muted-foreground'
                  }
                />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-150">
                  {project?.name}
                </h3>
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span>{new Date(project?.createdAt)?.toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded-md font-medium ${
                    project?.status === 'completed' ? 'bg-success/10 text-success' :
                    project?.status === 'processing' ? 'bg-warning/10 text-warning' :
                    project?.status === 'failed' ? 'bg-error/10 text-error' : 'bg-muted/50 text-muted-foreground'
                  }`}>
                    {project?.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Icon name="MoreVertical" size={14} />
                <span className="sr-only">More actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handleView}>
                <Icon name="Eye" size={14} className="mr-2" />
                <span>View Project</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(project)}>
                <Icon name="Edit" size={14} className="mr-2" />
                <span>Edit Project</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowDeleteModal(true)}>
                <Icon name="Trash2" size={14} className="mr-2" />
                <span>Delete Project</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* 🎯 REAL CONTENT: Content Preview */}
        <div className="mb-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {getContentPreview()}
          </p>
        </div>

        {/* 🎯 REAL CONTENT: Content Indicators */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {getContentIndicators()?.map((indicator, index) => (
              <div
                key={index}
                className={`flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-medium ${indicator?.bgColor} ${indicator?.color}`}
              >
                <Icon name={indicator?.icon} size={12} />
                <span>{indicator?.label}</span>
              </div>
            ))}
            
            {/* Show demo indicator only if no real content */}
            {getContentIndicators()?.length === 0 && (
              <div className="flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-medium bg-muted/30 text-muted-foreground">
                <Icon name="Info" size={12} />
                <span>No content uploaded yet</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar (for processing projects) */}
        {project?.status === 'processing' && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Processing Progress</span>
              <span>{project?.processingProgress || 0}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary rounded-full h-2 transition-all duration-300"
                style={{ width: `${project?.processingProgress || 0}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleView}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors duration-150"
          >
            <Icon name="Eye" size={14} />
            <span className="text-sm font-medium">View Project</span>
          </button>
          <button
            onClick={() => onEdit?.(project)}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-150"
            title="Edit Project"
          >
            <Icon name="Edit" size={14} />
          </button>
        </div>

        {/* Processing Stage Details */}
        {project?.status === 'processing' && project?.processingStage && (
          <div className="mt-3 pt-3 border-t border-border">
            <div className="flex items-center space-x-2 text-xs">
              <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
              <span className="text-muted-foreground">
                {project?.processingStage === 'analyzing' && 'Analyzing markdown content...'}
                {project?.processingStage === 'generating_images' && 'Creating component images...'}
                {project?.processingStage === 'creating_video' && 'Building assembly video...'}
                {project?.processingStage === 'finalizing' && 'Finalizing project...'}
              </span>
            </div>
          </div>
        )}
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
              Are you sure you want to delete "{project?.name}"? This action cannot be undone.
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

export default ProjectCard;