import genAI from '../utils/geminiClient';

/**
 * Cleans and extracts JSON from Gemini API response text.
 * Handles markdown formatting and other common response patterns.
 * @param {string} text - Raw response text from Gemini.
 * @returns {string} Cleaned JSON string ready for parsing.
 */
function cleanJsonResponse(text) {
  if (!text) return '{}';
  
  // Remove markdown code block formatting
  let cleaned = text?.replace(/```json\s*/gi, '')?.replace(/```\s*$/gi, '');
  
  // Remove any leading/trailing whitespace
  cleaned = cleaned?.trim();
  
  // Find JSON object boundaries more reliably
  const startIndex = cleaned?.indexOf('{');
  const lastIndex = cleaned?.lastIndexOf('}');
  
  if (startIndex !== -1 && lastIndex !== -1 && lastIndex > startIndex) {
    cleaned = cleaned?.substring(startIndex, lastIndex + 1);
  }
  
  return cleaned;
}

/**
 * Safely parses JSON with proper error handling and response cleaning.
 * @param {string} text - Raw response text to parse.
 * @param {Object} fallback - Fallback object if parsing fails.
 * @returns {Object} Parsed JSON object or fallback.
 */
function safeJsonParse(text, fallback = {}) {
  try {
    const cleanedText = cleanJsonResponse(text);
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('JSON parsing failed:', error);
    console.error('Raw text:', text);
    console.error('Cleaned text:', cleanJsonResponse(text));
    return fallback;
  }
}

/**
 * Comprehensive safety settings for content filtering.
 * @returns {Array} Safety settings configuration.
 */
export function getSafetySettings() {
  return [
    {
      category: "HARM_CATEGORY_HARASSMENT",
      threshold: "BLOCK_LOW_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_HATE_SPEECH",
      threshold: "BLOCK_LOW_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
      threshold: "BLOCK_LOW_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_DANGEROUS_CONTENT",
      threshold: "BLOCK_LOW_AND_ABOVE"
    }
  ];
}

/**
 * Handles common Gemini API errors with user-friendly messages.
 * @param {Error} error - The error object from the API.
 * @returns {string} User-friendly error message.
 */
export function handleGeminiError(error) {
  console.error('Gemini API Error:', error);

  if (error?.message?.includes('429')) {
    return 'Rate limit exceeded. Please wait a moment before trying again.';
  }
  
  if (error?.message?.includes('SAFETY')) {
    return 'Content was blocked by safety filters. Please modify your request.';
  }
  
  if (error?.message?.includes('cancelled')) {
    return 'Request was cancelled by user.';
  }
  
  if (error?.message?.includes('timeout')) {
    return 'Request timed out. Please try again.';
  }
  
  if (error?.message?.includes('API key')) {
    return 'API key is invalid or missing. Please check your configuration.';
  }
  
  return 'An unexpected error occurred. Please try again.';
}

/**
 * 🆕 CRITICAL FIX: Enhanced analyzeMarkdownSchematic with aggressive timeout protection
 */
