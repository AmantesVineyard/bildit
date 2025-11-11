import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const StepNavigationSidebar = ({ 
  steps = [], 
  currentStep = 0, 
  onStepChange, 
  isCollapsed = false, 
  onToggleCollapse,
  className = '' 
}) => {
  const getStepStatus = (stepIndex) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'current';
    return 'upcoming';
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
        return 'text-success bg-success/10';
      case 'current':
        return 'text-primary bg-primary/10';
      default:
        return 'text-muted-foreground bg-muted/50';
    }
  };

  if (isCollapsed) {
    return (
      <div className={`fixed left-0 top-20 z-40 ${className}`}>
        <Button
          variant="outline"
          size="icon"
          onClick={onToggleCollapse}
          className="bg-card border-border industrial-shadow"
          iconName="ChevronRight"
        />
      </div>
    );
  }

  return (
    <div className={`bg-card border-r border-border h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-heading font-semibold text-foreground">
            Assembly Guide
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            iconName="ChevronLeft"
            className="text-muted-foreground hover:text-foreground"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {steps?.length} steps • Step {currentStep + 1} active
        </p>
      </div>
      {/* Progress Overview */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">
            {Math.round(((currentStep + 1) / steps?.length) * 100)}%
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-500"
            style={{ width: `${((currentStep + 1) / steps?.length) * 100}%` }}
          />
        </div>
      </div>
      {/* Steps List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {steps?.map((step, index) => {
            const status = getStepStatus(index);
            const isActive = index === currentStep;
            
            return (
              <button
                key={index}
                onClick={() => onStepChange(index)}
                className={`w-full text-left p-3 rounded-md mb-2 transition-all duration-150 ${
                  isActive 
                    ? 'bg-primary/10 border border-primary/20' :'hover:bg-muted/50'
                }`}
              >
                <div className="flex items-start space-x-3">
                  {/* Step Icon */}
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${getStatusColor(status)}`}>
                    <Icon 
                      name={getStatusIcon(status)} 
                      size={12} 
                      className={status === 'completed' ? 'text-success' : status === 'current' ? 'text-primary' : 'text-muted-foreground'}
                    />
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        Step {index + 1}
                      </span>
                      {step?.duration && (
                        <span className="text-xs text-muted-foreground">
                          {step?.duration}
                        </span>
                      )}
                    </div>
                    <h3 className={`text-sm font-medium mb-1 ${isActive ? 'text-primary' : 'text-foreground'}`}>
                      {step?.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {step?.description}
                    </p>
                    
                    {/* Component Count */}
                    {step?.components && step?.components?.length > 0 && (
                      <div className="flex items-center space-x-1 mt-2">
                        <Icon name="Package" size={10} className="text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {step?.components?.length} components
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      {/* Footer Actions */}
      <div className="p-4 border-t border-border">
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
            className="flex-1"
          >
            Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="Printer"
            iconPosition="left"
            className="flex-1"
          >
            Print
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StepNavigationSidebar;