import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import { authService } from '../../services/authService';

const SignIn = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, user, loading: authLoading, initialized } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect authenticated users immediately with OAuth callback detection
  useEffect(() => {
    if (initialized && user) {
      console.log('User authenticated, redirecting to dashboard');
      
      // Clear any OAuth-related URL parameters before redirect
      const currentUrl = new URL(window.location);
      if (currentUrl?.hash?.includes('access_token') || currentUrl?.search?.includes('error')) {
        const cleanPath = currentUrl?.pathname;
        window.history?.replaceState({}, '', cleanPath);
      }
      
      // Use replace to prevent back button issues
      navigate('/project-dashboard', { replace: true });
    }
  }, [user, initialized, navigate]);

  // Handle OAuth callback parameters and errors with improved detection
  useEffect(() => {
    if (!initialized) return;

    // Check for OAuth callback parameters in both hash and search params
    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace('#', ''));
    
    // Check for OAuth errors in URL
    const authError = urlParams?.get('error') || hashParams?.get('error');
    const errorDescription = urlParams?.get('error_description') || hashParams?.get('error_description');
    
    // Check for successful OAuth callback
    const hasAccessToken = hashParams?.get('access_token');
    const hasAuthCode = urlParams?.get('code');
    
    if (authError) {
      console.error('OAuth error detected:', authError, errorDescription);
      setError(errorDescription || 'Authentication failed. Please try again.');
      
      // Clear OAuth parameters from URL
      const newUrl = window.location?.pathname;
      window.history?.replaceState({}, '', newUrl);
    } else if (hasAccessToken || hasAuthCode) {
      console.log('OAuth callback success detected, waiting for auth context to update...');
      
      // Show loading state during OAuth processing
      if (!user) {
        setGoogleLoading(true);
      }
    }
  }, [searchParams, initialized, user]);

  // Clear Google loading state when user is set or on error
  useEffect(() => {
    if (user || error) {
      setGoogleLoading(false);
    }
  }, [user, error]);

  // Show loading while auth context initializes
  if (!initialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <span className="text-muted-foreground">Initializing...</span>
        </div>
      </div>
    );
  }

  // Show loading during authentication process
  if (loading || googleLoading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <span className="text-muted-foreground">
            {googleLoading ? 'Signing in with Google...' : 'Signing in...'}
          </span>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e?.target?.name]: e?.target?.value
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!formData?.email?.trim() || !formData?.password?.trim()) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await signIn(formData?.email?.trim(), formData?.password);
      console.log('Sign in successful, user will be set in context');
      // Don't navigate here - let useEffect handle it after user state updates
    } catch (err) {
      console.error('Sign in error:', err);
      setError(err?.message || 'Failed to sign in');
      setLoading(false); // Only set loading false on error
    }
  };

  const handleGoogleSignIn = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    setGoogleLoading(true);
    setError('');

    try {
      console.log('Initiating Google OAuth sign-in (will redirect to dashboard)...');
      await authService?.signInWithGoogle();
      // OAuth will redirect directly to dashboard, no need for manual navigation
      console.log('Google OAuth initiated successfully - redirecting to dashboard');
    } catch (err) {
      console.error('Google sign in error:', err);
      setError(err?.message || 'Failed to sign in with Google');
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-full max-w-md mx-auto p-6">
          <div className="text-center mb-8">
            <div className="p-3 bg-primary/10 rounded-lg inline-block mb-4">
              <Icon name="LogIn" size={32} className="text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Welcome Back
            </h1>
            <p className="text-muted-foreground">
              Sign in to your Bildit AI account
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <Icon name="AlertCircle" size={16} className="text-error" />
                <span className="text-sm text-error">{error}</span>
              </div>
            </div>
          )}

          {/* Google Sign In Button */}
          <div className="mb-6">
            <Button
              type="button"
              onClick={handleGoogleSignIn}
              variant="outline"
              size="lg"
              className="w-full"
              disabled={loading || googleLoading}
            >
              {googleLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-foreground mr-2" />
                  Signing in with Google...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData?.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              disabled={loading || googleLoading}
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData?.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              disabled={loading || googleLoading}
            />

            <Button
              type="submit"
              variant="default"
              size="lg"
              className="w-full"
              disabled={loading || googleLoading}
              onClick={handleSubmit}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-medium text-primary hover:text-primary/80 transition-colors"
              >
                Sign up here
              </Link>
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-accent/10 border border-accent/20 rounded-lg">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
              <Icon name="Key" size={16} className="mr-2 text-accent" />
              Demo Credentials
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Admin:</span>
                <code className="bg-background px-2 py-1 rounded text-xs">admin@bildit.ai / admin123</code>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Demo User:</span>
                <code className="bg-background px-2 py-1 rounded text-xs">demo@bildit.ai / demo123</code>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Click on any credential above to copy, or use the Google sign-in button for OAuth authentication.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;