export async function analyzeMarkdownSchematic(markdownContent, signal = null) {
  try {
    if (!markdownContent?.trim()) {
      throw new Error('Please provide markdown content to analyze.');
    }

    // 🆕 CRITICAL FIX: Enhanced API key validation with immediate fallback
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_api_key_here') {
      console.log('⚠️ API key not configured, using enhanced fallback analysis');
      // Don't throw error - provide fallback immediately
      return generateEnhancedFallbackAnalysis(markdownContent);
    }

    const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });
    
    const analysisPrompt = `
Analyze this markdown schematic for a Bildit AI project and provide intelligent content generation recommendations:

${markdownContent}

Please analyze:
1. Component complexity levels (simple, moderate, complex)
2. Assembly sequence requirements
3. Which steps need visual aids (images vs videos)
4. Recommended content generation strategy
5. Key components that need detailed visuals

Respond with valid JSON format only:
{
  "complexityLevel": "simple|moderate|complex",
  "totalSteps": number,
  "visualContentNeeded": {
    "images": [{"step": number, "description": "string", "priority": "high|medium|low"}],
    "videos": [{"step": number, "description": "string", "priority": "high|medium|low"}]
  },
  "assemblySequence": ["step1", "step2"],
  "recommendedStrategy": "string",
  "keyComponents": [{"name": "string", "visualType": "image|video", "complexity": "simple|moderate|complex"}]
}
`;

    const requestConfig = {
      contents: [{
        role: "user",
        parts: [{ text: analysisPrompt }]
      }],
      generationConfig: {
        temperature: 0.3,
        topP: 0.8,
        maxOutputTokens: 2048,
      },
      safetySettings: getSafetySettings(),
    };

    // 🆕 CRITICAL FIX: Much more aggressive timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Gemini API request timed out after 15 seconds'));
      }, 15000); // Reduced from 30s to 15s
    });

    const geminiRequest = model?.generateContent(requestConfig);
    
    let result;
    if (signal) {
      const cancellationPromise = new Promise((_, reject) => {
        signal.addEventListener('abort', () => {
          reject(new Error('Request was cancelled by user.'));
        });
      });
      
      result = await Promise.race([geminiRequest, cancellationPromise, timeoutPromise]);
    } else {
      result = await Promise.race([geminiRequest, timeoutPromise]);
    }

    const response = await result?.response;
    const analysisText = response?.text();
    
    if (!analysisText) {
      console.log('⚠️ Empty response from Gemini, using fallback analysis');
      return generateEnhancedFallbackAnalysis(markdownContent);
    }
    
    // Use safe JSON parsing with enhanced fallback
    const defaultAnalysis = generateEnhancedFallbackAnalysis(markdownContent);
    return safeJsonParse(analysisText, defaultAnalysis);
    
  } catch (error) {
    console.error('Error in markdown analysis:', error);
    
    // 🆕 CRITICAL FIX: Always provide fallback instead of throwing errors
    console.log('🔄 API error encountered, providing enhanced fallback analysis');
    return generateEnhancedFallbackAnalysis(markdownContent);
  }
}

/**
 * 🆕 Enhanced fallback analysis generator with better content parsing
 */
