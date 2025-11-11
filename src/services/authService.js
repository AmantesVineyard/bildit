import { supabase } from '../lib/supabase';

/**
 * Authentication service for Bildit AI with Google OAuth support
 */
export const authService = {
  /**
   * Sign in with email and password
   */
  async signIn(email, password) {
    const { data, error } = await supabase?.auth?.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  },

  /**
   * Sign in with Google OAuth - Fixed infinite loop by redirecting to dashboard
   */
  async signInWithGoogle() {
    const { data, error } = await supabase?.auth?.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location?.origin}/project-dashboard`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        }
      }
    });

    if (error) throw error;
    return data;
  },

  /**
   * Sign up with email, password and profile data
   */
  async signUp(email, password, fullName) {
    const { data, error } = await supabase?.auth?.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: 'user'
        }
      }
    });

    if (error) throw error;
    return data;
  },

  /**
   * Sign up with Google OAuth - Fixed infinite loop by redirecting to dashboard
   */
  async signUpWithGoogle() {
    const { data, error } = await supabase?.auth?.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location?.origin}/project-dashboard`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        }
      }
    });

    if (error) throw error;
    return data;
  },

  /**
   * Sign out current user
   */
  async signOut() {
    const { error } = await supabase?.auth?.signOut();
    if (error) throw error;
  },

  /**
   * Get current user session
   */
  async getSession() {
    const { data, error } = await supabase?.auth?.getSession();
    if (error) throw error;
    return data?.session;
  },

  /**
   * Get current user
   */
  async getUser() {
    const { data, error } = await supabase?.auth?.getUser();
    if (error) throw error;
    return data?.user;
  },

  /**
   * Get user profile from public.user_profiles with proper error handling
   */
  async getProfile() {
    const { data: { user } } = await supabase?.auth?.getUser();
    if (!user) return null;

    const { data, error } = await supabase?.from('user_profiles')?.select('*')?.eq('id', user?.id)?.single();

    if (error) {
      // If profile doesn't exist, return null instead of throwing
      if (error?.code === 'PGRST116') {
        console.log('Profile not found for user:', user?.id);
        return null;
      }
      throw error;
    }

    return {
      id: data?.id,
      email: data?.email,
      fullName: data?.full_name,
      avatarUrl: data?.avatar_url,
      role: data?.role,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  },

  /**
   * Update user profile
   */
  async updateProfile(updates) {
    const { data: { user } } = await supabase?.auth?.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase?.from('user_profiles')?.update({
        full_name: updates?.fullName,
        avatar_url: updates?.avatarUrl
      })?.eq('id', user?.id)?.select()?.single();

    if (error) throw error;
    
    return {
      id: data?.id,
      email: data?.email,
      fullName: data?.full_name,
      avatarUrl: data?.avatar_url,
      role: data?.role,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  }
};

export default authService;