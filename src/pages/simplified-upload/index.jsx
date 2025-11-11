import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { projectService } from '../../services/projectService';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';

const SimplifiedUpload = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Handle file selection
  const handleFileChange = (selectedFile) => {
    console.log('📁 File selected:', selectedFile?.name);
    
    // Validate file type
    if (selectedFile && !selectedFile?.name?.toLowerCase()?.endsWith('.md')) {
      setError('Please select a markdown (.md) file');
      return;
    }
    
    setFile(selectedFile);
    setError('');
    
    // Auto-generate project name from filename
    if (selectedFile && !projectName) {
      const baseName = selectedFile?.name?.replace(/\.[^/.]+$/, ''); // Remove extension
      setProjectName(baseName?.replace(/[_-]/g, ' ')); // Replace underscores/hyphens with spaces
    }
  };

  // Handle drag and drop
  const handleDrag = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (e?.type === 'dragenter' || e?.type === 'dragover') {
      setDragActive(true);
    } else if (e?.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setDragActive(false);
    
    if (e?.dataTransfer?.files && e?.dataTransfer?.files?.[0]) {
      handleFileChange(e?.dataTransfer?.files?.[0]);
    }
  };

  // Process the upload
  const handleProcess = async () => {
    if (!user) {
      setError('Please sign in to upload files');
      return;
    }

    if (!file) {
      setError('Please select a markdown file to upload');
      return;
    }

    if (!projectName?.trim()) {
      setError('Please enter a project name');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      console.log('🚀 Starting upload process...');
      
      const projectData = {
        name: projectName?.trim(),
        description: `Uploaded from ${file?.name}`,
        category: 'schematic',
        priority: 'medium'
      };

      // Use the existing working projectService
      const result = await projectService?.create(projectData, file, []);
      
      console.log('✅ Upload successful:', result);

      // Navigate to processing status with the project data
      navigate('/processing-status', {
        state: {
          project: {
            id: result?.id,
            name: result?.name,
            status: 'completed',
            description: result?.description,
            createdAt: result?.createdAt
          }
        },
        replace: true
      });

    } catch (error) {
      console.error('💥 Upload failed:', error);
      setError(`Upload failed: ${error?.message}`);
      setIsProcessing(false);
    }
  };

  // Check authentication
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-2xl mx-auto px-6 py-16 text-center">
            <div className="p-8 bg-warning/10 border border-warning/20 rounded-lg">
              <Icon name="AlertTriangle" size={48} className="text-warning mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-4">Sign In Required</h2>
              <p className="text-muted-foreground mb-6">
                You must be signed in to upload files.
              </p>
              <button
                onClick={() => navigate('/signin')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Go to Sign In
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Simplified Upload
            </h1>
            <p className="text-xl text-muted-foreground">
              Upload your markdown schematic and get processing immediately
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <div className="flex items-center space-x-2">
                <Icon name="AlertTriangle" size={20} className="text-destructive" />
                <p className="text-destructive font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Main Upload Card */}
          <div className="bg-card border border-border rounded-lg p-8 shadow-sm">
            
            {/* File Upload Zone */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-foreground mb-4">
                Upload Markdown File
              </label>
              
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive 
                    ? 'border-primary bg-primary/5' 
                    : file 
                    ? 'border-success bg-success/5' :'border-border hover:border-primary/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {file ? (
                  <div className="space-y-3">
                    <Icon name="FileText" size={48} className="text-success mx-auto" />
                    <div>
                      <p className="text-lg font-medium text-foreground">{file?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file?.size / 1024)?.toFixed(1)} KB • Ready to process
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setFile(null);
                        setProjectName('');
                      }}
                      className="text-sm text-muted-foreground hover:text-foreground underline"
                    >
                      Choose different file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Icon name="Upload" size={48} className="text-muted-foreground mx-auto" />
                    <div>
                      <p className="text-lg font-medium text-foreground">
                        Drop your markdown file here
                      </p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse for .md files
                      </p>
                    </div>
                    <input
                      type="file"
                      accept=".md,.markdown"
                      onChange={(e) => handleFileChange(e?.target?.files?.[0])}
                      className="hidden"
                      id="file-input"
                    />
                    <label
                      htmlFor="file-input"
                      className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 cursor-pointer transition-colors"
                    >
                      Browse Files
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Project Name */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-foreground mb-2">
                Project Name
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e?.target?.value)}
                placeholder="Enter project name..."
                className="w-full px-4 py-2 border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            {/* Process Button */}
            <div className="flex justify-center">
              <button
                onClick={handleProcess}
                disabled={!file || !projectName?.trim() || isProcessing}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Icon name="Play" size={20} />
                    <span>Process Now</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Help Text */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Supported formats: .md, .markdown • Maximum file size: 10MB
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SimplifiedUpload;