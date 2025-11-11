import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ImagePreviewGrid = ({ 
  images = [], 
  onRemoveImage, 
  className = '' 
}) => {
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  if (images?.length === 0) {
    return null;
  }

  return (
    <div className={`industrial-card ${className}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Component Images ({images?.length})
          </h3>
          <span className="text-sm text-muted-foreground">
            {images?.reduce((total, img) => total + img?.size, 0) > 0 && 
              `Total: ${formatFileSize(images?.reduce((total, img) => total + img?.size, 0))}`
            }
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images?.map((image, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden border border-border">
                <Image
                  src={image?.preview || URL.createObjectURL(image)}
                  alt={`Component image ${index + 1} showing construction element`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Remove Button */}
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                onClick={() => onRemoveImage(index)}
              >
                <Icon name="X" size={12} />
              </Button>

              {/* File Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <p className="text-xs font-medium truncate">{image?.name}</p>
                <p className="text-xs text-gray-300">{formatFileSize(image?.size)}</p>
              </div>

              {/* Upload Progress */}
              {image?.uploading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                  <div className="text-center text-white">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mx-auto mb-2"></div>
                    <p className="text-xs">Uploading...</p>
                    {image?.progress && (
                      <p className="text-xs">{Math.round(image?.progress)}%</p>
                    )}
                  </div>
                </div>
              )}

              {/* Upload Error */}
              {image?.error && (
                <div className="absolute inset-0 bg-error/90 flex items-center justify-center rounded-lg">
                  <div className="text-center text-white p-2">
                    <Icon name="AlertCircle" size={20} className="mx-auto mb-1" />
                    <p className="text-xs">Upload Failed</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Upload Guidelines */}
        <div className="mt-4 p-3 bg-muted/50 rounded-md">
          <div className="flex items-start space-x-2">
            <Icon name="Info" size={16} className="text-accent mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium mb-1">Image Guidelines:</p>
              <ul className="space-y-1">
                <li>• High-quality photos of individual components work best</li>
                <li>• Clear, well-lit images improve AI matching accuracy</li>
                <li>• Multiple angles of the same component are recommended</li>
                <li>• Avoid blurry or heavily shadowed images</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImagePreviewGrid;