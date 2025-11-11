import genAI from '../utils/geminiClient';
import { supabase } from '../lib/supabase';

/**
 * Service for generating and managing interactive guides using GEMINI AI
 */
export class InteractiveGuideService {
  /**
   * Generates a complete interactive guide based on project data
   * @param {string} projectId - The project ID to generate guide for
   * @returns {Promise<Object>} Generated guide data
   */
  async generateGuideForProject(projectId) {
    try {
      // Get project data from database
      const { data: project, error: projectError } = await supabase?.from('projects')?.select('*')?.eq('id', projectId)?.single();

      if (projectError || !project) {
        throw new Error('Project not found');
      }

      // Get project steps and components
      const { data: steps } = await supabase?.from('project_steps')?.select('*')?.eq('project_id', projectId)?.order('step_number', { ascending: true });

      const { data: components } = await supabase?.from('project_components')?.select('*')?.eq('project_id', projectId)?.order('step_order', { ascending: true });

      // Generate enhanced guide content using GEMINI
      const enhancedGuide = await this.generateEnhancedGuide(project, steps || [], components || []);

      return enhancedGuide;
    } catch (error) {
      console.error('Error generating interactive guide:', error);
      throw error;
    }
  }

  /**
   * Uses GEMINI AI to generate enhanced interactive guide content
   * @param {Object} project - Project data
   * @param {Array} steps - Project steps
   * @param {Array} components - Project components
   * @returns {Promise<Object>} Enhanced guide with AI-generated content
   */
  async generateEnhancedGuide(project, steps, components) {
    try {
      const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const prompt = `Generate a comprehensive interactive assembly guide for this project:

Project: ${project?.name}
Description: ${project?.description || 'Technical assembly project'}

Current Steps: ${JSON.stringify(steps?.map((s) => ({ title: s?.title, description: s?.description })))}
Current Components: ${JSON.stringify(components?.map((c) => ({ name: c?.component_name, description: c?.description })))}

Generate an enhanced interactive guide with:
1. Detailed step-by-step instructions with safety notes and tips
2. Enhanced component specifications and assembly notes
3. Professional technical descriptions
4. Safety warnings and best practices
5. Troubleshooting tips for each step

Return as JSON with this exact structure:
{
  "id": "guide_${project?.id}",
  "projectTitle": "${project?.name}",
  "projectId": "${project?.id}",
  "version": "1.0.0",
  "totalDuration": "estimated time",
  "difficulty": "difficulty level",
  "description": "enhanced description",
  "steps": [
    {
      "id": "step_001",
      "title": "step title",
      "description": "detailed description",
      "duration": "time estimate",
      "imageUrl": "https://images.unsplash.com/photo-1593563042166-3f6bfbcf6451",
      "imageAlt": "descriptive alt text for image",
      "videoUrl": "/assets/videos/step1.mp4",
      "thumbnailUrl": "https://images.unsplash.com/photo-1610079732357-0d20c1a98ceb",
      "keyPoints": ["key point 1", "key point 2"],
      "components": [
        {
          "id": "comp_001",
          "name": "component name",
          "description": "detailed description",
          "quantity": number,
          "partNumber": "part number",
          "material": "material type",
          "weight": "weight info",
          "imageUrl": "https://images.unsplash.com/photo-1517425808210-6b53d4b71c3f",
          "imageAlt": "component image description",
          "specifications": {
            "key1": "value1",
            "key2": "value2"
          },
          "assemblyNotes": ["note 1", "note 2"],
          "relatedSteps": [{"stepIndex": 0, "stepTitle": "step title"}]
        }
      ],
      "instructions": [
        {
          "text": "instruction text",
          "warning": "safety warning if applicable"
        }
      ],
      "notes": [
        {
          "title": "note title",
          "content": "note content",
          "timestamp": "${new Date()?.toISOString()}"
        }
      ]
    }
  ]
}

Make it professional, technically accurate, and comprehensive. Use real Unsplash image URLs for visual examples.`;

      const result = await model?.generateContent(prompt);
      const response = await result?.response;
      const text = response?.text();

      // Parse the JSON response
      const jsonMatch = text?.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse AI response');
      }

      const guideData = JSON.parse(jsonMatch?.[0]);

      // Validate and enhance the guide data
      return this.validateAndEnhanceGuide(guideData);
    } catch (error) {
      console.error('Error generating enhanced guide with GEMINI:', error);
      // Return a basic guide structure if AI fails
      return this.createFallbackGuide(project, steps, components);
    }
  }

  /**
   * Validates and enhances the AI-generated guide
   * @param {Object} guideData - Raw guide data from AI
   * @returns {Object} Validated and enhanced guide
   */
  validateAndEnhanceGuide(guideData) {
    // Ensure all required fields exist
    if (!guideData?.steps || !Array.isArray(guideData?.steps)) {
      throw new Error('Invalid guide structure');
    }

    // Add current timestamp
    guideData.lastUpdated = new Date()?.toISOString();

    // Ensure each step has required fields
    guideData.steps = guideData?.steps?.map((step, index) => ({
      ...step,
      id: step?.id || `step_${String(index + 1)?.padStart(3, '0')}`,
      keyPoints: step?.keyPoints || [],
      components: step?.components || [],
      instructions: step?.instructions || [],
      notes: step?.notes || []
    }));

    return guideData;
  }

  /**
   * Creates a fallback guide if AI generation fails
   * @param {Object} project - Project data
   * @param {Array} steps - Project steps
   * @param {Array} components - Project components
   * @returns {Object} Fallback guide structure
   */
  createFallbackGuide(project, steps, components) {
    return {
      id: `guide_${project?.id}`,
      projectTitle: project?.name,
      projectId: project?.id,
      version: "1.0.0",
      lastUpdated: new Date()?.toISOString(),
      totalDuration: "30 minutes",
      difficulty: "Intermediate",
      description: project?.description || "Interactive assembly guide",
      steps: steps?.map((step, index) => ({
        id: `step_${String(index + 1)?.padStart(3, '0')}`,
        title: step?.title,
        description: step?.description || "Assembly step description",
        duration: step?.duration || "5 minutes",
        imageUrl: "https://images.unsplash.com/photo-1681367050914-562071926af2",
        imageAlt: "Assembly step visualization",
        videoUrl: `/assets/videos/step${index + 1}.mp4`,
        thumbnailUrl: "https://images.unsplash.com/photo-1681367050914-562071926af2",
        keyPoints: [
        "Follow safety guidelines",
        "Check component alignment",
        "Verify secure connections"],

        components: components?.filter((c) => c?.step_order === step?.step_number)?.map((component) => ({
          id: component?.id,
          name: component?.component_name,
          description: component?.description || "Component description",
          quantity: 1,
          partNumber: `PART-${component?.id?.slice(0, 8)}`,
          material: "Industrial Grade",
          imageUrl: component?.image_url || "https://images.unsplash.com/photo-1517425808210-6b53d4b71c3f",
          imageAlt: component?.image_alt || "Component visualization",
          specifications: {
            type: "Standard",
            grade: "Commercial"
          },
          assemblyNotes: ["Handle with care", "Check for damage before use"],
          relatedSteps: [{ stepIndex: index, stepTitle: step?.title }]
        })),
        instructions: [
        {
          text: step?.description || "Follow the assembly instructions carefully",
          warning: "Ensure safety equipment is worn"
        }],

        notes: [
        {
          title: "Assembly Notes",
          content: "Follow manufacturer specifications and safety guidelines",
          timestamp: new Date()?.toISOString()
        }]

      }))
    };
  }

  /**
   * Generates step-by-step images using GEMINI AI
   * @param {string} stepDescription - Description of the step
   * @param {Array} components - Components for this step
   * @returns {Promise<string>} Generated image URL
   */
  async generateStepImage(stepDescription, components = []) {
    try {
      const model = genAI?.getGenerativeModel({
        model: 'gemini-2.5-flash-image-preview'
      });

      const componentList = components?.map((c) => c?.name)?.join(', ');
      const prompt = `Create a high-quality, technical illustration showing: ${stepDescription}. 
      Include these components: ${componentList}. 
      Make it a clear, professional assembly diagram with good lighting and detail.`;

      const contents = [{
        role: "user",
        parts: [{ text: prompt }]
      }];

      const generationConfig = {
        responseModalities: ["IMAGE"],
        temperature: 0.7,
        topP: 0.8,
        topK: 32
      };

      const result = await model?.generateContent({
        contents,
        generationConfig
      });

      const response = await result?.response;
      return await this.parseImageResponse(response);
    } catch (error) {
      console.error('Error generating step image:', error);
      // Return default Unsplash image as fallback
      return "https://images.unsplash.com/photo-1593563042166-3f6bfbcf6451";
    }
  }

  /**
   * Parses image response from GEMINI
   * @param {Object} response - API response
   * @returns {Promise<string>} Image data URL
   */
  async parseImageResponse(response) {
    if (response?.candidates?.length > 0) {
      const candidate = response?.candidates?.[0];

      if (candidate?.content?.parts) {
        const parts = candidate?.content?.parts;

        for (const part of parts) {
          if (part?.inlineData?.mimeType?.startsWith('image/') && part?.inlineData?.data) {
            return `data:${part?.inlineData?.mimeType};base64,${part?.inlineData?.data}`;
          }
        }
      }
    }

    throw new Error('No image generated');
  }

  /**
   * Generates AI analysis of the guide for improvements
   * @param {Object} guideData - Guide data to analyze
   * @returns {Promise<Object>} AI analysis results
   */
  async generateGuideAnalysis(guideData) {
    try {
      const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });

      const prompt = `Analyze this interactive assembly guide and provide insights:

${JSON.stringify(guideData, null, 2)}

Provide analysis in this JSON format:
{
  "overallAssessment": "overall quality assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "safetyRecommendations": ["safety tip 1", "safety tip 2"],
  "efficiencyTips": ["tip 1", "tip 2"],
  "completionScore": number_between_1_and_100,
  "recommendations": [
    {
      "category": "Safety|Efficiency|Clarity|Tools",
      "priority": "High|Medium|Low",
      "suggestion": "specific suggestion"
    }
  ]
}`;

      const result = await model?.generateContent(prompt);
      const response = await result?.response;
      const text = response?.text();

      const jsonMatch = text?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch?.[0]);
      }

      throw new Error('Failed to parse analysis');
    } catch (error) {
      console.error('Error generating guide analysis:', error);
      return {
        overallAssessment: "Guide analysis unavailable",
        strengths: ["Structured approach", "Clear steps"],
        improvements: ["Add more details", "Include safety notes"],
        safetyRecommendations: ["Wear safety equipment", "Follow guidelines"],
        efficiencyTips: ["Prepare all tools", "Read all steps first"],
        completionScore: 75,
        recommendations: []
      };
    }
  }

  /**
   * Searches through guide content
   * @param {Object} guideData - Guide data to search
   * @param {string} query - Search query
   * @returns {Array} Search results
   */
  searchGuideContent(guideData, query) {
    const results = [];
    const searchTerm = query?.toLowerCase();

    if (!guideData?.steps) return results;

    guideData?.steps?.forEach((step, stepIndex) => {
      // Search step title and description
      if (step?.title?.toLowerCase()?.includes(searchTerm) ||
      step?.description?.toLowerCase()?.includes(searchTerm)) {
        results?.push({
          type: 'step',
          stepIndex,
          title: step?.title,
          description: step?.description,
          relevance: 'high'
        });
      }

      // Search components
      step?.components?.forEach((component, compIndex) => {
        if (component?.name?.toLowerCase()?.includes(searchTerm) ||
        component?.description?.toLowerCase()?.includes(searchTerm)) {
          results?.push({
            type: 'component',
            stepIndex,
            componentIndex: compIndex,
            title: component?.name,
            description: component?.description,
            relevance: 'medium'
          });
        }
      });

      // Search instructions
      step?.instructions?.forEach((instruction, instIndex) => {
        if (instruction?.text?.toLowerCase()?.includes(searchTerm)) {
          results?.push({
            type: 'instruction',
            stepIndex,
            instructionIndex: instIndex,
            title: `Step ${stepIndex + 1} Instruction`,
            description: instruction?.text,
            relevance: 'medium'
          });
        }
      });
    });

    return results;
  }
}

export const interactiveGuideService = new InteractiveGuideService();