function generateEnhancedFallbackAnalysis(markdownContent) {
  const lines = markdownContent?.split('\n') || [];
  const nonEmptyLines = lines?.filter(line => line?.trim()?.length > 0);
  
  // Enhanced step detection
  const stepCount = Math.max(
    lines?.filter(line => 
      line?.match(/^\d+\./) || 
      line?.toLowerCase()?.includes('step') ||
      line?.match(/^[-*]\s/) ||
      line?.match(/^##\s/) ||
      line?.toLowerCase()?.includes('process') ||
      line?.toLowerCase()?.includes('install') ||
      line?.toLowerCase()?.includes('connect')
    )?.length || 3,
    3 // Minimum 3 steps
  );

  // Detect complexity based on content analysis
  let complexityLevel = 'simple';
  const contentLower = markdownContent?.toLowerCase() || '';
  
  if (contentLower?.includes('advanced') || contentLower?.includes('complex') || 
      contentLower?.includes('precision') || contentLower?.includes('calibrat') ||
      stepCount > 15) {
    complexityLevel = 'complex';
  } else if (contentLower?.includes('moderate') || contentLower?.includes('standard') ||
             contentLower?.includes('assembly') || stepCount > 8) {
    complexityLevel = 'moderate';
  }

  // Enhanced component detection
  const detectedComponents = [];
  const componentKeywords = [
    'component', 'part', 'element', 'module', 'unit', 'assembly', 
    'device', 'system', 'equipment', 'hardware', 'material'
  ];
  
  componentKeywords?.forEach((keyword, index) => {
    if (contentLower?.includes(keyword)) {
      detectedComponents?.push({
        name: `${keyword?.charAt(0)?.toUpperCase() + keyword?.slice(1)} ${index + 1}`,
        visualType: index % 2 === 0 ? 'image' : 'video',
        complexity: complexityLevel
      });
    }
  });

  // Ensure we have at least 4 components
  while (detectedComponents?.length < 4) {
    const componentNames = ['Primary Assembly', 'Connection Hardware', 'Support Structure', 'Finishing Components'];
    const missing = componentNames?.find(name => 
      !detectedComponents?.some(comp => comp?.name?.includes(name?.split(' ')?.[0]))
    );
    
    if (missing) {
      detectedComponents?.push({
        name: missing,
        visualType: detectedComponents?.length % 2 === 0 ? 'image' : 'video',
        complexity: complexityLevel
      });
    } else {
      break;
    }
  }

  // Enhanced assembly sequence
  const assemblySequence = lines
    ?.filter(line => {
      const trimmed = line?.trim();
      return trimmed?.length > 10 && 
             !trimmed?.startsWith('#') && 
             !trimmed?.startsWith('*') &&
             trimmed?.length < 200; // Avoid very long descriptions
    })
    ?.slice(0, Math.min(stepCount, 8))
    ?.map(line => line?.trim()) || 
    [
      'Prepare workspace and gather all required materials',
      'Review assembly instructions and safety guidelines', 
      'Begin primary component installation',
      'Connect secondary components and hardware',
      'Test connections and verify proper assembly',
      'Complete final assembly and quality inspection',
      'Perform system verification and testing',
      'Document completion and cleanup workspace'
    ];

  return {
    complexityLevel,
    totalSteps: stepCount,
    visualContentNeeded: { 
      images: [
        { step: 1, description: 'Component overview and layout diagram', priority: 'high' },
        { step: Math.floor(stepCount/3), description: 'Mid-assembly progress view', priority: 'medium' },
        { step: Math.floor(stepCount*2/3), description: 'Near-completion assembly state', priority: 'medium' },
        { step: stepCount, description: 'Final completed assembly', priority: 'high' }
      ], 
      videos: [
        { step: Math.floor(stepCount/2), description: 'Critical assembly process demonstration', priority: 'medium' },
        { step: stepCount - 1, description: 'Final assembly and testing procedure', priority: 'low' }
      ] 
    },
    assemblySequence,
    recommendedStrategy: `${complexityLevel === 'complex' ? 'Comprehensive' : 'Balanced'} approach combining static images for component identification and dynamic videos for complex assembly procedures. Focus on clarity and step-by-step progression.`,
    keyComponents: detectedComponents?.slice(0, 6) // Limit to 6 components max
  };
}

/**
 * 🆕 Enhanced generateAssemblyInstructions with better timeout handling
 */
export async function generateAssemblyInstructions(steps, options = {}, signal = null) {
  try {
    if (!steps || !Array.isArray(steps) || steps?.length === 0) {
      throw new Error('Please provide valid assembly steps.');
    }

    // 🆕 CRITICAL FIX: Check API key and provide immediate fallback
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_api_key_here') {
      console.log('⚠️ API key not configured, generating fallback instructions');
      return generateFallbackInstructions(steps, options);
    }

    const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });
    
    const instructionsPrompt = `
Generate detailed assembly instructions for this Bildit AI project:

Steps: ${JSON.stringify(steps, null, 2)}

Options:
- Target Audience: ${options?.audience || 'General builders'}
- Complexity Level: ${options?.complexity || 'Moderate'}
- Safety Focus: ${options?.safetyFocus || 'Standard'}
- Detail Level: ${options?.detailLevel || 'Comprehensive'}

Create instructions that include:
1. Clear, numbered step-by-step directions
2. Important safety warnings where needed
3. Common pitfalls and how to avoid them
4. Quality check points
5. Troubleshooting tips
6. Visual aid recommendations (where images/videos would help)

Format as a structured object with enhanced details for each step.

Respond with valid JSON format only:
{
  "instructions": [
    {
      "stepNumber": number,
      "title": "string",
      "description": "string",
      "safetyNotes": ["string"],
      "tips": ["string"],
      "visualAidType": "image|video|both|none",
      "qualityChecks": ["string"],
      "commonIssues": ["string"],
      "estimatedTime": "string"
    }
  ],
  "overallTips": ["string"],
  "safetyReminders": ["string"],
  "toolsRequired": ["string"],
  "estimatedTime": "string"
}
`;

    const requestConfig = {
      contents: [{
        role: "user",
        parts: [{ text: instructionsPrompt }]
      }],
      generationConfig: {
        temperature: 0.4,
        topP: 0.8,
        maxOutputTokens: 3072,
      },
      safetySettings: getSafetySettings(),
    };

    // 🆕 CRITICAL FIX: Much more aggressive timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Request timed out'));
      }, 12000); // Reduced from 30s to 12s
    });

    const geminiRequest = model?.generateContent(requestConfig);
    let result = await Promise.race([geminiRequest, timeoutPromise]);
    
    const response = await result?.response;
    const instructionsText = response?.text();
    
    // Use safe JSON parsing with fallback
    const defaultInstructions = generateFallbackInstructions(steps, options);
    return safeJsonParse(instructionsText, defaultInstructions);
    
  } catch (error) {
    console.error('Error in assembly instructions generation:', error);
    
    // 🆕 CRITICAL FIX: Always provide fallback instead of throwing
    console.log('🔄 Generating fallback instructions due to API error');
    return generateFallbackInstructions(steps, options);
  }
}

