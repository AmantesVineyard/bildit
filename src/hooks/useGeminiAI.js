import { useRef, useState, useCallback } from 'react';
import {
  analyzeMarkdownSchematic,
  generateComponentDescription,
  generateAssemblyInstructions,
  analyzeContentForImprovements,
  streamTextGeneration
} from '../services/geminiService';

/**
 * React hook for managing Gemini AI operations with cancellation support.
 * @returns {Object} Hook utilities for AI request management.
 */
export default function useGeminiAI() {
  const abortControllerRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const startRequest = useCallback(async (requestFunction, stages = []) => {
    // Create new abort controller
    abortControllerRef.current = new AbortController();
    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessingStage('Initializing AI analysis...');
    setError(null);

    try {
      // Default progress stages for AI operations
      const defaultStages = [
        { stage: 'Understanding content...', progress: 10 },
        { stage: 'Analyzing structure...', progress: 25 },
        { stage: 'Processing with AI...', progress: 50 },
        { stage: 'Generating insights...', progress: 75 },
        { stage: 'Finalizing results...', progress: 95 }
      ];

      const progressStages = stages?.length > 0 ? stages : defaultStages;

      // Start progress simulation
      let currentStageIndex = 0;
      const progressInterval = setInterval(() => {
        if (currentStageIndex < progressStages?.length) {
          const stage = progressStages?.[currentStageIndex];
          setProcessingStage(stage?.stage);
          setProcessingProgress(stage?.progress);
          currentStageIndex++;
        }
      }, 1000);

      // Execute the actual request
      const result = await requestFunction(abortControllerRef?.current?.signal);
      
      // Clean up progress simulation
      clearInterval(progressInterval);
      setProcessingProgress(100);
      setProcessingStage('Complete!');
      
      return result;
    } catch (err) {
      setError(err?.message);
      throw err;
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  }, []);

  const cancelRequest = useCallback(() => {
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
      setIsProcessing(false);
      setProcessingStage('Cancelled');
      setProcessingProgress(0);
      setError('Request was cancelled by user.');
    }
  }, []);

  const analyzeSchematic = useCallback(async (markdownContent) => {
    return await startRequest(
      (signal) => analyzeMarkdownSchematic(markdownContent, signal),
      [
        { stage: 'Reading markdown content...', progress: 15 },
        { stage: 'Analyzing component structure...', progress: 35 },
        { stage: 'Determining complexity levels...', progress: 55 },
        { stage: 'Generating recommendations...', progress: 80 },
        { stage: 'Finalizing analysis...', progress: 95 }
      ]
    );
  }, [startRequest]);

  const generateDescription = useCallback(async (componentData, context = '') => {
    return await startRequest(
      (signal) => generateComponentDescription(componentData, context, signal),
      [
        { stage: 'Processing component data...', progress: 20 },
        { stage: 'Understanding context...', progress: 40 },
        { stage: 'Generating description...', progress: 70 },
        { stage: 'Enhancing content...', progress: 90 }
      ]
    );
  }, [startRequest]);

  const generateInstructions = useCallback(async (steps, options = {}) => {
    return await startRequest(
      (signal) => generateAssemblyInstructions(steps, options, signal),
      [
        { stage: 'Analyzing assembly steps...', progress: 15 },
        { stage: 'Identifying key components...', progress: 30 },
        { stage: 'Creating detailed instructions...', progress: 60 },
        { stage: 'Adding safety considerations...', progress: 80 },
        { stage: 'Finalizing guide...', progress: 95 }
      ]
    );
  }, [startRequest]);

  const analyzeContent = useCallback(async (content, contentType = 'general') => {
    return await startRequest(
      (signal) => analyzeContentForImprovements(content, contentType, signal),
      [
        { stage: 'Reading content...', progress: 20 },
        { stage: 'Evaluating clarity...', progress: 40 },
        { stage: 'Checking completeness...', progress: 60 },
        { stage: 'Generating suggestions...', progress: 85 }
      ]
    );
  }, [startRequest]);

  const streamContent = useCallback(async (prompt, onChunk) => {
    return await startRequest(
      (signal) => streamTextGeneration(prompt, onChunk, signal),
      [
        { stage: 'Initializing stream...', progress: 10 },
        { stage: 'Processing prompt...', progress: 30 },
        { stage: 'Streaming content...', progress: 60 },
        { stage: 'Completing stream...', progress: 95 }
      ]
    );
  }, [startRequest]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Process uploaded markdown file to generate project content
   * This is the main function that replaces sample data with real AI processing
   */
  const processMarkdownSchematic = useCallback(async (markdownContent, options = {}) => {
    if (!markdownContent?.trim()) {
      throw new Error('Please provide markdown content to process.');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('🔄 Processing markdown schematic with AI...');
      
      // Step 1: Analyze the markdown structure
      const analysis = await analyzeMarkdownSchematic(markdownContent);
      
      if (!analysis) {
        throw new Error('Failed to analyze markdown content');
      }

      console.log('✅ Markdown analysis completed:', {
        complexity: analysis?.complexityLevel,
        steps: analysis?.totalSteps,
        components: analysis?.keyComponents?.length
      });

      // Step 2: Generate detailed instructions if we have assembly sequence
      let detailedInstructions = null;
      if (analysis?.assemblySequence?.length > 0) {
        detailedInstructions = await generateAssemblyInstructions(
          analysis?.assemblySequence,
          {
            audience: options?.audience || 'General builders',
            complexity: analysis?.complexityLevel,
            safetyFocus: options?.safetyFocus || 'Standard',
            detailLevel: options?.detailLevel || 'Comprehensive'
          }
        );
      }

      // Step 3: Structure the results for the application
      const processedResult = {
        analysis: {
          complexity: analysis?.complexityLevel,
          totalSteps: analysis?.totalSteps,
          recommendedStrategy: analysis?.recommendedStrategy,
          keyComponents: analysis?.keyComponents || []
        },
        steps: detailedInstructions?.instructions?.map((instruction, index) => ({
          id: `step-${index + 1}`,
          stepNumber: instruction?.stepNumber || (index + 1),
          title: instruction?.title,
          description: instruction?.description,
          duration: instruction?.estimatedTime || detailedInstructions?.estimatedTime || '5:00',
          instructions: instruction?.tips || [],
          safetyNotes: instruction?.safetyNotes || [],
          visualAidType: instruction?.visualAidType || 'image',
          qualityChecks: instruction?.qualityChecks || []
        })) || [],
        components: analysis?.keyComponents?.map((component, index) => ({
          id: `component-${index + 1}`,
          name: component?.name,
          type: component?.visualType,
          complexity: component?.complexity,
          description: `${component?.name} - Requires ${component?.visualType} visualization`,
          category: component?.visualType === 'video' ? 'animation' : 'static'
        })) || [],
        metadata: {
          toolsRequired: detailedInstructions?.toolsRequired || [],
          overallTips: detailedInstructions?.overallTips || [],
          safetyReminders: detailedInstructions?.safetyReminders || [],
          estimatedTime: detailedInstructions?.estimatedTime || 'Variable'
        },
        visualContent: analysis?.visualContentNeeded || { images: [], videos: [] }
      };

      console.log('🎉 Markdown processing completed:', {
        stepsGenerated: processedResult?.steps?.length,
        componentsFound: processedResult?.components?.length,
        complexity: processedResult?.analysis?.complexity
      });

      return processedResult;

    } catch (error) {
      console.error('💥 Markdown processing failed:', error);
      setError(error?.message || 'Failed to process markdown schematic');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Generate enhanced component descriptions for better project visualization
   */
  const enhanceComponentDescriptions = useCallback(async (components) => {
    if (!components || !Array.isArray(components) || components?.length === 0) {
      throw new Error('Please provide components to enhance.');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('🎨 Enhancing component descriptions...');
      
      const enhancedComponents = await Promise.all(
        components?.map(async (component) => {
          try {
            const enhancedDescription = await generateComponentDescription(
              {
                name: component?.name,
                type: component?.type,
                complexity: component?.complexity
              },
              `Project context: ${component?.category || 'General assembly'}`
            );

            return {
              ...component,
              enhancedDescription,
              originalDescription: component?.description
            };
          } catch (componentError) {
            console.warn(`⚠️ Failed to enhance ${component?.name}:`, componentError);
            return {
              ...component,
              enhancedDescription: component?.description || `${component?.name} component`,
              originalDescription: component?.description
            };
          }
        })
      );

      console.log(`✅ Enhanced descriptions for ${enhancedComponents?.length} components`);
      return enhancedComponents;

    } catch (error) {
      console.error('💥 Component enhancement failed:', error);
      setError(error?.message || 'Failed to enhance component descriptions');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Analyze existing project content for improvements
   * Helps identify areas where AI can enhance the project
   */
  const analyzeProjectForImprovements = useCallback(async (projectData) => {
    if (!projectData) {
      throw new Error('Please provide project data to analyze.');
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('🔍 Analyzing project for improvements...');
      
      const improvements = [];

      // Analyze steps
      if (projectData?.steps?.length > 0) {
        for (const step of projectData?.steps) {
          if (step?.description?.length < 50) {
            improvements?.push({
              type: 'step_description',
              stepId: step?.id,
              suggestion: 'Step description could be more detailed',
              priority: 'medium'
            });
          }
        }
      }

      // Analyze components
      if (projectData?.components?.length > 0) {
        for (const component of projectData?.components) {
          if (!component?.imageUrl) {
            improvements?.push({
              type: 'component_visual',
              componentId: component?.id,
              suggestion: 'Component would benefit from visual representation',
              priority: 'high'
            });
          }
        }
      }

      // Check for missing safety information
      const hasSafetyInfo = projectData?.steps?.some(step => 
        step?.safetyNotes?.length > 0
      );

      if (!hasSafetyInfo) {
        improvements?.push({
          type: 'safety_information',
          suggestion: 'Project would benefit from safety guidelines',
          priority: 'high'
        });
      }

      console.log(`✅ Analysis complete: ${improvements?.length} improvements identified`);
      
      return {
        improvements,
        overallScore: Math.max(1, 10 - improvements?.length),
        recommendations: improvements?.filter(imp => imp?.priority === 'high')
      };

    } catch (error) {
      console.error('💥 Project analysis failed:', error);
      setError(error?.message || 'Failed to analyze project');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // Request management
    isProcessing,
    processingStage,
    processingProgress,
    error,
    cancelRequest,
    clearError,
    
    // AI operations
    analyzeSchematic,
    generateDescription,
    generateInstructions,
    analyzeContent,
    streamContent,
    processMarkdownSchematic,
    enhanceComponentDescriptions,
    analyzeProjectForImprovements
  };
}

/**
 * Hook for managing streaming text generation with real-time updates.
 * @returns {Object} Streaming utilities.
 */
export function useStreamingText() {
  const [streamedText, setStreamedText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState(null);
  const abortControllerRef = useRef(null);

  const startStreaming = useCallback(async (prompt) => {
    setStreamedText('');
    setIsStreaming(true);
    setStreamError(null);
    
    abortControllerRef.current = new AbortController();
    
    try {
      await streamTextGeneration(
        prompt,
        (chunk) => {
          setStreamedText(prev => prev + chunk);
        },
        abortControllerRef?.current?.signal
      );
    } catch (error) {
      setStreamError(error?.message);
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }, []);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
      setIsStreaming(false);
    }
  }, []);

  const clearStream = useCallback(() => {
    setStreamedText('');
    setStreamError(null);
  }, []);

  return {
    streamedText,
    isStreaming,
    streamError,
    startStreaming,
    stopStreaming,
    clearStream
  };
}