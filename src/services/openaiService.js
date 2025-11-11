import openai from '../utils/openaiClient';

/**
 * Handles common OpenAI API errors with user-friendly messages.
 * @param {Error} error - The error object from the API.
 * @returns {string} User-friendly error message.
 */
export function handleOpenAIError(error) {
  console.error('OpenAI API Error:', error);

  if (error?.status === 429) {
    return 'Rate limit exceeded. Please wait a moment before trying again.';
  }
  
  if (error?.status === 400) {
    return 'Invalid request. Please check your input and try again.';
  }
  
  if (error?.status === 401) {
    return 'API key is invalid or missing. Please check your configuration.';
  }
  
  if (error?.status === 500) {
    return 'OpenAI service temporarily unavailable. Please try again later.';
  }
  
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Analyzes technical component descriptions to generate precise image prompts for DALL-E.
 * Perfect for kosher wine equipment like triclover clamps, heat exchangers, etc.
 * @param {string} componentName - Name of the technical component.
 * @param {string} context - Additional context about the component usage.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} Enhanced prompt and component analysis.
 */
export async function analyzeTechnicalComponent(componentName, context = '', signal = null) {
  try {
    if (!componentName?.trim()) {
      throw new Error('Please provide a component name to analyze.');
    }

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-5',
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert in industrial food processing equipment, specializing in kosher wine production systems. Analyze technical components and create detailed descriptions for accurate technical diagram generation.' 
        },
        { 
          role: 'user', 
          content: `Analyze this technical component for kosher wine processing: "${componentName}". Context: ${context}. Provide: 1) Technical specifications 2) Key visual features 3) Function in wine processing 4) Enhanced image prompt for DALL-E technical diagram generation.` 
        },
      ],
      reasoning_effort: 'high', // Deep technical analysis
      verbosity: 'high', // Detailed descriptions
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'component_analysis',
          schema: {
            type: 'object',
            properties: {
              component_name: { type: 'string' },
              technical_specs: { type: 'string' },
              visual_features: { type: 'array', items: { type: 'string' } },
              wine_processing_function: { type: 'string' },
              enhanced_dalle_prompt: { type: 'string' },
              diagram_type: { type: 'string', enum: ['schematic', 'isometric', 'cutaway', 'assembly'] },
              safety_considerations: { type: 'array', items: { type: 'string' } }
            },
            required: ['component_name', 'technical_specs', 'visual_features', 'wine_processing_function', 'enhanced_dalle_prompt'],
            additionalProperties: false,
          },
        },
      },
    }, { signal });

    return JSON.parse(response?.choices?.[0]?.message?.content);
    
  } catch (error) {
    console.error('Error in technical component analysis:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Generates technical diagram images using DALL-E with enhanced prompts.
 * Specialized for industrial wine processing equipment.
 * @param {string} enhancedPrompt - Enhanced technical prompt from component analysis.
 * @param {Object} options - Image generation options.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} Generated image details.
 */
export async function generateTechnicalDiagram(enhancedPrompt, options = {}, signal = null) {
  try {
    if (!enhancedPrompt?.trim()) {
      throw new Error('Please provide an enhanced prompt for diagram generation.');
    }

    // Add technical diagram styling to the prompt
    const styledPrompt = `Technical engineering diagram: ${enhancedPrompt}. Style: Clean white background, precise line work, professional technical illustration, labeled components, industrial blueprint aesthetic, high contrast black lines, technical drawing style.`;

    const response = await openai?.images?.generate({
      model: 'dall-e-3',
      prompt: styledPrompt,
      n: 1,
      size: options?.size || '1024x1024',
      quality: options?.quality || 'hd',
      style: 'natural', // More technical/realistic style
    }, { signal });

    return {
      imageUrl: response?.data?.[0]?.url,
      revisedPrompt: response?.data?.[0]?.revised_prompt,
      originalPrompt: enhancedPrompt,
      generatedAt: new Date()?.toISOString(),
    };
    
  } catch (error) {
    console.error('Error generating technical diagram:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Generates instructional voiceover text for technical procedures.
 * Creates TTS-ready content for bildit.ai video generation.
 * @param {Object} componentData - Technical component analysis data.
 * @param {Array} assemblySteps - Array of assembly/operation steps.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} TTS-ready instructional content.
 */
export async function generateInstructionalVoiceover(componentData, assemblySteps = [], signal = null) {
  try {
    if (!componentData || !componentData?.component_name) {
      throw new Error('Please provide valid component data.');
    }

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-5',
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert instructor for kosher wine processing equipment. Create clear, professional voiceover scripts for instructional videos. Use a friendly but authoritative tone suitable for both beginners and experienced operators.' 
        },
        { 
          role: 'user', 
          content: `Create instructional voiceover for: ${JSON.stringify(componentData)}. Assembly steps: ${JSON.stringify(assemblySteps)}. Include: 1) Component introduction 2) Safety overview 3) Step-by-step instructions 4) Quality checkpoints 5) Troubleshooting tips.` 
        },
      ],
      reasoning_effort: 'medium',
      verbosity: 'high', // Detailed for comprehensive instruction
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'voiceover_script',
          schema: {
            type: 'object',
            properties: {
              introduction: { type: 'string' },
              safety_overview: { type: 'string' },
              step_instructions: { 
                type: 'array', 
                items: {
                  type: 'object',
                  properties: {
                    step_number: { type: 'number' },
                    instruction_text: { type: 'string' },
                    duration_estimate: { type: 'string' },
                    emphasis_points: { type: 'array', items: { type: 'string' } }
                  },
                  required: ['step_number', 'instruction_text']
                }
              },
              quality_checkpoints: { type: 'array', items: { type: 'string' } },
              troubleshooting_tips: { type: 'array', items: { type: 'string' } },
              conclusion: { type: 'string' },
              total_estimated_duration: { type: 'string' }
            },
            required: ['introduction', 'safety_overview', 'step_instructions', 'conclusion'],
            additionalProperties: false,
          },
        },
      },
    }, { signal });

    return JSON.parse(response?.choices?.[0]?.message?.content);
    
  } catch (error) {
    console.error('Error generating instructional voiceover:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Converts text to speech using OpenAI's TTS for instructional videos.
 * @param {string} text - Text to convert to speech.
 * @param {Object} options - TTS options.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Blob>} Audio blob for playback or download.
 */
export async function generateTextToSpeech(text, options = {}, signal = null) {
  try {
    if (!text?.trim()) {
      throw new Error('Please provide text to convert to speech.');
    }

    const response = await openai?.audio?.speech?.create({
      model: options?.model || 'tts-1-hd',
      voice: options?.voice || 'nova', // Professional female voice
      input: text?.slice(0, 4096), // TTS input limit
      response_format: options?.format || 'mp3',
      speed: options?.speed || 1.0,
    }, { signal });

    return response;
    
  } catch (error) {
    console.error('Error in text-to-speech generation:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Creates a complete bildit.ai content package for a technical component.
 * Combines component analysis, diagram generation, and TTS voiceover.
 * @param {string} componentName - Name of the technical component.
 * @param {string} context - Additional context about component usage.
 * @param {Array} assemblySteps - Optional assembly steps.
 * @param {Object} options - Generation options.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} Complete content package.
 */
export async function createBildItContentPackage(componentName, context = '', assemblySteps = [], options = {}, signal = null) {
  try {
    if (!componentName?.trim()) {
      throw new Error('Please provide a component name.');
    }

    // Step 1: Analyze the technical component
    console.log('Analyzing technical component...');
    const componentAnalysis = await analyzeTechnicalComponent(componentName, context, signal);
    
    if (signal?.aborted) throw new Error('Operation cancelled');

    // Step 2: Generate technical diagram
    console.log('Generating technical diagram...');
    const diagramResult = await generateTechnicalDiagram(
      componentAnalysis?.enhanced_dalle_prompt, 
      {
        size: options?.imageSize || '1024x1024',
        quality: options?.imageQuality || 'hd'
      },
      signal
    );
    
    if (signal?.aborted) throw new Error('Operation cancelled');

    // Step 3: Generate instructional voiceover script
    console.log('Creating instructional voiceover...');
    const voiceoverScript = await generateInstructionalVoiceover(
      componentAnalysis, 
      assemblySteps,
      signal
    );
    
    if (signal?.aborted) throw new Error('Operation cancelled');

    // Step 4: Generate TTS audio (optional, can be done on-demand)
    let audioBlob = null;
    if (options?.generateAudio && voiceoverScript?.introduction) {
      console.log('Converting to speech...');
      audioBlob = await generateTextToSpeech(
        voiceoverScript?.introduction,
        { voice: options?.voice || 'nova' },
        signal
      );
    }

    return {
      component: componentAnalysis,
      diagram: diagramResult,
      voiceover: voiceoverScript,
      audio: audioBlob,
      metadata: {
        componentName,
        context,
        generatedAt: new Date()?.toISOString(),
        contentType: 'bildit_technical_package'
      }
    };
    
  } catch (error) {
    console.error('Error creating bildit.ai content package:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Analyzes a kosher wine processing workflow to identify all technical components.
 * Perfect for processing user's kosher wine pasteurization manual.
 * @param {string} workflowDescription - Description of the wine processing workflow.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} Identified components and recommended content strategy.
 */
export async function analyzeWineProcessingWorkflow(workflowDescription, signal = null) {
  try {
    if (!workflowDescription?.trim()) {
      throw new Error('Please provide a workflow description to analyze.');
    }

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-5',
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert in kosher wine production and food processing equipment. Analyze workflows to identify technical components that need visual documentation for bildit.ai instructional content.' 
        },
        { 
          role: 'user', 
          content: `Analyze this kosher wine processing workflow and identify all technical components that would benefit from visual diagrams and instructional videos: "${workflowDescription}"` 
        },
      ],
      reasoning_effort: 'high', // Comprehensive analysis
      verbosity: 'high', // Detailed component identification
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'workflow_analysis',
          schema: {
            type: 'object',
            properties: {
              workflow_overview: { type: 'string' },
              identified_components: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    function: { type: 'string' },
                    complexity: { type: 'string', enum: ['simple', 'moderate', 'complex'] },
                    visual_priority: { type: 'string', enum: ['high', 'medium', 'low'] },
                    content_type: { type: 'string', enum: ['image', 'video', 'both'] }
                  },
                  required: ['name', 'function', 'complexity', 'visual_priority', 'content_type']
                }
              },
              content_strategy: { type: 'string' },
              recommended_sequence: { type: 'array', items: { type: 'string' } },
              kosher_considerations: { type: 'array', items: { type: 'string' } }
            },
            required: ['workflow_overview', 'identified_components', 'content_strategy'],
            additionalProperties: false,
          },
        },
      },
    }, { signal });

    return JSON.parse(response?.choices?.[0]?.message?.content);
    
  } catch (error) {
    console.error('Error analyzing wine processing workflow:', error);
    throw new Error(handleOpenAIError(error));
  }
}

/**
 * Streams text generation for real-time component analysis feedback.
 * @param {string} prompt - The analysis prompt.
 * @param {Function} onChunk - Callback to handle each streamed chunk.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 */
export async function streamComponentAnalysis(prompt, onChunk, signal = null) {
  try {
    if (!prompt?.trim()) {
      throw new Error('Please provide a prompt for component analysis.');
    }

    const stream = await openai?.chat?.completions?.create({
      model: 'gpt-5-mini', // Fast streaming for real-time feedback
      messages: [
        { 
          role: 'system', 
          content: 'You are analyzing technical components for bildit.ai content generation. Provide clear, actionable insights.' 
        },
        { role: 'user', content: prompt },
      ],
      stream: true,
      reasoning_effort: 'minimal', // Fast streaming
      verbosity: 'medium', // Balanced detail
    });

    for await (const chunk of stream) {
      if (signal?.aborted) {
        throw new Error('Stream cancelled by user.');
      }
      
      const content = chunk?.choices?.[0]?.delta?.content || '';
      if (content && onChunk) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Error in streaming component analysis:', error);
    throw new Error(handleOpenAIError(error));
  }
}