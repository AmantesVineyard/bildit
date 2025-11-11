import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ExportControls = ({ project, onExport }) => {
  const [exportType, setExportType] = useState('guide');
  const [exportFormat, setExportFormat] = useState('html');
  const [includeVideos, setIncludeVideos] = useState(true);
  const [includeImages, setIncludeImages] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const exportOptions = [
    { value: 'guide', label: 'Interactive Guide', icon: 'FileText' },
    { value: 'video', label: 'Video Segments', icon: 'Video' },
    { value: 'complete', label: 'Complete Package', icon: 'Package' }
  ];

  const formatOptions = {
    guide: [
      { value: 'html', label: 'HTML (Standalone)' },
      { value: 'pdf', label: 'PDF Document' },
      { value: 'json', label: 'JSON Data' }
    ],
    video: [
      { value: 'mp4', label: 'MP4 (H.264)' },
      { value: 'webm', label: 'WebM' },
      { value: 'segments', label: 'Individual Steps' }
    ],
    complete: [
      { value: 'zip', label: 'ZIP Archive' },
      { value: 'tar', label: 'TAR Archive' }
    ]
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      const exportConfig = {
        type: exportType,
        format: exportFormat,
        includeVideos,
        includeImages,
        projectId: project?.id
      };
      
      if (onExport) {
        await onExport(exportConfig);
      }
      
      // Mock export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const getEstimatedSize = () => {
    let size = 5; // Base HTML size in MB
    
    if (includeVideos) {
      size += project?.videoSize || 150; // Video size in MB
    }
    
    if (includeImages) {
      size += (project?.components?.length || 10) * 2; // 2MB per image
    }
    
    if (exportType === 'complete') {
      size *= 1.2; // Archive overhead
    }
    
    return Math.round(size);
  };

  return (
    <div className="bg-card rounded-lg industrial-shadow p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Icon name="Download" size={24} className="text-primary" />
        <h3 className="text-lg font-heading font-semibold text-foreground">
          Export Options
        </h3>
      </div>
      {/* Export Type Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-3">
          Export Type
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {exportOptions?.map((option) => (
            <button
              key={option?.value}
              onClick={() => setExportType(option?.value)}
              className={`p-4 border rounded-md text-left transition-all duration-200 ${
                exportType === option?.value
                  ? 'border-primary bg-primary/5 text-primary' :'border-border hover:border-accent text-foreground'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon name={option?.icon} size={20} />
                <span className="font-medium">{option?.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      {/* Format Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-3">
          Format
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {formatOptions?.[exportType]?.map((format) => (
            <button
              key={format?.value}
              onClick={() => setExportFormat(format?.value)}
              className={`p-3 border rounded-md text-sm transition-all duration-200 ${
                exportFormat === format?.value
                  ? 'border-primary bg-primary/5 text-primary' :'border-border hover:border-accent text-foreground'
              }`}
            >
              {format?.label}
            </button>
          ))}
        </div>
      </div>
      {/* Include Options */}
      {exportType !== 'video' && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-3">
            Include Content
          </label>
          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeVideos}
                onChange={(e) => setIncludeVideos(e?.target?.checked)}
                className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
              />
              <span className="text-sm text-foreground">Video Files</span>
              <span className="text-xs text-muted-foreground">
                (~{project?.videoSize || 150}MB)
              </span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={includeImages}
                onChange={(e) => setIncludeImages(e?.target?.checked)}
                className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
              />
              <span className="text-sm text-foreground">Component Images</span>
              <span className="text-xs text-muted-foreground">
                (~{(project?.components?.length || 10) * 2}MB)
              </span>
            </label>
          </div>
        </div>
      )}
      {/* Export Summary */}
      <div className="bg-muted/50 rounded-md p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Estimated Size:
          </span>
          <span className="text-sm text-primary font-medium">
            ~{getEstimatedSize()}MB
          </span>
        </div>
        
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Export Format:
          </span>
          <span className="text-sm text-foreground">
            {formatOptions?.[exportType]?.find(f => f?.value === exportFormat)?.label}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Processing Time:
          </span>
          <span className="text-sm text-foreground">
            ~{Math.ceil(getEstimatedSize() / 50)} minutes
          </span>
        </div>
      </div>
      {/* Export Button */}
      <Button
        variant="default"
        size="lg"
        fullWidth
        loading={isExporting}
        iconName="Download"
        iconPosition="left"
        onClick={handleExport}
        disabled={isExporting}
      >
        {isExporting ? 'Preparing Export...' : 'Start Export'}
      </Button>
      {/* Export History */}
      <div className="mt-6 pt-6 border-t border-border">
        <h4 className="text-sm font-medium text-foreground mb-3">
          Recent Exports
        </h4>
        <div className="space-y-2">
          {project?.exportHistory?.slice(0, 3)?.map((export_, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded-md">
              <div className="flex items-center space-x-2">
                <Icon name="FileText" size={14} className="text-muted-foreground" />
                <span className="text-sm text-foreground">
                  {export_?.type} ({export_?.format})
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">
                  {new Date(export_.createdAt)?.toLocaleDateString()}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="Download"
                  onClick={() => window.open(export_?.downloadUrl)}
                />
              </div>
            </div>
          )) || (
            <p className="text-sm text-muted-foreground text-center py-4">
              No previous exports
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportControls;