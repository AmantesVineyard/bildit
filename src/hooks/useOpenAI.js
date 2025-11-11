import { useState, useCallback, useRef } from 'react';
import {
  analyzeTechnicalComponent,
  generateTechnicalDiagram,
  generateInstructionalVoiceover,
  generateTextToSpeech,
  createBildItContentPackage,
  analyzeWineProcessingWorkflow,
  streamComponentAnalysis,
} from '../services/openaiService';

/**
 * Custom hook for OpenAI integration in bildit.ai application.
 * Provides state management and error handling for AI-powered content generation.
 * @returns {Object} OpenAI functions and state management.
 */
export function useOpenAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(null);
  const abortControllerRef = useRef(null);

  /**
   * Cancels any ongoing OpenAI operation.
   */
  const cancelOperation = useCallback(() => {
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  /**
   * Analyzes a technical component with loading state management.
   * @param {string} componentName - Name of the technical component.
   * @param {string} context - Additional context.
   * @returns {Promise<Object>} Component analysis results.
   */
  const analyzeComponent = useCallback(async (componentName, context = '') => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Analyzing technical component...');
      
      abortControllerRef.current = new AbortController();
      
      const result = await analyzeTechnicalComponent(
        componentName,
        context,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Analysis complete');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Generates a technical diagram with loading state management.
   * @param {string} enhancedPrompt - Enhanced DALL-E prompt.
   * @param {Object} options - Generation options.
   * @returns {Promise<Object>} Generated diagram details.
   */
  const generateDiagram = useCallback(async (enhancedPrompt, options = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Generating technical diagram...');
      
      abortControllerRef.current = new AbortController();
      
      const result = await generateTechnicalDiagram(
        enhancedPrompt,
        options,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Diagram generated successfully');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Creates instructional voiceover with loading state management.
   * @param {Object} componentData - Component analysis data.
   * @param {Array} assemblySteps - Assembly steps.
   * @returns {Promise<Object>} Voiceover script.
   */
  const createVoiceover = useCallback(async (componentData, assemblySteps = []) => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Creating instructional voiceover...');
      
      abortControllerRef.current = new AbortController();
      
      const result = await generateInstructionalVoiceover(
        componentData,
        assemblySteps,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Voiceover script created');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Converts text to speech with loading state management.
   * @param {string} text - Text to convert.
   * @param {Object} options - TTS options.
   * @returns {Promise<Blob>} Audio blob.
   */
  const convertToSpeech = useCallback(async (text, options = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Converting text to speech...');
      
      abortControllerRef.current = new AbortController();
      
      const result = await generateTextToSpeech(
        text,
        options,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Audio generated successfully');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Creates a complete bildit.ai content package with comprehensive progress tracking.
   * @param {string} componentName - Component name.
   * @param {string} context - Additional context.
   * @param {Array} assemblySteps - Assembly steps.
   * @param {Object} options - Generation options.
   * @returns {Promise<Object>} Complete content package.
   */
  const createContentPackage = useCallback(async (componentName, context = '', assemblySteps = [], options = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      
      abortControllerRef.current = new AbortController();
      
      // Custom progress tracking
      const progressSteps = [
        'Analyzing technical component...',
        'Generating technical diagram...',
        'Creating instructional script...',
        options?.generateAudio ? 'Converting to speech...' : null,
        'Finalizing content package...'
      ]?.filter(Boolean);
      
      let currentStep = 0;
      const updateProgress = (step) => {
        setProgress(`${step} (${currentStep + 1}/${progressSteps?.length})`);
        currentStep++;
      };
      
      // Override console.log temporarily to track progress
      const originalLog = console.log;
      console.log = (message) => {
        if (progressSteps?.some(step => message?.includes(step?.split('.')?.[0]))) {
          updateProgress(message);
        }
        originalLog(message);
      };
      
      const result = await createBildItContentPackage(
        componentName,
        context,
        assemblySteps,
        options,
        abortControllerRef?.current?.signal
      );
      
      // Restore original console.log
      console.log = originalLog;
      
      setProgress('Content package created successfully');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Analyzes wine processing workflow with loading state management.
   * @param {string} workflowDescription - Workflow description.
   * @returns {Promise<Object>} Workflow analysis.
   */
  const analyzeWorkflow = useCallback(async (workflowDescription) => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Analyzing wine processing workflow...');
      
      abortControllerRef.current = new AbortController();
      
      const result = await analyzeWineProcessingWorkflow(
        workflowDescription,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Workflow analysis complete');
      return result;
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Operation was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Streams component analysis with real-time updates.
   * @param {string} prompt - Analysis prompt.
   * @param {Function} onUpdate - Callback for streaming updates.
   * @returns {Promise<void>}
   */
  const streamAnalysis = useCallback(async (prompt, onUpdate) => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress('Starting real-time analysis...');
      
      abortControllerRef.current = new AbortController();
      
      await streamComponentAnalysis(
        prompt,
        onUpdate,
        abortControllerRef?.current?.signal
      );
      
      setProgress('Streaming complete');
      
    } catch (error) {
      if (error?.message?.includes('cancelled')) {
        setError('Stream was cancelled');
      } else {
        setError(error?.message);
      }
      throw error;
    } finally {
      setIsLoading(false);
      setProgress(null);
      abortControllerRef.current = null;
    }
  }, []);

  return {
    // State
    isLoading,
    error,
    progress,
    
    // Actions
    analyzeComponent,
    generateDiagram,
    createVoiceover,
    convertToSpeech,
    createContentPackage,
    analyzeWorkflow,
    streamAnalysis,
    cancelOperation,
    
    // Utilities
    clearError: useCallback(() => setError(null), []),
    resetState: useCallback(() => {
      setIsLoading(false);
      setError(null);
      setProgress(null);
    }, []),
  };
}

export default useOpenAI;