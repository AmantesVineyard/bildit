import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';

const PrintPreviewModal = ({ 
  isOpen = false, 
  onClose, 
  onPrint, 
  steps = [],
  projectTitle = "Assembly Guide",
  className = '' 
}) => {
  const [printOptions, setPrintOptions] = useState({
    includeImages: true,
    includeComponents: true,
    includeInstructions: true,
    includeNotes: false,
    colorMode: 'color', // 'color', 'grayscale\'pageSize: \'A4', // 'A4', 'Letter'
    orientation: 'portrait' // 'portrait', 'landscape'
  });

  const [selectedSteps, setSelectedSteps] = useState(
    steps?.map((_, index) => index)
  );

  if (!isOpen) return null;

  const handleOptionChange = (option, value) => {
    setPrintOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  const handleStepToggle = (stepIndex) => {
    setSelectedSteps(prev => 
      prev?.includes(stepIndex)
        ? prev?.filter(index => index !== stepIndex)
        : [...prev, stepIndex]?.sort((a, b) => a - b)
    );
  };

  const handleSelectAllSteps = () => {
    setSelectedSteps(steps?.map((_, index) => index));
  };

  const handleDeselectAllSteps = () => {
    setSelectedSteps([]);
  };

  const handlePrint = () => {
    const printData = {
      ...printOptions,
      selectedSteps,
      steps: steps?.filter((_, index) => selectedSteps?.includes(index)),
      projectTitle
    };
    
    if (onPrint) {
      onPrint(printData);
    }
    onClose();
  };

  const estimatedPages = Math.ceil(selectedSteps?.length * (
    printOptions?.includeImages ? 1.5 : 0.8
  ));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`bg-card rounded-lg industrial-shadow max-w-4xl w-full max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Printer" size={20} className="text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-semibold text-foreground">
                  Print Preview
                </h2>
                <p className="text-sm text-muted-foreground">
                  Configure your print settings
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
        <div className="flex h-[calc(90vh-180px)]">
          {/* Settings Panel */}
          <div className="w-80 border-r border-border p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Print Options */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Content Options
                </h3>
                <div className="space-y-3">
                  <Checkbox
                    label="Include images"
                    checked={printOptions?.includeImages}
                    onChange={(e) => handleOptionChange('includeImages', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Include component details"
                    checked={printOptions?.includeComponents}
                    onChange={(e) => handleOptionChange('includeComponents', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Include step instructions"
                    checked={printOptions?.includeInstructions}
                    onChange={(e) => handleOptionChange('includeInstructions', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Include notes"
                    checked={printOptions?.includeNotes}
                    onChange={(e) => handleOptionChange('includeNotes', e?.target?.checked)}
                  />
                </div>
              </div>

              {/* Page Settings */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Page Settings
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">
                      Color Mode
                    </label>
                    <div className="flex space-x-2">
                      {['color', 'grayscale']?.map((mode) => (
                        <button
                          key={mode}
                          onClick={() => handleOptionChange('colorMode', mode)}
                          className={`px-3 py-1 text-xs rounded-md transition-colors duration-150 ${
                            printOptions?.colorMode === mode
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {mode === 'color' ? 'Color' : 'Grayscale'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">
                      Page Size
                    </label>
                    <div className="flex space-x-2">
                      {['A4', 'Letter']?.map((size) => (
                        <button
                          key={size}
                          onClick={() => handleOptionChange('pageSize', size)}
                          className={`px-3 py-1 text-xs rounded-md transition-colors duration-150 ${
                            printOptions?.pageSize === size
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">
                      Orientation
                    </label>
                    <div className="flex space-x-2">
                      {['portrait', 'landscape']?.map((orientation) => (
                        <button
                          key={orientation}
                          onClick={() => handleOptionChange('orientation', orientation)}
                          className={`px-3 py-1 text-xs rounded-md transition-colors duration-150 ${
                            printOptions?.orientation === orientation
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {orientation === 'portrait' ? 'Portrait' : 'Landscape'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step Selection */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Steps to Print
                  </h3>
                  <div className="flex space-x-1">
                    <button
                      onClick={handleSelectAllSteps}
                      className="text-xs text-primary hover:underline"
                    >
                      All
                    </button>
                    <span className="text-xs text-muted-foreground">|</span>
                    <button
                      onClick={handleDeselectAllSteps}
                      className="text-xs text-primary hover:underline"
                    >
                      None
                    </button>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {steps?.map((step, index) => (
                    <Checkbox
                      key={index}
                      label={`Step ${index + 1}: ${step?.title}`}
                      checked={selectedSteps?.includes(index)}
                      onChange={() => handleStepToggle(index)}
                    />
                  ))}
                </div>
              </div>

              {/* Print Summary */}
              <div className="industrial-card p-3">
                <h4 className="text-xs font-semibold text-foreground mb-2">
                  Print Summary
                </h4>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Selected steps:</span>
                    <span>{selectedSteps?.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated pages:</span>
                    <span>{estimatedPages}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Format:</span>
                    <span>{printOptions?.pageSize} {printOptions?.orientation}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="flex-1 p-6 overflow-y-auto bg-muted/20">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-lg industrial-shadow p-8 mb-4">
                {/* Preview Header */}
                <div className="text-center mb-6 border-b border-gray-200 pb-4">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {projectTitle}
                  </h1>
                  <p className="text-sm text-gray-600">
                    Assembly Guide • Generated on {new Date()?.toLocaleDateString()}
                  </p>
                </div>

                {/* Preview Content */}
                <div className="space-y-6">
                  {selectedSteps?.slice(0, 3)?.map((stepIndex) => {
                    const step = steps?.[stepIndex];
                    return (
                      <div key={stepIndex} className="border-b border-gray-200 pb-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-blue-600">
                              {stepIndex + 1}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {step?.title}
                          </h3>
                        </div>
                        {printOptions?.includeImages && (
                          <div className="w-full h-32 bg-gray-100 rounded-md mb-3 flex items-center justify-center">
                            <span className="text-sm text-gray-500">Step Image</span>
                          </div>
                        )}
                        {printOptions?.includeInstructions && (
                          <p className="text-sm text-gray-700 mb-3">
                            {step?.description}
                          </p>
                        )}
                        {printOptions?.includeComponents && step?.components && (
                          <div className="grid grid-cols-2 gap-2">
                            {step?.components?.slice(0, 4)?.map((component, idx) => (
                              <div key={idx} className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                                {component?.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  
                  {selectedSteps?.length > 3 && (
                    <div className="text-center text-sm text-gray-500">
                      ... and {selectedSteps?.length - 3} more steps
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {selectedSteps?.length} steps selected • ~{estimatedPages} pages
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                iconName="Printer"
                iconPosition="left"
                onClick={handlePrint}
                disabled={selectedSteps?.length === 0}
              >
                Print Guide
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintPreviewModal;