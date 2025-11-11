import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const EmptyState = ({ hasFilters, onClearFilters }) => {
  if (hasFilters) {
    return (
      <div className="industrial-card p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="Search" size={24} className="text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No projects found
          </h3>
          <p className="text-muted-foreground mb-6">
            No projects match your current filters. Try adjusting your search criteria or clear all filters.
          </p>
          <Button
            variant="outline"
            iconName="X"
            iconPosition="left"
            onClick={onClearFilters}
          >
            Clear Filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="industrial-card p-12 text-center">
      <div className="max-w-md mx-auto">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icon name="FolderPlus" size={32} className="text-primary" />
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-3">
          Welcome to Bildit AI
        </h3>
        <p className="text-muted-foreground mb-8">
          Transform your construction schematics into animated build videos and interactive guides. Upload your first markdown schematic to get started.
        </p>
        <div className="space-y-4">
          <Link to="/project-upload">
            <Button
              variant="default"
              size="lg"
              iconName="Plus"
              iconPosition="left"
              fullWidth
            >
              Create Your First Project
            </Button>
          </Link>
          <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Icon name="FileText" size={16} />
              <span>Markdown Support</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Video" size={16} />
              <span>3D Animation</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Zap" size={16} />
              <span>AI-Powered</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;