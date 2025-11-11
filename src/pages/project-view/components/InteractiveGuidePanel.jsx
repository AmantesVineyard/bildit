import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const InteractiveGuidePanel = ({ steps, currentStep, onStepChange, onTogglePanel }) => {
  const [expandedStep, setExpandedStep] = useState(currentStep);
  const [showAnimations, setShowAnimations] = useState(true);

  const handleStepClick = (stepIndex) => {
    setExpandedStep(expandedStep === stepIndex ? null : stepIndex);
    if (onStepChange) {
      onStepChange(stepIndex);
    }
  };

  const getStepStatus = (stepIndex) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'current';
    return 'pending';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return 'CheckCircle';
      case 'current':
        return 'Play';
      default:
        return 'Circle';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-success';
      case 'current':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="bg-card rounded-lg industrial-shadow h-full flex flex-col">
      {/* Panel Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Interactive Guide
          </h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              iconName={showAnimations ? "Eye" : "EyeOff"}
              onClick={() => setShowAnimations(!showAnimations)}
              title="Toggle Animations"
            />
            <Button
              variant="ghost"
              size="sm"
              iconName="X"
              onClick={onTogglePanel}
              title="Close Panel"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span>Step {currentStep + 1} of {steps?.length}</span>
          <div className="flex-1 bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps?.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
      {/* Steps List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-3">
          {steps?.map((step, index) => {
            const status = getStepStatus(index);
            const isExpanded = expandedStep === index;
            
            return (
              <div
                key={step?.id}
                className={`border rounded-md transition-all duration-200 ${
                  status === 'current' ?'border-primary bg-primary/5' :'border-border hover:border-accent'
                }`}
              >
                {/* Step Header */}
                <button
                  onClick={() => handleStepClick(index)}
                  className="w-full p-4 text-left flex items-center space-x-3 hover:bg-muted/50 transition-colors"
                >
                  <Icon 
                    name={getStatusIcon(status)} 
                    size={20} 
                    className={getStatusColor(status)}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground mb-1">
                      {step?.title}
                    </h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {step?.description}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">
                      {step?.duration}
                    </span>
                    <Icon 
                      name={isExpanded ? "ChevronUp" : "ChevronDown"} 
                      size={16} 
                      className="text-muted-foreground"
                    />
                  </div>
                </button>
                {/* Expanded Step Content */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-border animate-slide-in">
                    <div className="pt-4 space-y-4">
                      {/* Step Instructions */}
                      <div>
                        <h5 className="font-medium text-foreground mb-2">Instructions:</h5>
                        <div className="text-sm text-muted-foreground space-y-2">
                          {step?.instructions?.map((instruction, idx) => (
                            <div key={idx} className="flex items-start space-x-2">
                              <span className="text-primary font-medium mt-0.5">
                                {idx + 1}.
                              </span>
                              <span>{instruction}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Component Images */}
                      {step?.components && step?.components?.length > 0 && (
                        <div>
                          <h5 className="font-medium text-foreground mb-2">Components:</h5>
                          <div className="grid grid-cols-2 gap-2">
                            {step?.components?.map((component, idx) => (
                              <div key={idx} className="text-center">
                                <div className="aspect-square overflow-hidden rounded-md mb-2">
                                  <Image
                                    src={component?.imageUrl}
                                    alt={component?.imageAlt}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {component?.name}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Embedded Animation */}
                      {showAnimations && step?.animationUrl && (
                        <div>
                          <h5 className="font-medium text-foreground mb-2">Animation:</h5>
                          <div className="aspect-video bg-muted rounded-md overflow-hidden">
                            <video
                              src={step?.animationUrl}
                              autoPlay
                              loop
                              muted
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center space-x-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          iconName="Play"
                          iconPosition="left"
                          onClick={() => onStepChange && onStepChange(index)}
                        >
                          Play Step
                        </Button>
                        {step?.tips && (
                          <Button
                            variant="ghost"
                            size="sm"
                            iconName="Info"
                            title={step?.tips}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {/* Panel Footer */}
      <div className="p-4 border-t border-border flex-shrink-0">
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            iconName="ChevronLeft"
            disabled={currentStep === 0}
            onClick={() => onStepChange && onStepChange(currentStep - 1)}
          >
            Previous
          </Button>
          
          <span className="text-sm text-muted-foreground">
            {currentStep + 1} / {steps?.length}
          </span>
          
          <Button
            variant="outline"
            size="sm"
            iconName="ChevronRight"
            disabled={currentStep === steps?.length - 1}
            onClick={() => onStepChange && onStepChange(currentStep + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InteractiveGuidePanel;