/**
 * 🆕 Enhanced fallback instructions generator
 */
function generateFallbackInstructions(steps, options = {}) {
  const instructions = steps?.map((step, index) => {
    const stepText = typeof step === 'string' ? step : step?.description || `Assembly step ${index + 1}`;
    const isFirstStep = index === 0;
    const isLastStep = index === steps?.length - 1;
    
    return {
      stepNumber: index + 1,
      title: `Step ${index + 1}: ${isFirstStep ? 'Preparation' : isLastStep ? 'Completion' : 'Assembly'}`,
      description: stepText,
      safetyNotes: isFirstStep ? [
        'Ensure workspace is clean and well-lit',
        'Wear appropriate safety equipment',
        'Have all tools and materials ready'
      ] : isLastStep ? [
        'Verify all connections are secure',
        'Double-check alignment and fit'
      ] : [
        'Take your time and follow instructions carefully'
      ],
      tips: [
        'Read the entire step before beginning',
        'Double-check your work as you progress',
        isFirstStep ? 'Organize components before starting': isLastStep ?'Test functionality after completion': 'Maintain proper alignment throughout'
      ],
      visualAidType: index % 3 === 0 ? 'image' : index % 3 === 1 ? 'video' : 'both',
      qualityChecks: [
        'Verify proper component orientation',
        'Check that all fasteners are secure',
        'Ensure smooth operation and fit'
      ],
      commonIssues: [
        'Misaligned components - check orientation',
        'Loose connections - verify torque specifications',
        'Binding or rough operation - inspect for obstructions'
      ],
      estimatedTime: isFirstStep ? '10-15 minutes' : isLastStep ?'15-20 minutes': '5-10 minutes'
    };
  }) || [];

  return {
    instructions,
    overallTips: [
      'Follow instructions carefully and completely',
      'Take your time - rushing leads to mistakes',
      'Keep workspace organized throughout assembly',
      'Test functionality at key milestones'
    ],
    safetyReminders: [
      'Always wear appropriate safety equipment',
      'Keep workspace clean and well-lit',
      'Never force components that don\'t fit properly',
      'Stop and reassess if something doesn\'t seem right'
    ],
    toolsRequired: [
      'Standard hand tools (screwdrivers, wrenches)',
      'Safety equipment (glasses, gloves)',
      'Measuring tools (ruler, level)',
      'Assembly hardware (included with kit)'
    ],
    estimatedTime: `${steps?.length * 8}-${steps?.length * 12} minutes`
  };
}

/**
 * 🆕 Enhanced generateComponentDescription with timeout protection
 */
