import React from 'react';
import { BrowserRouter, Routes as RouterRoutes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import AuthenticationWrapper from './components/ui/AuthenticationWrapper';

// Pages
import ProjectUpload from './pages/project-upload';
import ProjectDashboard from './pages/project-dashboard';
import ProcessingStatus from './pages/processing-status';
import ProjectView from './pages/project-view';
import InteractiveGuideViewer from './pages/interactive-guide-viewer';
import SignIn from './pages/signin';
import SignUp from './pages/signup';
import NotFound from './pages/NotFound';
import SimplifiedUpload from './pages/simplified-upload';
import ContentGenerationStatus from './pages/content-generation-status';
import GeneratedContentLibrary from './pages/generated-content-library';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <RouterRoutes>
          {/* Public Authentication Routes */}
          <Route 
            path="/signin" 
            element={
              <AuthenticationWrapper requireAuth={false}>
                <SignIn />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <AuthenticationWrapper requireAuth={false}>
                <SignUp />
              </AuthenticationWrapper>
            } 
          />
          
          {/* Protected Application Routes */}
          <Route 
            path="/" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProjectDashboard />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/project-dashboard" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProjectDashboard />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/project-upload" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProjectUpload />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/simplified-upload" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <SimplifiedUpload />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/processing-status" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProcessingStatus />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/content-generation-status" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ContentGenerationStatus />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/generated-content-library" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <GeneratedContentLibrary />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/project-view/:projectId" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProjectView />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/project-view" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <ProjectView />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/interactive-guide-viewer/:projectId" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <InteractiveGuideViewer />
              </AuthenticationWrapper>
            } 
          />
          <Route 
            path="/interactive-guide-viewer" 
            element={
              <AuthenticationWrapper requireAuth={true}>
                <InteractiveGuideViewer />
              </AuthenticationWrapper>
            } 
          />
          
          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;