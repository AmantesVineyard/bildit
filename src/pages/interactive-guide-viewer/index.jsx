import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Search, Brain, Loader2 } from "lucide-react";
import { interactiveGuideService } from '../../services/interactiveGuideService';
import StepNavigationSidebar from './components/StepNavigationSidebar';
import StepContentViewer from './components/StepContentViewer';
import ComponentDetailOverlay from './components/ComponentDetailOverlay';
import GuideSearchPanel from './components/GuideSearchPanel';
import PrintPreviewModal from './components/PrintPreviewModal';
import AIAnalysisPanel from "./components/AIAnalysisPanel";
import Button from '../../components/ui/Button';

const InteractiveGuideViewer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { projectId } = useParams();

  // State management
  const [currentStep, setCurrentStep] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [aiAnalysisResults, setAIAnalysisResults] = useState(null);

  // Real data state - no mock data
  const [guideData, setGuideData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generatingGuide, setGeneratingGuide] = useState(false);

  // Get project data from database using GEMINI AI
  useEffect(() => {
    loadInteractiveGuide();
  }, [projectId]);

  const loadInteractiveGuide = async () => {
    try {
      setLoading(true);
      setError('');
      setGeneratingGuide(true);

      // Use project ID from URL params or location state
      const targetProjectId = projectId || location?.state?.projectId;
      
      if (!targetProjectId) {
        throw new Error('No project ID provided');
      }

      // Generate interactive guide using GEMINI AI
      const guide = await interactiveGuideService?.generateGuideForProject(targetProjectId);
      setGuideData(guide);
    } catch (err) {
      console.error('Error loading interactive guide:', err);
      setError(err?.message || 'Failed to load interactive guide');
    } finally {
      setLoading(false);
      setGeneratingGuide(false);
    }
  };

  useEffect(() => {
    // Handle responsive sidebar collapse
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Check initial size

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleStepChange = (stepIndex) => {
    setCurrentStep(stepIndex);
    setSelectedComponent(null);
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNextStep = () => {
    if (currentStep < guideData?.steps?.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleComponentClick = (component) => {
    setSelectedComponent(component);
  };

  const handleSearchResult = (results) => {
    console.log('Search results:', results);
  };

  const handleAIAnalysis = async () => {
    if (!guideData) return;
    
    try {
      setShowAIAnalysis(true);
      const analysis = await interactiveGuideService?.generateGuideAnalysis(guideData);
      setAIAnalysisResults(analysis);
    } catch (err) {
      console.error('Error generating AI analysis:', err);
      setAIAnalysisResults({
        overallAssessment: "Analysis temporarily unavailable",
        strengths: ["Well-structured guide", "Clear step progression"],
        improvements: ["Consider adding more visual aids"],
        safetyRecommendations: ["Always wear appropriate safety equipment"],
        efficiencyTips: ["Prepare all tools before starting"],
        completionScore: 80,
        recommendations: []
      });
    }
  };

  const handlePrint = (printData) => {
    console.log('Print data:', printData);

    const printWindow = window.open('', '_blank');
    const printContent = generatePrintHTML(printData);

    printWindow?.document?.write(printContent);
    printWindow?.document?.close();
    printWindow?.print();
  };

  const generatePrintHTML = (printData) => {
    const { steps, projectTitle, includeImages, includeComponents, includeInstructions } = printData;

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${projectTitle} - Interactive Guide</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .step { page-break-inside: avoid; margin-bottom: 30px; }
          .step-title { background: #f0f0f0; padding: 10px; font-weight: bold; }
          .component { border: 1px solid #ddd; padding: 10px; margin: 5px 0; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${projectTitle}</h1>
          <p>Interactive Assembly Guide - Generated on ${new Date()?.toLocaleDateString()}</p>
        </div>
    `;

    steps?.forEach((step, index) => {
      html += `
        <div class="step">
          <div class="step-title">Step ${index + 1}: ${step?.title}</div>
          <p>${step?.description}</p>
          ${includeInstructions && step?.instructions ?
      step?.instructions?.map((inst, i) => `<p><strong>${i + 1}.</strong> ${inst?.text}</p>`)?.join('') : ''}
          ${
      includeComponents && step?.components ?
      `<div class="components">
              <h4>Components:</h4>
              ${step?.components?.map((comp) => `
                <div class="component">
                  <strong>${comp?.name}</strong> (Qty: ${comp?.quantity})<br>
                  ${comp?.description}
                </div>
              `)?.join('')}
            </div>` : ''}
        </div>
      `;
    });

    html += '</body></html>';
    return html;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          {generatingGuide ? (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Generating Interactive Guide</h2>
              <p className="text-gray-600">Using GEMINI AI to create detailed assembly instructions...</p>
              <div className="mt-4 bg-blue-50 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-sm text-blue-800">This may take a moment as we generate professional-quality content</p>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Guide</h2>
              <p className="text-gray-600">Preparing your interactive assembly guide...</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="bg-red-50 rounded-lg p-6 mb-4">
            <h2 className="text-xl font-semibold text-red-900 mb-2">Guide Generation Failed</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="space-y-2">
              <button
                onClick={loadInteractiveGuide}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Retry Generation
              </button>
              <button
                onClick={() => navigate('/project-dashboard')}
                className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No guide data
  if (!guideData?.steps?.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="bg-yellow-50 rounded-lg p-6 mb-4">
            <h2 className="text-xl font-semibold text-yellow-900 mb-2">No Guide Content</h2>
            <p className="text-yellow-700 mb-4">No interactive guide content could be generated for this project.</p>
            <button
              onClick={() => navigate('/project-dashboard')}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {guideData?.projectTitle}
                </h1>
                <p className="text-sm text-gray-600">
                  {guideData?.description || 'AI-Generated Interactive Assembly Guide'}
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                  <span>Duration: {guideData?.totalDuration}</span>
                  <span>Difficulty: {guideData?.difficulty}</span>
                  <span>Steps: {guideData?.steps?.length}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* AI Analysis Button */}
              <button
                onClick={handleAIAnalysis}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Brain className="w-4 h-4" />
                AI Analysis
              </button>
              <button
                onClick={() => setShowSearchPanel(!showSearchPanel)}
                className={`p-2 rounded-lg transition-colors ${
                  showSearchPanel
                    ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100 text-gray-600"
                }`}
              >
                <Search className="w-5 h-5" />
              </button>
              <Button
                variant="outline"
                size="sm"
                iconName="Download"
                iconPosition="left"
                onClick={() => console.log('Download clicked')}>
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="Printer"
                iconPosition="left"
                onClick={() => setIsPrintModalOpen(true)}>
                Print
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName={isFullscreen ? "Minimize2" : "Maximize2"}
                onClick={toggleFullscreen} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-screen pt-16">
        {/* Navigation Sidebar */}
        <div className={`transition-all duration-300 ${
        isSidebarCollapsed ? 'w-0' : 'w-80'} flex-shrink-0`
        }>
          <StepNavigationSidebar
            steps={guideData?.steps}
            currentStep={currentStep}
            onStepChange={handleStepChange}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="h-full" />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Step Content */}
          <div className="flex-1 p-6 overflow-hidden">
            <StepContentViewer
              step={guideData?.steps?.[currentStep]}
              stepIndex={currentStep}
              totalSteps={guideData?.steps?.length}
              onPrevious={handlePreviousStep}
              onNext={handleNextStep}
              onComponentClick={handleComponentClick}
              className="h-full" />
          </div>
        </div>
      </div>

      {/* Search Panel */}
      <GuideSearchPanel
        steps={guideData?.steps}
        onSearchResult={handleSearchResult}
        onStepNavigate={handleStepChange}
        isOpen={showSearchPanel}
        onToggle={setShowSearchPanel} />

      {/* AI Analysis Panel */}
      <AIAnalysisPanel
        guideData={{
          markdown: guideData?.markdown || '',
          steps: guideData?.steps || [],
          components: guideData?.components || []
        }}
        analysisResults={aiAnalysisResults}
        onAnalysisUpdate={setAIAnalysisResults}
        isOpen={showAIAnalysis}
        onClose={() => setShowAIAnalysis(false)}
      />

      {/* Component Detail Overlay */}
      <ComponentDetailOverlay
        component={selectedComponent}
        isOpen={!!selectedComponent}
        onClose={() => setSelectedComponent(null)}
        onNavigateToStep={handleStepChange} />

      {/* Print Preview Modal */}
      <PrintPreviewModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        onPrint={handlePrint}
        steps={guideData?.steps}
        projectTitle={guideData?.projectTitle} />
    </div>
  );
};

export default InteractiveGuideViewer;