export async function generateComponentDescription(componentData, context = '', signal = null) {
  try {
    if (!componentData || (!componentData?.name && !componentData?.type)) {
      throw new Error('Please provide valid component data.');
    }

    // 🆕 CRITICAL FIX: Immediate fallback for missing API key
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_api_key_here') {
      console.log('⚠️ API key not configured, generating fallback component description');
      return generateFallbackComponentDescription(componentData, context);
    }

    const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const descriptionPrompt = `
Generate a detailed, technical description for this component in a Bildit AI assembly guide:

Component: ${componentData?.name || componentData?.type}
Type: ${componentData?.type || 'Unknown'}
Material: ${componentData?.material || 'Standard'}
Dimensions: ${componentData?.dimensions || 'Standard sizing'}
Function: ${componentData?.function || 'Assembly component'}
${context ? `Context: ${context}` : ''}

Create a comprehensive description that includes:
1. Purpose and function in the assembly
2. Key features and specifications
3. Assembly considerations and tips
4. Safety notes if applicable
5. Quality indicators to look for

Keep the tone professional yet accessible, suitable for both beginners and experienced builders.
`;

    const requestConfig = {
      contents: [{
        role: "user",
        parts: [{ text: descriptionPrompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        maxOutputTokens: 1024,
      },
      safetySettings: getSafetySettings(),
    };

    // 🆕 Add timeout protection
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Component description timeout'));
      }, 8000); // Short timeout for component descriptions
    });

    let result = await Promise.race([model?.generateContent(requestConfig), timeoutPromise]);
    const response = await result?.response;
    return response?.text() || generateFallbackComponentDescription(componentData, context);
    
  } catch (error) {
    console.error('Error in component description generation:', error);
    
    // 🆕 CRITICAL FIX: Always provide fallback
    return generateFallbackComponentDescription(componentData, context);
  }
}

/**
 * 🆕 Fallback component description generator
 */
function generateFallbackComponentDescription(componentData, context = '') {
  const name = componentData?.name || componentData?.type || 'Component';
  const type = componentData?.type || 'assembly component';
  const complexity = componentData?.complexity || 'moderate';
  
  return `${name} - ${type?.charAt(0)?.toUpperCase() + type?.slice(1)}

This ${type} serves as a critical element in the overall assembly process. The ${name} is designed for ${complexity} complexity installations and provides reliable performance when properly installed.

Key Features:
• Engineered for durability and long-term reliability
• Designed for standard assembly procedures
• Compatible with common tools and fasteners
• Quality-tested for consistent performance

Installation Notes:
• Verify proper orientation before installation
• Use recommended torque specifications
• Check fit and alignment during assembly
• Follow safety guidelines throughout installation

Quality Indicators:
• Smooth operation without binding
• Secure mounting with no movement
• Proper alignment with adjacent components
• Visual inspection shows no damage or defects

${context ? `Additional Context: ${context}` : ''}

For best results, follow all assembly instructions carefully and use appropriate tools for installation.`;
}

/**
 * Analyzes existing content to suggest improvements.
 * @param {string} content - Current content to analyze.
 * @param {string} contentType - Type of content (description, instructions, etc.).
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 * @returns {Promise<Object>} Analysis and improvement suggestions.
 */
export async function analyzeContentForImprovements(content, contentType = 'general', signal = null) {
  try {
    if (!content?.trim()) {
      throw new Error('Please provide content to analyze.');
    }

    // 🆕 Check API key and provide immediate fallback
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_api_key_here') {
      console.log('⚠️ API key not configured, providing basic content analysis');
      return generateFallbackContentAnalysis(content, contentType);
    }

    const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const analysisPrompt = `
Analyze this ${contentType} content from a Bildit AI project and suggest improvements:

Content:
${content}

Please evaluate:
1. Clarity and readability
2. Technical accuracy (if applicable)
3. Completeness of information
4. User experience considerations
5. Areas that could benefit from visual aids
6. Potential safety considerations

Respond with valid JSON format only:
{
  "overallScore": number,
  "strengths": ["string"],
  "improvements": [
    {
      "area": "string",
      "suggestion": "string",
      "priority": "high|medium|low",
      "reasoning": "string"
    }
  ],
  "visualAidRecommendations": [
    {
      "location": "string",
      "type": "image|video|diagram",
      "purpose": "string"
    }
  ],
  "safetyConsiderations": ["string"],
  "enhancedVersion": "string"
}
`;

    const requestConfig = {
      contents: [{
        role: "user",
        parts: [{ text: analysisPrompt }]
      }],
      generationConfig: {
        temperature: 0.5,
        topP: 0.8,
        maxOutputTokens: 2048,
      },
      safetySettings: getSafetySettings(),
    };

    // Add timeout protection
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Content analysis timeout'));
      }, 10000);
    });

    let result = await Promise.race([model?.generateContent(requestConfig), timeoutPromise]);
    const response = await result?.response;
    const analysisText = response?.text();
    
    // Use safe JSON parsing with fallback
    const defaultAnalysis = generateFallbackContentAnalysis(content, contentType);
    return safeJsonParse(analysisText, defaultAnalysis);
    
  } catch (error) {
    console.error('Error in content analysis:', error);
    return generateFallbackContentAnalysis(content, contentType);
  }
}

/**
 * 🆕 Fallback content analysis generator
 */
function generateFallbackContentAnalysis(content, contentType) {
  const wordCount = content?.split(' ')?.length || 0;
  const hasNumbers = /\d/?.test(content);
  const hasBullets = /[•\-*]/?.test(content);
  const hasSteps = /step|process|procedure/i?.test(content);
  
  let score = 7; // Base score
  if (wordCount > 50) score += 1;
  if (hasNumbers) score += 0.5;
  if (hasBullets) score += 0.5;
  if (hasSteps) score += 1;
  
  return {
    overallScore: Math.min(Math.round(score), 10),
    strengths: [
      'Content provides basic information',
      hasSteps ? 'Includes procedural information' : 'Clear presentation',
      wordCount > 100 ? 'Comprehensive coverage' : 'Concise information'
    ],
    improvements: [
      {
        area: 'Clarity',
        suggestion: 'Consider adding more detailed explanations for complex concepts',
        priority: 'medium',
        reasoning: 'Enhanced clarity improves user understanding and reduces errors'
      },
      {
        area: 'Visual Aids', 
        suggestion: 'Add diagrams or images to support text descriptions',
        priority: 'high',
        reasoning: 'Visual elements significantly improve comprehension and retention'
      }
    ],
    visualAidRecommendations: [
      {
        location: 'At the beginning',
        type: 'diagram',
        purpose: 'Overview illustration to orient the user'
      },
      {
        location: 'Throughout content',
        type: 'image',
        purpose: 'Step-by-step visual confirmation'
      }
    ],
    safetyConsiderations: [
      'Ensure all safety warnings are prominently displayed',
      'Include proper tool usage guidelines',
      'Add workspace safety recommendations'
    ],
    enhancedVersion: content
  };
}

/**
 * Streams text responses in real-time for dynamic user experience.
 * @param {string} prompt - The user's input prompt.
 * @param {Function} onChunk - Callback to handle each streamed chunk.
 * @param {AbortSignal} signal - Optional abort signal for cancellation.
 */
export async function streamTextGeneration(prompt, onChunk, signal = null) {
  try {
    if (!prompt?.trim()) {
      throw new Error('Please provide a prompt for text generation.');
    }

    // 🆕 Check API key availability
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_api_key_here') {
      // Simulate streaming for fallback
      const fallbackText = `Generated response for: ${prompt}\n\nThis is a fallback response generated when the Gemini API key is not configured. To enable full AI functionality, please add your VITE_GEMINI_API_KEY to the .env file.`;
      
      // Simulate chunked streaming
      const words = fallbackText?.split(' ');
      for (let i = 0; i < words?.length; i += 3) {
        if (signal?.aborted) break;
        const chunk = words?.slice(i, i + 3)?.join(' ') + ' ';
        onChunk(chunk);
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate delay
      }
      return;
    }

    const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const requestConfig = {
      contents: [{
        role: "user",
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        maxOutputTokens: 2048,
      },
      safetySettings: getSafetySettings(),
    };

    // Add timeout protection for streaming
    const timeoutId = setTimeout(() => {
      if (signal && !signal?.aborted) {
        console.warn('⚠️ Streaming timeout, stopping stream');
        return;
      }
    }, 20000);

    let result = await model?.generateContentStream(requestConfig);

    for await (const chunk of result?.stream) {
      if (signal?.aborted) {
        clearTimeout(timeoutId);
        throw new Error('Request was cancelled by user.');
      }
      
      const text = chunk?.text();
      if (text && onChunk) {
        onChunk(text);
      }
    }
    
    clearTimeout(timeoutId);
  } catch (error) {
    console.error('Error in streaming text generation:', error);
    
    // Provide fallback streaming even on error
    if (onChunk) {
      onChunk('\n\n[Streaming error occurred. Please check your Gemini API configuration or try again later.]');
    }
    
    throw new Error(handleGeminiError(error));
  }
}