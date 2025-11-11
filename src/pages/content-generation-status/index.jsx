import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Play, Pause, RotateCcw } from 'lucide-react';
import { contentGenerationService } from '../../services/contentGenerationService';
import ProgressBar from './components/ProgressBar';
import ActivityFeed from './components/ActivityFeed';
import ContentPreview from './components/ContentPreview';

const ContentGenerationStatus = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [projectId, setProjectId] = useState(searchParams?.get('projectId') || '');
  const [currentProject, setCurrentProject] = useState(null);
  const [generationStages, setGenerationStages] = useState([]);
  const [currentStage, setCurrentStage] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);

  const stages = [
    { name: 'Markdown Analysis', type: 'analyzing', description: 'Parsing and understanding source content' },
    { name: 'Content Structuring', type: 'processing', description: 'Organizing information into structured format' },
    { name: 'Interactive Guide Generation', type: 'generating_guides', description: 'Creating step-by-step interactive instructions' },
    { name: 'Video Tutorial Creation', type: 'generating_videos', description: 'Developing video tutorial scripts and descriptions' },
    { name: 'Manual Compilation', type: 'finalizing', description: 'Assembling comprehensive digital manual' }
  ];

  useEffect(() => {
    if (projectId) {
      loadProjectData();
      startContentGeneration();
    }
  }, [projectId]);

  useEffect(() => {
    return () => {
      if (intervalRef?.current) {
        clearInterval(intervalRef?.current);
      }
    };
  }, []);

  const loadProjectData = async () => {
    try {
      const projects = await contentGenerationService?.getUserProjects();
      const project = projects?.find(p => p?.id === projectId);
      if (project) {
        setCurrentProject(project);
        addActivityLog('Project loaded successfully', 'info');
      }
    } catch (err) {
      setError('Failed to load project data');
      addActivityLog('Failed to load project data', 'error');
    }
  };

  const startContentGeneration = async () => {
    if (!projectId) return;

    setIsGenerating(true);
    setError('');
    addActivityLog('Starting content generation process', 'info');
    
    try {
      // Initialize all stages with 0% progress
      const initialStages = stages?.map((stage, index) => ({
        ...stage,
        progress: 0,
        status: index === 0 ? 'processing' : 'pending',
        estimatedTime: '2:00',
        currentOperation: index === 0 ? 'Initializing...' : 'Waiting...'
      }));
      
      setGenerationStages(initialStages);
      setCurrentStage(0);

      // Start progress simulation and actual generation
      simulateProgress();
      await executeContentGeneration();
      
    } catch (err) {
      console.error('Content generation error:', err);
      setError(err?.message);
      addActivityLog(`Generation failed: ${err?.message}`, 'error');
      setIsGenerating(false);
    }
  };

  const executeContentGeneration = async () => {
    if (!currentProject) return;

    const content = currentProject?.markdown_content || currentProject?.description || 'Default content for generation';

    try {
      // Stage 1: Interactive Guide Generation
      addActivityLog('Generating interactive guide with GEMINI AI', 'processing');
      const guide = await contentGenerationService?.generateInteractiveGuide(projectId, content);
      
      // Stage 2: Video Tutorial Generation
      addActivityLog('Creating video tutorial script', 'processing');
      const video = await contentGenerationService?.generateVideoTutorial(projectId, content);
      
      // Stage 3: Digital Manual Generation
      addActivityLog('Compiling digital manual', 'processing');
      const manual = await contentGenerationService?.generateDigitalManual(projectId, content);

      setGeneratedContent({ guide, video, manual });
      addActivityLog('All content generated successfully', 'success');
      
    } catch (err) {
      console.error('GEMINI generation error:', err);
      throw new Error('Failed to generate content with GEMINI AI');
    }
  };

  const simulateProgress = () => {
    let stageIndex = 0;
    let stageProgress = 0;

    intervalRef.current = setInterval(() => {
      if (isPaused) return;

      stageProgress += Math.random() * 15 + 5; // Progress 5-20% per iteration
      
      if (stageProgress >= 100) {
        stageProgress = 100;
        // Move to next stage
        setTimeout(() => {
          stageIndex++;
          if (stageIndex < stages?.length) {
            stageProgress = 0;
            setCurrentStage(stageIndex);
            addActivityLog(`Starting ${stages?.[stageIndex]?.name}`, 'info');
          } else {
            // All stages complete
            setIsGenerating(false);
            clearInterval(intervalRef?.current);
            addActivityLog('Content generation completed successfully', 'success');
          }
        }, 1000);
      }

      // Update current stage progress
      setGenerationStages(prev => prev?.map((stage, index) => {
        if (index === stageIndex) {
          return {
            ...stage,
            progress: Math.min(stageProgress, 100),
            status: stageProgress >= 100 ? 'completed' : 'processing',
            currentOperation: getStageOperation(stage?.type, stageProgress)
          };
        } else if (index < stageIndex) {
          return { ...stage, progress: 100, status: 'completed' };
        } else {
          return { ...stage, progress: 0, status: 'pending' };
        }
      }));

      // Calculate overall progress
      const totalProgress = ((stageIndex * 100) + stageProgress) / stages?.length;
      setOverallProgress(Math.min(totalProgress, 100));

    }, 1500);
  };

  const getStageOperation = (stageType, progress) => {
    const operations = {
      analyzing: [
        'Parsing markdown structure...',
        'Extracting key components...',
        'Identifying content patterns...',
        'Analysis complete'
      ],
      processing: [
        'Structuring information...',
        'Creating content outline...',
        'Organizing sections...',
        'Structure finalized'
      ],
      generating_guides: [
        'Initializing GEMINI AI...',
        'Generating step-by-step instructions...',
        'Adding safety notes and tips...',
        'Interactive guide ready'
      ],
      generating_videos: [
        'Creating video script...',
        'Adding visual descriptions...',
        'Optimizing for engagement...',
        'Video tutorial complete'
      ],
      finalizing: [
        'Compiling all content...',
        'Formatting digital manual...',
        'Final quality checks...',
        'Generation complete'
      ]
    };

    const stageOps = operations?.[stageType] || ['Processing...'];
    const opIndex = Math.min(Math.floor((progress / 100) * stageOps?.length), stageOps?.length - 1);
    return stageOps?.[opIndex];
  };

  const addActivityLog = (message, type = 'info') => {
    const newLog = {
      id: Date.now(),
      timestamp: new Date()?.toLocaleTimeString(),
      message,
      type
    };
    setActivityLogs(prev => [newLog, ...prev?.slice(0, 99)]); // Keep last 100 logs
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    addActivityLog(isPaused ? 'Generation resumed' : 'Generation paused', 'info');
  };

  const restartGeneration = () => {
    if (intervalRef?.current) {
      clearInterval(intervalRef?.current);
    }
    setCurrentStage(0);
    setOverallProgress(0);
    setGeneratedContent(null);
    setActivityLogs([]);
    setError('');
    startContentGeneration();
  };

  const viewResults = () => {
    navigate('/generated-content-library');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Content Generation Status</h1>
              <p className="text-gray-600 mt-1">Real-time monitoring of AI-powered content creation</p>
              {currentProject && (
                <p className="text-sm text-blue-600 mt-2">Project: {currentProject?.name}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isGenerating && (
                <>
                  <button
                    onClick={togglePause}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                  >
                    {isPaused ? <Play size={16} /> : <Pause size={16} />}
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={restartGeneration}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    <RotateCcw size={16} />
                    Restart
                  </button>
                </>
              )}
              {overallProgress >= 100 && (
                <button
                  onClick={viewResults}
                  className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <CheckCircle size={16} />
                  View Results
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle size={20} />
              <span className="font-medium">Error: {error}</span>
            </div>
          </div>
        )}

        {/* Main Progress Display */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Overall Progress */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Progress</h3>
            <ProgressBar progress={overallProgress} size="large" />
            <div className="mt-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{Math.round(overallProgress)}%</div>
              <div className="text-sm text-gray-600">Complete</div>
            </div>
          </div>

          {/* Current Stage */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Stage</h3>
            {generationStages?.[currentStage] && (
              <div>
                <div className="text-xl font-medium text-blue-600 mb-2">
                  {generationStages?.[currentStage]?.name}
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  {generationStages?.[currentStage]?.description}
                </div>
                <div className="text-sm font-medium text-gray-700">
                  {generationStages?.[currentStage]?.currentOperation}
                </div>
                <ProgressBar progress={generationStages?.[currentStage]?.progress} className="mt-3" />
              </div>
            )}
          </div>

          {/* Time Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Time Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={16} />
                <span>Estimated: 8-12 minutes</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={16} />
                <span>Elapsed: {Math.floor(Date.now() / 60000)} minutes</span>
              </div>
              {isPaused && (
                <div className="text-yellow-600 font-medium">Generation Paused</div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Stage Progress */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Generation Stages</h3>
          <div className="space-y-4">
            {generationStages?.map((stage, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      stage?.status === 'completed' ? 'bg-green-500' :
                      stage?.status === 'processing'? 'bg-blue-500' : 'bg-gray-300'
                    }`} />
                    <span className="font-medium">{stage?.name}</span>
                  </div>
                  <span className="text-sm text-gray-500">{Math.round(stage?.progress)}%</span>
                </div>
                <div className="text-sm text-gray-600 mb-2">{stage?.description}</div>
                <div className="text-xs text-gray-500 mb-2">{stage?.currentOperation}</div>
                <ProgressBar progress={stage?.progress} />
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed and Content Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityFeed activities={activityLogs} />
          {generatedContent && <ContentPreview content={generatedContent} />}
        </div>
      </div>
    </div>
  );
};

export default ContentGenerationStatus;