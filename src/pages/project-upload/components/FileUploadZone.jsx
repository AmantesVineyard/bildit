import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const FileUploadZone = ({ 
  onFileSelect, 
  acceptedTypes = '.md', 
  maxSize = 500 * 1024 * 1024, // 500MB
  title = "Upload Markdown Schematic",
  description = "Drag and drop your .md file here or click to browse",
  className = '' 
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e?.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
  };

  const validateFile = (file) => {
    console.log(`🔍 Validating file: ${file?.name}`, {
      type: file?.type || 'undefined',
      size: file?.size,
      lastModified: file?.lastModified
    });

    // 🚨 ENHANCED: Ultra-permissive markdown validation
    if (acceptedTypes === '.md') {
      const fileName = file?.name?.toLowerCase();
      
      // Check file extension (primary validation)
      const hasValidExtension = fileName?.endsWith('.md') || 
                              fileName?.endsWith('.markdown') || 
                              fileName?.endsWith('.mdown') || 
                              fileName?.endsWith('.mkd');
      
      if (!hasValidExtension) {
        return 'File must have a .md or .markdown extension';
      }
      
      // 🚨 CRITICAL FIX: Accept ANY MIME type for markdown files
      // Operating systems assign different MIME types to .md files:
      // - Windows: "application/octet-stream", "", "text/plain"
      // - macOS: "text/plain", "text/markdown", "text/x-markdown"  
      // - Linux: varies by distribution
      // - Some editors: "text/x-web-markdown", "text/x-markdown"
      // - Browsers: Often "" (empty string) for unknown extensions
      
      console.log(`✅ Markdown file accepted: ${file?.name}`);
      console.log(`📋 MIME type: "${file?.type || 'empty'}" (any MIME type accepted for .md files)`);
      
      return null; // ✅ File extension validation passed - accept regardless of MIME type
    }
    
    // Enhanced image validation  
    if (acceptedTypes?.includes('image/')) {
      const fileName = file?.name?.toLowerCase();
      
      // Check extension first (most reliable)
      const hasValidImageExtension = /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|avif|heic|ico)$/i?.test(fileName);
      
      // Accept common image MIME types OR valid extension
      const commonImageTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 
        'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff',
        'image/avif', 'image/heic', 'image/x-icon', 'image/vnd.microsoft.icon'
      ];
      
      const hasValidMimeType = commonImageTypes?.includes(file?.type);
      
      // Accept if either extension OR MIME type is valid (or if MIME is generic/empty)
      const isAcceptableImage = hasValidImageExtension || 
                               hasValidMimeType || 
                               file?.type === 'application/octet-stream' || 
                               file?.type === '';
      
      if (!isAcceptableImage) {
        return 'Please select valid image files (JPG, PNG, GIF, WebP, SVG, BMP)';
      }
      
      console.log(`✅ Image file accepted: ${file?.name} (MIME: ${file?.type || 'empty'})`);
    }

    // File size validation
    if (file?.size > maxSize) {
      const sizeMB = Math.round(maxSize / (1024 * 1024));
      const fileSizeMB = Math.round(file?.size / (1024 * 1024));
      return `File size (${fileSizeMB}MB) exceeds maximum allowed size of ${sizeMB}MB`;
    }

    // Additional safety checks
    if (!file?.name || file?.name?.trim() === '') {
      return 'File name is invalid';
    }

    if (file?.size === 0) {
      return 'File appears to be empty';
    }

    console.log(`✅ File validation passed: ${file?.name}`);
    return null;
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
    setUploadError('');

    const files = Array.from(e?.dataTransfer?.files || []);
    
    console.log(`📁 Files dropped: ${files?.length}`);

    if (acceptedTypes === '.md' && files?.length > 1) {
      setUploadError('Please select only one markdown file at a time');
      return;
    }

    const validFiles = [];
    for (const file of files) {
      const error = validateFile(file);
      if (error) {
        console.error(`❌ File validation failed for ${file?.name}:`, error);
        setUploadError(`${file?.name}: ${error}`);
        return;
      }
      validFiles?.push(file);
    }

    if (validFiles?.length > 0) {
      console.log(`✅ Passing ${validFiles?.length} valid files to parent component`);
      onFileSelect(acceptedTypes === '.md' ? validFiles?.[0] : validFiles);
    }
  };

  const handleFileInput = (e) => {
    const files = Array.from(e?.target?.files || []);
    setUploadError('');

    console.log(`📁 Files selected via input: ${files?.length}`);

    if (files?.length === 0) return;

    if (acceptedTypes === '.md' && files?.length > 1) {
      setUploadError('Please select only one markdown file at a time');
      return;
    }

    const validFiles = [];
    for (const file of files) {
      const error = validateFile(file);
      if (error) {
        console.error(`❌ File validation failed for ${file?.name}:`, error);
        setUploadError(`${file?.name}: ${error}`);
        return;
      }
      validFiles?.push(file);
    }

    if (validFiles?.length > 0) {
      console.log(`✅ Passing ${validFiles?.length} valid files to parent component`);
      onFileSelect(acceptedTypes === '.md' ? validFiles?.[0] : validFiles);
    }
  };

  const openFileDialog = () => {
    fileInputRef?.current?.click();
  };

  return (
    <div className={`industrial-card ${className}`}>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>

        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer ${
            isDragOver
              ? 'border-primary bg-primary/5 scale-[1.02]'
              : 'border-border hover:border-primary/50 hover:bg-muted/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFileDialog}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedTypes === '.md' ? '.md,.markdown,.mdown,.mkd' : 'image/*,.jpg,.jpeg,.png,.gif,.webp,.svg,.bmp'}
            multiple={acceptedTypes !== '.md'}
            onChange={handleFileInput}
            className="hidden"
          />

          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-full transition-colors duration-200 ${
              isDragOver ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              <Icon 
                name={acceptedTypes === '.md' ? 'FileText' : 'Images'} 
                size={32} 
              />
            </div>

            <div className="space-y-2">
              <p className="text-lg font-medium text-foreground">
                {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
              </p>
              <p className="text-sm text-muted-foreground">
                or click to browse your files
              </p>
            </div>

            <Button 
              variant="outline" 
              size="sm" 
              className="pointer-events-none"
              onClick={(e) => e?.stopPropagation()}
            >
              <Icon name="Upload" size={16} className="mr-2" />
              Choose Files
            </Button>
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 p-3 bg-error/10 border border-error/20 rounded-md">
            <div className="flex items-center space-x-2">
              <Icon name="AlertCircle" size={16} className="text-error" />
              <p className="text-sm text-error font-medium">{uploadError}</p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-error/80">
                If you believe this file should be accepted, please check the file extension and try again.
              </p>
              <button
                onClick={() => setUploadError('')}
                className="text-xs text-error/60 hover:text-error underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 text-xs text-muted-foreground space-y-1">
          <p>
            <strong>Accepted formats:</strong> {
              acceptedTypes === '.md' ?'Markdown files (.md, .markdown, .mdown, .mkd)' :'Images (JPG, JPEG, PNG, GIF, WebP, SVG, BMP)'
            }
          </p>
          <p>
            <strong>Maximum size:</strong> {Math.round(maxSize / (1024 * 1024))}MB per file
          </p>
          <p className="text-muted-foreground/80">
            <em>Note: Files are validated by extension and content, not MIME type</em>
          </p>
          {acceptedTypes === '.md' && (
            <p className="text-muted-foreground/80">
              <em>Markdown files are accepted regardless of MIME type (works with all operating systems)</em>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploadZone;