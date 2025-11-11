import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';


const StepContentViewer = ({ 
  step, 
  stepIndex = 0, 
  totalSteps = 1, 
  onPrevious, 
  onNext, 
  onComponentClick,
  className = '' 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedComponent, setSelectedComponent] = useState(null);

  if (!step) {
    return (
      <div className="flex items-center justify-center h-full bg-muted/20 rounded-lg">
        <div className="text-center">
          <Icon name="FileText" size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No step selected</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'Eye' },
    { id: 'components', label: 'Components', icon: 'Package' },
    { id: 'instructions', label: 'Instructions', icon: 'FileText' },
    { id: 'notes', label: 'Notes', icon: 'MessageSquare' }
  ];

  const handleComponentSelect = (component) => {
    setSelectedComponent(component);
    if (onComponentClick) {
      onComponentClick(component);
    }
  };

  return (
    <div className={`bg-card rounded-lg industrial-shadow h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <span className="text-sm font-semibold text-primary">
                {stepIndex + 1}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-heading font-semibold text-foreground">
                {step?.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                Step {stepIndex + 1} of {totalSteps}
                {step?.duration && ` • ${step?.duration}`}
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              iconName="ChevronLeft"
              disabled={stepIndex === 0}
              onClick={onPrevious}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconName="ChevronRight"
              disabled={stepIndex === totalSteps - 1}
              onClick={onNext}
            >
              Next
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                activeTab === tab?.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon name={tab?.icon} size={14} />
              <span>{tab?.label}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="p-6 space-y-6">
            {/* Main Visual */}
            <div className="aspect-video bg-muted/20 rounded-lg overflow-hidden">
              {step?.videoUrl ? (
                <div className="relative w-full h-full">
                  <video
                    src={step?.videoUrl}
                    poster={step?.thumbnailUrl}
                    className="w-full h-full object-cover"
                    controls
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image
                    src={step?.imageUrl || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800"}
                    alt={step?.imageAlt || `3D visualization of ${step?.title} assembly step showing component placement and alignment`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div className="prose prose-sm max-w-none">
              <p className="text-foreground leading-relaxed">
                {step?.description}
              </p>
            </div>

            {/* Key Points */}
            {step?.keyPoints && step?.keyPoints?.length > 0 && (
              <div className="industrial-card p-4">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                  <Icon name="CheckCircle" size={16} className="text-success mr-2" />
                  Key Points
                </h3>
                <ul className="space-y-2">
                  {step?.keyPoints?.map((point, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <Icon name="ArrowRight" size={14} className="text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'components' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {step?.components?.map((component, index) => (
                <button
                  key={index}
                  onClick={() => handleComponentSelect(component)}
                  className={`industrial-card p-4 text-left transition-all duration-150 hover:border-primary/50 ${
                    selectedComponent?.id === component?.id ? 'border-primary bg-primary/5' : ''
                  }`}
                >
                  <div className="aspect-square bg-muted/20 rounded-md overflow-hidden mb-3">
                    <Image
                      src={component?.imageUrl}
                      alt={component?.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-medium text-foreground mb-1">
                    {component?.name}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    {component?.description}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Qty: {component?.quantity}
                    </span>
                    {component?.partNumber && (
                      <span className="text-muted-foreground">
                        #{component?.partNumber}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'instructions' && (
          <div className="p-6 space-y-4">
            {step?.instructions?.map((instruction, index) => (
              <div key={index} className="industrial-card p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground leading-relaxed">
                      {instruction?.text}
                    </p>
                    {instruction?.warning && (
                      <div className="mt-2 p-2 bg-warning/10 border border-warning/20 rounded-md">
                        <div className="flex items-start space-x-2">
                          <Icon name="AlertTriangle" size={14} className="text-warning mt-0.5" />
                          <p className="text-xs text-warning font-medium">
                            {instruction?.warning}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="p-6 space-y-4">
            {step?.notes?.map((note, index) => (
              <div key={index} className="industrial-card p-4">
                <div className="flex items-start space-x-3">
                  <Icon name="MessageSquare" size={16} className="text-accent mt-1" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-foreground mb-1">
                      {note?.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {note?.content}
                    </p>
                    {note?.timestamp && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Added: {new Date(note.timestamp)?.toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {(!step?.notes || step?.notes?.length === 0) && (
              <div className="text-center py-8">
                <Icon name="MessageSquare" size={48} className="text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No notes available for this step</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StepContentViewer;