import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';

const ProjectPreviewPanel = ({ project, matchedComponents }) => {
  const [activeTab, setActiveTab] = useState('markdown');

  const tabs = [
    { id: 'markdown', label: 'Markdown', icon: 'FileText' },
    { id: 'components', label: 'Components', icon: 'Package' },
    { id: 'matches', label: 'Matches', icon: 'Link' }
  ];

  const renderMarkdownPreview = () => {
    if (!project?.markdownContent) {
      return (
        <div className="text-center py-8">
          <Icon name="FileText" size={32} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No markdown content available</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="bg-muted/50 rounded-md p-4">
          <h4 className="text-sm font-medium text-foreground mb-2">Project: {project?.name}</h4>
          <div className="text-xs text-muted-foreground space-y-2">
            <p>Steps detected: {project?.stepsCount || 0}</p>
            <p>Components referenced: {project?.componentsCount || 0}</p>
            <p>File size: {project?.fileSize || 'Unknown'}</p>
          </div>
        </div>
        <div className="bg-background border border-border rounded-md p-4 max-h-64 overflow-y-auto">
          <pre className="text-xs text-foreground whitespace-pre-wrap font-mono">
            {project?.markdownContent?.substring(0, 1000)}
            {project?.markdownContent?.length > 1000 && '...'}
          </pre>
        </div>
      </div>
    );
  };

  const renderComponentsGrid = () => {
    if (!project?.uploadedImages || project?.uploadedImages?.length === 0) {
      return (
        <div className="text-center py-8">
          <Icon name="Package" size={32} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No component images uploaded</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {project?.uploadedImages?.map((image, index) => (
          <div key={index} className="industrial-card p-3">
            <div className="aspect-square bg-muted rounded-md overflow-hidden mb-2">
              <Image
                src={image?.url}
                alt={image?.alt}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-foreground truncate">{image?.name}</p>
            <p className="text-xs text-muted-foreground">{image?.size}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderMatches = () => {
    if (!matchedComponents || matchedComponents?.length === 0) {
      return (
        <div className="text-center py-8">
          <Icon name="Link" size={32} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Component matching in progress...</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {matchedComponents?.map((match, index) => (
          <div key={index} className="industrial-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-foreground">
                Step {match?.stepNumber}: {match?.stepTitle}
              </h4>
              <span className={`text-xs px-2 py-1 rounded-full ${
                match?.confidence > 0.8 
                  ? 'bg-success/10 text-success' 
                  : match?.confidence > 0.6 
                    ? 'bg-warning/10 text-warning' :'bg-error/10 text-error'
              }`}>
                {Math.round(match?.confidence * 100)}% match
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 bg-muted rounded-md overflow-hidden">
                <Image
                  src={match?.componentImage}
                  alt={match?.componentImageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-foreground mb-1">{match?.componentName}</p>
                <p className="text-xs text-muted-foreground">
                  Matched using CLIP embeddings
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="industrial-card p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">Project Preview</h2>
      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-muted rounded-md p-1">
        {tabs?.map((tab) => (
          <button
            key={tab?.id}
            onClick={() => setActiveTab(tab?.id)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
              activeTab === tab?.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={14} />
            <span>{tab?.label}</span>
          </button>
        ))}
      </div>
      {/* Tab Content */}
      <div className="min-h-64">
        {activeTab === 'markdown' && renderMarkdownPreview()}
        {activeTab === 'components' && renderComponentsGrid()}
        {activeTab === 'matches' && renderMatches()}
      </div>
    </div>
  );
};

export default ProjectPreviewPanel;