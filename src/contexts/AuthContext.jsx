import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [initialized, setInitialized] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [sessionRestored, setSessionRestored] = useState(false);

  useEffect(() => {
    let mounted = true;
    let initializationTimer = null;

    const getInitialSession = async () => {
      try {
        console.log('Initializing auth session...');
        setLoading(true);
        
        // Check if this is an OAuth callback by looking for hash or query params
        const isOAuthCallback = window.location?.hash?.includes('access_token') || 
                               window.location?.search?.includes('code') ||
                               window.location?.pathname === '/project-dashboard';
        
        // Extend timeout for OAuth callbacks to handle slow responses
        const timeoutDuration = isOAuthCallback ? 15000 : 5000;
        
        const sessionPromise = supabase?.auth?.getSession();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Session timeout')), timeoutDuration)
        );
        
        const { data: { session }, error } = await Promise.race([sessionPromise, timeoutPromise]);
        
        if (error) {
          console.error('Error getting session:', error);
          if (mounted) {
            setUser(null);
            setUserProfile(null);
            setSessionRestored(true);
            setLoading(false);
            setInitialized(true);
          }
          return;
        }

        console.log('Initial session retrieved:', session?.user?.email || 'No session');

        if (mounted) {
          setUser(session?.user || null);
          
          if (session?.user) {
            await fetchUserProfile(session?.user?.id);
          } else {
            setUserProfile(null);
          }
          
          setSessionRestored(true);
          setLoading(false);
          setInitialized(true);
        }
      } catch (error) {
        console.error('Session initialization error:', error);
        if (mounted) {
          setUser(null);
          setUserProfile(null);
          setSessionRestored(true);
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    // Initialize session immediately for page refreshes
    getInitialSession();

    // Set a fallback timer to ensure initialization completes
    initializationTimer = setTimeout(() => {
      if (mounted && !initialized) {
        console.log('Fallback initialization triggered');
        setSessionRestored(true);
        setLoading(false);
        setInitialized(true);
      }
    }, 8000);

    // Listen for auth state changes with improved handling
    const { data: { subscription } } = supabase?.auth?.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email || 'No user');
      
      if (mounted) {
        // Handle sign in events
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('User signed in successfully:', session?.user?.email);
          setUser(session?.user);
          await fetchUserProfile(session?.user?.id);
          
          // Clear loading states
          setLoading(false);
          setInitialized(true);
          setSessionRestored(true);
          
          return;
        } 
        
        // Handle sign out events
        if (event === 'SIGNED_OUT' || !session?.user) {
          console.log('User signed out or no session');
          setUser(null);
          setUserProfile(null);
          setSessionRestored(true);
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          console.log('Token refreshed for user:', session?.user?.email);
          setUser(session?.user);
          
          // Only fetch profile if we don't have one
          if (!userProfile && session?.user) {
            await fetchUserProfile(session?.user?.id);
          }
        } else if (event === 'INITIAL_SESSION') {
          // Handle initial session event
          setUser(session?.user || null);
          if (session?.user && !userProfile) {
            await fetchUserProfile(session?.user?.id);
          } else if (!session?.user) {
            setUserProfile(null);
          }
        }
        
        // Ensure states are properly set for all auth events
        setLoading(false);
        setInitialized(true);
        setSessionRestored(true);
      }
    });

    return () => {
      mounted = false;
      if (initializationTimer) {
        clearTimeout(initializationTimer);
      }
      subscription?.unsubscribe();
    };
  }, []); // Empty dependency array to run only once

  const fetchUserProfile = async (userId) => {
    try {
      const { data: profile, error } = await supabase
        ?.from('user_profiles')
        ?.select('*')
        ?.eq('id', userId)
        ?.single();
      
      if (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile(null);
        return;
      }
      
      setUserProfile(profile);
    } catch (error) {
      console.error('Profile fetch error:', error);
      setUserProfile(null);
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase?.auth?.signInWithPassword({
        email: email?.trim(),
        password: password
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }

      console.log('Sign in successful:', data?.user?.email);
      return { user: data?.user, session: data?.session };
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email, password, fullName) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase?.auth?.signUp({
        email: email?.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName?.trim()
          }
        }
      });

      if (error) {
        console.error('Sign up error:', error);
        throw error;
      }

      // If user is created immediately (email confirmation disabled), create profile
      if (data?.user && !data?.user?.email_confirmed_at) {
        // Email confirmation required - user will need to confirm email
        return { 
          user: data?.user, 
          session: data?.session,
          needsEmailConfirmation: true 
        };
      }

      return { user: data?.user, session: data?.session };
    } catch (error) {
      console.error('Sign up failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase?.auth?.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }
      
      // Clear local state immediately
      setUser(null);
      setUserProfile(null);
      setSessionRestored(false);
      
      return { success: true };
    } catch (error) {
      console.error('Sign out failed:', error);
      throw error;
    }
  };

  const updateProfile = async (updates) => {
    if (!user) throw new Error('No user logged in');
    
    try {
      const { data, error } = await supabase
        ?.from('user_profiles')
        ?.update(updates)
        ?.eq('id', user?.id)
        ?.select()
        ?.single();
      
      if (error) {
        console.error('Profile update error:', error);
        throw error;
      }
      
      setUserProfile(data);
      return data;
    } catch (error) {  
      console.error('Update profile failed:', error);
      throw error;
    }
  };

  const resetPassword = async (email) => {
    try {
      const { error } = await supabase?.auth?.resetPasswordForEmail(email?.trim(), {
        redirectTo: `${window?.location?.origin}/reset-password`
      });
      
      if (error) {
        console.error('Password reset error:', error);
        throw error;
      }
      
      return { success: true };
    } catch (error) {
      console.error('Password reset failed:', error);
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    initialized,
    sessionRestored,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;