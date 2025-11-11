import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import FileUploadZone from './components/FileUploadZone';
import ImagePreviewGrid from './components/ImagePreviewGrid';
import ProjectDetailsForm from './components/ProjectDetailsForm';
import UploadSummary from './components/UploadSummary';
import Icon from '../../components/AppIcon';
import { projectService } from '../../services/projectService';
import { useAuth } from '../../contexts/AuthContext';

const ProjectUpload = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [markdownFile, setMarkdownFile] = useState(null);
  const [componentImages, setComponentImages] = useState([]);
  const [projectDetails, setProjectDetails] = useState({
    name: '',
    description: '',
    category: 'general',
    priority: 'medium'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleMarkdownUpload = (file) => {
    setMarkdownFile(file);
    setError('');
  };

  const handleImageUpload = (files) => {
    const newImages = Array.isArray(files) ? files : [files];
    setComponentImages(prev => [...prev, ...newImages]);
  };

  const handleRemoveImage = (index) => {
    setComponentImages(prev => prev?.filter((_, i) => i !== index));
  };

  const handleProjectDetailsChange = (details) => {
    setProjectDetails(details);
  };

  // 🚨 ENHANCED: Robust project creation with validation and error handling
  const handleStartProcessing = async () => {
    console.log('🎯 handleStartProcessing called');
    
    // 🚨 CRITICAL: Validate user authentication first
    if (!user) {
      setError('You must be signed in to create projects. Please sign in and try again.');
      return;
    }

    // 🚨 CRITICAL: Validate required fields
    if (!projectDetails?.name || projectDetails?.name?.trim() === '') {
      setError('Project name is required. Please enter a project name.');
      return;
    }

    // Set processing state immediately
    setIsProcessing(true);
    setError('');

    try {
      console.log('📦 Creating project with data:', {
        name: projectDetails?.name,
        hasMarkdown: !!markdownFile,
        imageCount: componentImages?.length,
        userId: user?.id
      });

      // 🚨 CRITICAL: Call projectService.create with proper error handling
      const result = await projectService?.create(projectDetails, markdownFile, componentImages);
      
      console.log('✅ Project created successfully:', result);
      
      // 🚨 CRITICAL: Validate result has proper ID before navigation
      if (!result?.id || result?.id === 'undefined' || typeof result?.id !== 'string') {
        console.error('💥 Invalid project ID in result:', result);
        throw new Error('Project creation completed but returned invalid ID. Please try again.');
      }

      console.log('🔀 Navigating to processing status with project ID:', result?.id);
      
      // 🚨 CRITICAL: Navigate with validated project data
      navigate('/processing-status', { 
        state: {
          project: {
            id: result?.id, // ✅ Validated project ID
            name: result?.name || projectDetails?.name,
            status: result?.status || 'processing',
            description: result?.description || projectDetails?.description,
            createdAt: result?.createdAt || new Date()?.toISOString()
          }
        },
        replace: true 
      });

    } catch (error) {
      console.error('💥 Project creation failed:', error);
      
      // Show detailed error message to user
      const errorMessage = error?.message || 'Unknown error occurred during project creation';
      setError(`Failed to create project: ${errorMessage}`);
      setIsProcessing(false);
      
      // Show user-friendly error alert
      alert(`❌ Project Creation Failed\n\n${errorMessage}\n\nPlease check your internet connection and try again.`);
    }
  };

  const handleClearAll = () => {
    setMarkdownFile(null);
    setComponentImages([]);
    setProjectDetails({
      name: '',
      description: '',
      category: 'general',
      priority: 'medium'
    });
    setError('');
  };

  // 🚨 ENHANCED: Authentication check with user-friendly message
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-4xl mx-auto px-6 py-16 text-center">
            <div className="p-8 bg-warning/10 border border-warning/20 rounded-lg">
              <Icon name="AlertTriangle" size={48} className="text-warning mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Sign In Required
              </h2>
              <p className="text-muted-foreground mb-6">
                You must be signed in to upload and create projects. Please sign in to continue.
              </p>
              <button
                onClick={() => navigate('/signin')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors duration-150"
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
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-md">
                <Icon name="Upload" size={24} className="text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Upload Project</h1>
                <p className="text-muted-foreground">
                  Upload your construction schematics and component images to generate AI-powered build videos
                </p>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-medium">
                  1
                </div>
                <span className="font-medium text-foreground">Upload Files</span>
              </div>
              <div className="flex-1 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs font-medium">
                  2
                </div>
                <span className="text-muted-foreground">Processing</span>
              </div>
              <div className="flex-1 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs font-medium">
                  3
                </div>
                <span className="text-muted-foreground">View Results</span>
              </div>
            </div>
          </div>

          {/* 🚨 ENHANCED: Error Display with detailed information */}
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <div className="flex items-start space-x-3">
                <Icon name="AlertTriangle" size={20} className="text-destructive flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-destructive mb-1">Upload Error</p>
                  <p className="text-sm text-destructive">{error}</p>
                  <button
                    onClick={() => setError('')}
                    className="mt-2 text-xs text-destructive/70 hover:text-destructive underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - File Uploads */}
            <div className="lg:col-span-2 space-y-6">
              {/* Markdown Upload */}
              <FileUploadZone
                onFileSelect={handleMarkdownUpload}
                acceptedTypes=".md"
                title="Upload Markdown Schematic"
                description="Upload your construction schematic in markdown format (.md file)"
              />

              {/* Markdown File Preview */}
              {markdownFile && (
                <div className="industrial-card">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-success/10 rounded-md">
                          <Icon name="FileText" size={16} className="text-success" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{markdownFile?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(markdownFile?.size / 1024)?.toFixed(1)} KB • Uploaded successfully
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setMarkdownFile(null)}
                        className="p-1 text-muted-foreground hover:text-error transition-colors duration-150"
                      >
                        <Icon name="X" size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Component Images Upload */}
              <FileUploadZone
                onFileSelect={handleImageUpload}
                acceptedTypes="image/*"
                title="Upload Component Images"
                description="Upload photos of individual components referenced in your schematic"
              />

              {/* Image Preview Grid */}
              <ImagePreviewGrid
                images={componentImages}
                onRemoveImage={handleRemoveImage}
              />
            </div>

            {/* Right Column - Project Details & Summary */}
            <div className="space-y-6">
              {/* Project Details Form */}
              <ProjectDetailsForm
                onProjectDetailsChange={handleProjectDetailsChange}
                projectDetails={projectDetails}
              />

              {/* Upload Summary */}
              <UploadSummary
                markdownFile={markdownFile}
                images={componentImages}
                projectDetails={projectDetails}
                onStartProcessing={handleStartProcessing}
                onClearAll={handleClearAll}
                isProcessing={isProcessing}
              />
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-12 industrial-card">
            <div className="p-6">
              <div className="flex items-start space-x-4">
                <div className="p-2 bg-accent/10 rounded-md">
                  <Icon name="HelpCircle" size={20} className="text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    How It Works
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Icon name="FileText" size={16} className="text-primary" />
                        <span className="font-medium text-foreground">1. Upload Schematic</span>
                      </div>
                      <p className="text-muted-foreground">
                        Upload your markdown file containing step-by-step assembly instructions and component lists.
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Icon name="Images" size={16} className="text-accent" />
                        <span className="font-medium text-foreground">2. Add Component Photos</span>
                      </div>
                      <p className="text-muted-foreground">
                        Upload high-quality photos of each component. Our AI will match them to your schematic steps.
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Icon name="Play" size={16} className="text-success" />
                        <span className="font-medium text-foreground">3. Generate Videos</span>
                      </div>
                      <p className="text-muted-foreground">
                        AI creates 3D animated build videos and interactive guides automatically from your uploads.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectUpload;