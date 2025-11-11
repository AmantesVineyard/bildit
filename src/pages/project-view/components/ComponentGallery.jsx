import React, { useState } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ComponentGallery = ({ components, currentStep, onComponentClick, onStepJump }) => {
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const handleComponentClick = (component, index) => {
    setSelectedComponent(component);
    if (onComponentClick) {
      onComponentClick(component, index);
    }
  };

  const handleStepJump = (stepIndex) => {
    if (onStepJump) {
      onStepJump(stepIndex);
    }
  };

  return (
    <div className="bg-card rounded-lg industrial-shadow">
      {/* Gallery Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Component Gallery
          </h3>
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              iconName="Grid3X3"
              onClick={() => setViewMode('grid')}
            />
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              iconName="List"
              onClick={() => setViewMode('list')}
            />
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground">
          {components?.length} components • Click to jump to assembly step
        </p>
      </div>
      {/* Component Grid/List */}
      <div className="p-4">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {components?.map((component, index) => (
              <div
                key={component?.id}
                onClick={() => handleComponentClick(component, index)}
                className={`group cursor-pointer rounded-md border-2 transition-all duration-200 ${
                  component?.stepIndex === currentStep
                    ? 'border-primary bg-primary/5' :'border-border hover:border-accent'
                }`}
              >
                <div className="aspect-square overflow-hidden rounded-t-md">
                  <Image
                    src={component?.imageUrl}
                    alt={component?.imageAlt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div className="p-3">
                  <h4 className="font-medium text-foreground text-sm mb-1 truncate">
                    {component?.name}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Step {component?.stepIndex + 1}
                    </span>
                    {component?.stepIndex === currentStep && (
                      <Icon name="Play" size={12} className="text-primary" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {components?.map((component, index) => (
              <div
                key={component?.id}
                onClick={() => handleComponentClick(component, index)}
                className={`flex items-center space-x-4 p-3 rounded-md border cursor-pointer transition-all duration-200 ${
                  component?.stepIndex === currentStep
                    ? 'border-primary bg-primary/5' :'border-border hover:border-accent hover:bg-muted/50'
                }`}
              >
                <div className="w-16 h-16 overflow-hidden rounded-md flex-shrink-0">
                  <Image
                    src={component?.imageUrl}
                    alt={component?.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground mb-1 truncate">
                    {component?.name}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {component?.description}
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>Step {component?.stepIndex + 1}</span>
                    <span>•</span>
                    <span>{component?.category}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {component?.stepIndex === currentStep && (
                    <Icon name="Play" size={16} className="text-primary" />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    iconName="ExternalLink"
                    onClick={(e) => {
                      e?.stopPropagation();
                      handleStepJump(component?.stepIndex);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Selected Component Details */}
      {selectedComponent && (
        <div className="border-t border-border p-4 bg-muted/30">
          <div className="flex items-start space-x-4">
            <div className="w-20 h-20 overflow-hidden rounded-md flex-shrink-0">
              <Image
                src={selectedComponent?.imageUrl}
                alt={selectedComponent?.imageAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground mb-2">
                {selectedComponent?.name}
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                {selectedComponent?.description}
              </p>
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Play"
                  iconPosition="left"
                  onClick={() => handleStepJump(selectedComponent?.stepIndex)}
                >
                  Jump to Step
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="X"
                  onClick={() => setSelectedComponent(null)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComponentGallery;