import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/ui/Header';
import ProjectCard from './components/ProjectCard';
import DashboardMetrics from './components/DashboardMetrics';
import ProjectFilters from './components/ProjectFilters';
import EmptyState from './components/EmptyState';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';

import Button from '../../components/ui/Button';
import { projectService } from '../../services/projectService';
import { useAuth } from '../../contexts/AuthContext';

const ProjectDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalProjects: 0,
    completed: 0,
    processing: 0,
    failed: 0,
    completionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    sortBy: 'newest'
  });
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    project: null
  });

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }
    
    loadProjects();
    loadDashboardStats();
  }, [user, navigate]);

  useEffect(() => {
    applyFilters();
  }, [projects, filters]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load real projects from Supabase
      const projectsData = await projectService?.getAll();
      setProjects(projectsData);
      
    } catch (err) {
      console.error('Failed to load projects:', err);
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const stats = await projectService?.getDashboardStats();
      setDashboardStats(stats);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    }
  };

  const applyFilters = () => {
    let filtered = [...projects];

    // Filter by status
    if (filters?.status !== 'all') {
      filtered = filtered?.filter(project => project?.status === filters?.status);
    }

    // Filter by category
    if (filters?.category !== 'all') {
      filtered = filtered?.filter(project => project?.category === filters?.category);
    }

    // Sort projects
    filtered?.sort((a, b) => {
      switch (filters?.sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'name':
          return a?.name?.localeCompare(b?.name);
        case 'status':
          return a?.status?.localeCompare(b?.status);
        default:
          return 0;
      }
    });

    setFilteredProjects(filtered);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleDeleteProject = (project) => {
    setDeleteModal({
      isOpen: true,
      project: project
    });
  };

  const confirmDeleteProject = async () => {
    if (!deleteModal?.project) return;

    try {
      await projectService?.delete(deleteModal?.project?.id);
      
      // Remove project from local state
      setProjects(prev => prev?.filter(p => p?.id !== deleteModal?.project?.id));
      
      // Update stats
      await loadDashboardStats();
      
      // Close modal
      setDeleteModal({ isOpen: false, project: null });
      
    } catch (err) {
      console.error('Failed to delete project:', err);
      setError('Failed to delete project. Please try again.');
    }
  };

  const handleViewProject = (projectOrId) => {
    // Handle both project objects and project IDs
    let projectId;
    let projectData;
    
    if (typeof projectOrId === 'string') {
      // If it's already a string ID
      projectId = projectOrId;
      // Find the project data from our local state
      projectData = projects?.find(p => p?.id === projectId);
    } else if (projectOrId?.id) {
      // If it's a project object
      projectId = projectOrId?.id;
      projectData = projectOrId;
    } else {
      console.error('Invalid project data for navigation:', projectOrId);
      return;
    }
    
    // Validate project ID
    if (!projectId || typeof projectId !== 'string' || projectId === 'undefined') {
      console.error('Cannot navigate: Invalid project ID:', projectId);
      return;
    }
    
    // Navigate with project data in state to avoid loading issues
    navigate(`/project-view/${projectId}`, {
      state: { project: projectData }
    });
  };

  const handleDuplicateProject = (project) => {
    // Navigate to upload page with project data pre-filled
    navigate('/project-upload', { 
      state: { 
        duplicateFrom: {
          name: `${project?.name} (Copy)`,
          description: project?.description,
          category: project?.category,
          priority: project?.priority
        }
      }
    });
  };

  const handleRetryProject = async (project) => {
    try {
      // Retry logic for failed projects
      await projectService?.retry(project?.id);
      // Reload projects to reflect updated status
      await loadProjects();
      await loadDashboardStats();
    } catch (err) {
      console.error('Failed to retry project:', err);
      setError('Failed to retry project. Please try again.');
    }
  };

  const hasActiveFilters = filters?.status !== 'all' || filters?.category !== 'all' || filters?.sortBy !== 'newest';

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your projects...</p>
              </div>
            </div>
          </div>
        </main>
      </div>);

  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Project Dashboard
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage your construction schematic conversion projects
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Link to="/project-upload">
                <Button
                  variant="default"
                  size="lg"
                  iconName="Plus"
                  iconPosition="left"
                  onClick={() => {}}
                >
                  New Project
                </Button>
              </Link>
            </div>
          </div>

          {/* Dashboard Metrics */}
          <DashboardMetrics
            metrics={dashboardStats}
            rateLimitStatus={null} />


          {/* Project Filters */}
          <ProjectFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={() => setFilters({
              status: 'all',
              category: 'all',
              sortBy: 'newest'
            })}
            projectCount={filteredProjects?.length} />


          {/* Projects Grid */}
          {filteredProjects?.length === 0 ? (
            <EmptyState
              hasFilters={hasActiveFilters}
              onClearFilters={() => setFilters({
                status: 'all',
                category: 'all',
                sortBy: 'newest'
              })} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects?.map((project) => (
                <ProjectCard
                  key={project?.id}
                  project={project}
                  onDelete={handleDeleteProject}
                  onRetry={handleRetryProject}
                  onView={handleViewProject}
                  onDuplicate={handleDuplicateProject}
                  onEdit={() => {}}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal?.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, project: null })}
        onConfirm={confirmDeleteProject}
        projectName={deleteModal?.project?.name || ''}
        isDeleting={false} />

    </div>);

};

export default ProjectDashboard;