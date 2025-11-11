import React from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const ComponentDetailOverlay = ({ 
  component, 
  isOpen = false, 
  onClose, 
  onNavigateToStep,
  className = '' 
}) => {
  if (!isOpen || !component) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`bg-card rounded-lg industrial-shadow max-w-2xl w-full max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Package" size={20} className="text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-semibold text-foreground">
                  {component?.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Component Details
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              iconName="X"
              className="text-muted-foreground hover:text-foreground"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Component Image */}
            <div className="space-y-4">
              <div className="aspect-square bg-muted/20 rounded-lg overflow-hidden">
                <Image
                  src={component?.imageUrl}
                  alt={component?.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Additional Images */}
              {component?.additionalImages && component?.additionalImages?.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {component?.additionalImages?.map((img, index) => (
                    <div key={index} className="aspect-square bg-muted/20 rounded-md overflow-hidden">
                      <Image
                        src={img?.url}
                        alt={img?.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Component Information */}
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="industrial-card p-4">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                  <Icon name="Info" size={16} className="text-primary mr-2" />
                  Basic Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Part Number:</span>
                    <span className="text-sm font-medium text-foreground">
                      {component?.partNumber || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Quantity:</span>
                    <span className="text-sm font-medium text-foreground">
                      {component?.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Material:</span>
                    <span className="text-sm font-medium text-foreground">
                      {component?.material || 'Standard'}
                    </span>
                  </div>
                  {component?.weight && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Weight:</span>
                      <span className="text-sm font-medium text-foreground">
                        {component?.weight}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="industrial-card p-4">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                  <Icon name="FileText" size={16} className="text-primary mr-2" />
                  Description
                </h3>
                <p className="text-sm text-foreground leading-relaxed">
                  {component?.description}
                </p>
              </div>

              {/* Specifications */}
              {component?.specifications && (
                <div className="industrial-card p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                    <Icon name="Settings" size={16} className="text-primary mr-2" />
                    Specifications
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(component?.specifications)?.map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-sm text-muted-foreground capitalize">
                          {key?.replace(/([A-Z])/g, ' $1')?.trim()}:
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Assembly Notes */}
              {component?.assemblyNotes && component?.assemblyNotes?.length > 0 && (
                <div className="industrial-card p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                    <Icon name="AlertCircle" size={16} className="text-warning mr-2" />
                    Assembly Notes
                  </h3>
                  <ul className="space-y-2">
                    {component?.assemblyNotes?.map((note, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Icon name="ArrowRight" size={12} className="text-primary mt-1 flex-shrink-0" />
                        <span className="text-sm text-foreground">{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Related Steps */}
              {component?.relatedSteps && component?.relatedSteps?.length > 0 && (
                <div className="industrial-card p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                    <Icon name="Link" size={16} className="text-primary mr-2" />
                    Used in Steps
                  </h3>
                  <div className="space-y-2">
                    {component?.relatedSteps?.map((stepRef, index) => (
                      <button
                        key={index}
                        onClick={() => onNavigateToStep && onNavigateToStep(stepRef?.stepIndex)}
                        className="w-full text-left p-2 rounded-md hover:bg-muted/50 transition-colors duration-150"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">
                            Step {stepRef?.stepIndex + 1}: {stepRef?.stepTitle}
                          </span>
                          <Icon name="ExternalLink" size={14} className="text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border">
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>
            {component?.relatedSteps && component?.relatedSteps?.length > 0 && (
              <Button
                variant="default"
                iconName="ArrowRight"
                iconPosition="right"
                onClick={() => {
                  if (onNavigateToStep) {
                    onNavigateToStep(component?.relatedSteps?.[0]?.stepIndex);
                  }
                  onClose();
                }}
              >
                Go to Step
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentDetailOverlay;