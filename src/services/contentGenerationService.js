import genAI from '../utils/geminiClient';
import { supabase } from '../lib/supabase';

/**
 * Content Generation Service for GEMINI-powered content creation
 */
class ContentGenerationService {
  
  /**
   * Generates interactive guides using GEMINI AI
   * @param {string} projectId - Project ID
   * @param {string} content - Input content for guide generation
   * @returns {Promise<Object>} Generated guide data
   */
  async generateInteractiveGuide(projectId, content) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });
      
      const prompt = `Create an interactive step-by-step guide based on this content: ${content}. 
      Format the response as a detailed guide with clear instructions, safety notes, and tips. 
      Include estimated duration for each step and break it down into manageable phases.`;

      const result = await model?.generateContent(prompt);
      const response = await result?.response;
      const generatedText = response?.text();

      // Store AI analysis in database
      const { data: aiAnalysis } = await supabase?.from('ai_analysis')?.insert({
          project_id: projectId,
          analysis_type: 'interactive_guide',
          ai_model: 'gemini-2.5-pro',
          input_content: content,
          output_content: { guide: generatedText }
        })?.select()?.single();

      return aiAnalysis;
    } catch (error) {
      console.error('Error generating interactive guide:', error);
      throw error;
    }
  }

  /**
   * Generates video tutorial scripts using GEMINI AI
   * @param {string} projectId - Project ID
   * @param {string} content - Input content for video generation
   * @returns {Promise<Object>} Generated video script data
   */
  async generateVideoTutorial(projectId, content) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });
      
      const prompt = `Create a video tutorial script based on this content: ${content}. 
      Include scene descriptions, voiceover text, visual cues, and timing information. 
      Structure it as a professional tutorial that can be easily followed.`;

      const result = await model?.generateContent(prompt);
      const response = await result?.response;
      const generatedText = response?.text();

      // Store AI analysis in database
      const { data: aiAnalysis } = await supabase?.from('ai_analysis')?.insert({
          project_id: projectId,
          analysis_type: 'video_tutorial',
          ai_model: 'gemini-2.5-pro',
          input_content: content,
          output_content: { script: generatedText }
        })?.select()?.single();

      return aiAnalysis;
    } catch (error) {
      console.error('Error generating video tutorial:', error);
      throw error;
    }
  }

  /**
   * Generates digital manual using GEMINI AI
   * @param {string} projectId - Project ID
   * @param {string} content - Input content for manual generation
   * @returns {Promise<Object>} Generated manual data
   */
  async generateDigitalManual(projectId, content) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const model = genAI?.getGenerativeModel({ model: 'gemini-2.5-pro' });
      
      const prompt = `Create a comprehensive digital manual based on this content: ${content}. 
      Include detailed chapters, troubleshooting sections, reference materials, and appendices. 
      Format it as a professional technical manual with clear organization.`;

      const result = await model?.generateContent(prompt);
      const response = await result?.response;
      const generatedText = response?.text();

      // Store AI analysis in database
      const { data: aiAnalysis } = await supabase?.from('ai_analysis')?.insert({
          project_id: projectId,
          analysis_type: 'digital_manual',
          ai_model: 'gemini-2.5-pro',
          input_content: content,
          output_content: { manual: generatedText }
        })?.select()?.single();

      return aiAnalysis;
    } catch (error) {
      console.error('Error generating digital manual:', error);
      throw error;
    }
  }

  /**
   * Updates processing progress in database
   * @param {string} projectId - Project ID
   * @param {string} stageName - Current processing stage
   * @param {string} stageType - Type of processing stage
   * @param {number} progressPercentage - Current progress percentage
   * @param {Object} stageData - Additional stage data
   */
  async updateProcessingProgress(projectId, stageName, stageType, progressPercentage, stageData = {}) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      await supabase?.from('processing_progress_tracking')?.upsert({
          project_id: projectId,
          stage_name: stageName,
          stage_type: stageType,
          progress_percentage: progressPercentage,
          stage_data: stageData,
          status: progressPercentage >= 100 ? 'completed' : 'processing'
        });
    } catch (error) {
      console.error('Error updating processing progress:', error);
      throw error;
    }
  }

  /**
   * Gets processing progress for a project
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} Processing progress data
   */
  async getProcessingProgress(projectId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('processing_progress_tracking')?.select('*')?.eq('project_id', projectId)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting processing progress:', error);
      throw error;
    }
  }

  /**
   * Gets generated content for a project
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} Generated content data
   */
  async getGeneratedContent(projectId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('ai_analysis')?.select('*')?.eq('project_id', projectId)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting generated content:', error);
      throw error;
    }
  }

  /**
   * Gets all projects for the current user
   * @returns {Promise<Array>} Projects data
   */
  async getUserProjects() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('projects')?.select('*')?.eq('user_id', user?.id)?.order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting user projects:', error);
      throw error;
    }
  }

  /**
   * Gets all generated content library for the current user
   * @returns {Promise<Object>} Content library organized by type
   */
  async getContentLibrary() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get all projects for the user first
      const { data: projects, error: projectsError } = await supabase?.from('projects')?.select('id, name, description, created_at')?.eq('user_id', user?.id);

      if (projectsError) throw projectsError;

      if (!projects || projects?.length === 0) {
        return {
          interactiveGuides: [],
          videoTutorials: [],
          digitalManuals: []
        };
      }

      const projectIds = projects?.map(p => p?.id);

      // Get all AI analysis for user's projects
      const { data: content, error: contentError } = await supabase?.from('ai_analysis')?.select('*, projects!inner(name, description)')?.in('project_id', projectIds)?.order('created_at', { ascending: false });

      if (contentError) throw contentError;

      // Organize content by type
      const interactiveGuides = content?.filter(c => c?.analysis_type === 'interactive_guide') || [];
      const videoTutorials = content?.filter(c => c?.analysis_type === 'video_tutorial') || [];
      const digitalManuals = content?.filter(c => c?.analysis_type === 'digital_manual') || [];

      return {
        interactiveGuides,
        videoTutorials,
        digitalManuals
      };
    } catch (error) {
      console.error('Error getting content library:', error);
      throw error;
    }
  }
}

export const contentGenerationService = new ContentGenerationService();