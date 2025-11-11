import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../../components/ui/Header';
import ProjectHeader from './components/ProjectHeader';
import VideoPlayer from './components/VideoPlayer';
import ComponentGallery from './components/ComponentGallery';
import InteractiveGuidePanel from './components/InteractiveGuidePanel';
import ExportControls from './components/ExportControls';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { projectService } from '../../services/projectService';
import { useAuth } from '../../contexts/AuthContext';

const ProjectView = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [showGuidePanel, setShowGuidePanel] = useState(true);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [project, setProject] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }

    const loadProject = async () => {
      // Get project ID from URL params or location state as fallback
      const currentProjectId = projectId || location?.state?.project?.id;
      
      // Enhanced validation with better error messaging
      if (!currentProjectId) {
        console.error('No project ID provided');
        setError('Project ID must be a valid UUID or custom ID format');
        setLoading(false);
        return;
      }
      
      // Check for serialized object in URL
      if (currentProjectId?.includes('[object') || currentProjectId === 'undefined') {
        console.error('Invalid project ID detected in URL:', currentProjectId);
        setError('Project ID must be a valid UUID or custom ID format');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        
        // If project data is passed via state, use it directly to avoid unnecessary API call
        if (location?.state?.project && location?.state?.project?.id === currentProjectId) {
          console.log('Using project data from navigation state');
          setProject(location?.state?.project);
          setLoading(false);
          return;
        }
        
        // Validate project ID format (should be UUID or valid ID string)
        if (typeof currentProjectId !== 'string' || currentProjectId?.trim() === '') {
          throw new Error('Project ID is invalid or not provided');
        }
        
        console.log('Loading project from database:', currentProjectId);
        
        // Load actual project data from Supabase
        const projectData = await projectService?.getById(currentProjectId);
        
        if (!projectData) {
          throw new Error('Project not found');
        }
        
        setProject(projectData);
        
      } catch (err) {
        console.error('Failed to load project:', err);
        const errorMessage = err?.message || 'Failed to load project';
        
        // Handle specific errors with user-friendly messages
        if (errorMessage?.includes('invalid input syntax for type uuid')) {
          setError('Project ID must be a valid UUID or custom ID format');
        } else if (errorMessage?.includes('Project not found')) {
          setError('Project not found or access denied. You may not have permission to view this project.');
        } else if (errorMessage?.includes('network') || errorMessage?.includes('fetch')) {
          setError('Network error: Please check your connection and try again.');
        } else {
          setError('Error loading project. Please try again or contact support if the problem persists.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId, user, navigate, location?.state]);

  const handleStepChange = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  const handleComponentClick = (component, index) => {
    setSelectedComponent(component);
    setCurrentStep(component?.stepIndex || 0);
  };

  const handleStepJump = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  const handleQualityChange = (quality) => {
    console.log('Quality changed to:', quality);
  };

  const handleDownloadGuide = () => {
    // Create downloadable HTML guide from project data
    const guideContent = `
<!DOCTYPE html>
<html>
<head>
    <title>${project?.name} - Interactive Guide</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .step { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .step h3 { color: #333; margin-top: 0; }
        .instructions { list-style-type: decimal; padding-left: 20px; }
        .safety-notes { background: #fff3cd; padding: 10px; border-radius: 4px; margin: 10px 0; }
    </style>
</head>
<body>
    <h1>${project?.name}</h1>
    <p>${project?.description}</p>
    ${project?.steps?.map(step => `
        <div class="step">
            <h3>Step ${step?.stepNumber}: ${step?.title}</h3>
            <p>${step?.description}</p>
            <div class="instructions">
                ${step?.instructions?.map(instruction => `<div>• ${instruction}</div>`)?.join('') || ''}
            </div>
            ${step?.tips ? `<p><strong>Tips:</strong> ${step?.tips}</p>` : ''}
            ${step?.safetyNotes?.length > 0 ? `
                <div class="safety-notes">
                    <strong>Safety Notes:</strong>
                    ${step?.safetyNotes?.map(note => `<div>• ${note}</div>`)?.join('')}
                </div>
            ` : ''}
        </div>
    `)?.join('') || ''}
</body>
</html>
    `;
    
    const blob = new Blob([guideContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project?.name?.replace(/[^a-zA-Z0-9]/g, '-')?.toLowerCase()}-guide.html`;
    document.body?.appendChild(link);
    link?.click();
    document.body?.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadVideo = () => {
    // Mock download functionality for video
    if (project?.videoUrl) {
      const link = document.createElement('a');
      link.href = project?.videoUrl;
      link.download = `${project?.name?.replace(/[^a-zA-Z0-9]/g, '-')?.toLowerCase()}-video.mp4`;
      document.body?.appendChild(link);
      link?.click();
      document.body?.removeChild(link);
    }
  };

  const handleExport = async (exportConfig) => {
    console.log('Exporting with config:', exportConfig);
    
    // Mock export process - in real implementation, this would call the backend
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          success: true, 
          downloadUrl: '/downloads/export.zip',
          message: 'Export completed successfully'
        });
      }, 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center max-w-md">
            <Icon name="AlertCircle" size={48} className="text-error mx-auto mb-4" />
            <h2 className="text-xl font-heading font-semibold text-foreground mb-2">
              Error Loading Project
            </h2>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
              {error}
            </p>
            <div className="space-y-3">
              <Button
                variant="default"
                iconName="ArrowLeft"
                iconPosition="left"
                onClick={() => navigate('/project-dashboard')}
                fullWidth>
                Go to Dashboard
              </Button>
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconPosition="left"
                onClick={() => window.location?.reload()}
                fullWidth>
                Retry Loading
              </Button>
            </div>
            
            {/* Debug info for development */}
            <div className="mt-6 p-3 bg-muted rounded-lg text-left">
              <details className="text-xs">
                <summary className="cursor-pointer font-medium mb-2">Debug Information</summary>
                <div className="space-y-1 text-muted-foreground">
                  <div>Project ID from URL: {projectId || 'undefined'}</div>
                  <div>Project ID from state: {location?.state?.project?.id || 'undefined'}</div>
                  <div>Current URL: {window.location?.href}</div>
                  <div>Error details: {error}</div>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <Icon name="AlertCircle" size={48} className="text-error mx-auto mb-4" />
            <h2 className="text-xl font-heading font-semibold text-foreground mb-2">
              Project Not Found
            </h2>
            <p className="text-muted-foreground mb-6">
              The requested project could not be found or you don't have access to it.
            </p>
            <Button
              variant="default"
              iconName="ArrowLeft"
              iconPosition="left"
              onClick={() => navigate('/project-dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16">
        {/* Project Header */}
        <ProjectHeader
          project={project}
          onDownloadGuide={handleDownloadGuide}
          onDownloadVideo={handleDownloadVideo}
          onExport={handleExport}
          onEdit={() => navigate(`/project/${projectId}/edit`)}
          onDelete={async () => {
            if (window.confirm('Are you sure you want to delete this project?')) {
              try {
                await projectService?.delete(projectId);
                navigate('/project-dashboard');
              } catch (err) {
                console.error('Failed to delete project:', err);
              }
            }
          }} />

        {/* Main Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Left Column - Video and Components */}
            <div className={`space-y-6 ${showGuidePanel ? 'xl:col-span-3' : 'xl:col-span-4'}`}>
              {/* Video Player */}
              <VideoPlayer
                project={project}
                currentStep={currentStep}
                onStepChange={handleStepChange}
                onQualityChange={handleQualityChange} />

              {/* Component Gallery */}
              <ComponentGallery
                components={project?.components || []}
                currentStep={currentStep}
                onComponentClick={handleComponentClick}
                onStepJump={handleStepJump} />

              {/* Export Controls - Mobile/Tablet */}
              <div className="xl:hidden">
                <ExportControls
                  project={project}
                  onExport={handleExport} />
              </div>
            </div>

            {/* Right Column - Interactive Guide Panel */}
            {showGuidePanel && (
            <div className="xl:col-span-1">
                <div className="sticky top-24 space-y-6">
                  <InteractiveGuidePanel
                  steps={project?.steps || []}
                  currentStep={currentStep}
                  onStepChange={handleStepChange}
                  onTogglePanel={() => setShowGuidePanel(false)} />

                  {/* Export Controls - Desktop */}
                  <div className="hidden xl:block">
                    <ExportControls
                    project={project}
                    onExport={handleExport} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Show Guide Panel Button - When Hidden */}
          {!showGuidePanel && (
          <div className="fixed bottom-6 right-6 z-40">
              <Button
              variant="default"
              size="lg"
              iconName="PanelRightOpen"
              onClick={() => setShowGuidePanel(true)}
              className="industrial-shadow-lg">
                Show Guide
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectView;