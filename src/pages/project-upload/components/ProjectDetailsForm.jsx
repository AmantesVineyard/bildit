import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const ProjectDetailsForm = ({ 
  onProjectDetailsChange, 
  projectDetails = {},
  className = '' 
}) => {
  const [formData, setFormData] = useState({
    name: projectDetails?.name || '',
    description: projectDetails?.description || '',
    category: projectDetails?.category || 'general',
    priority: projectDetails?.priority || 'medium'
  });

  const [errors, setErrors] = useState({});

  const maxNameLength = 100;
  const maxDescriptionLength = 500;

  const categories = [
    { value: 'general', label: 'General Construction' },
    { value: 'mechanical', label: 'Mechanical Assembly' },
    { value: 'electrical', label: 'Electrical Installation' },
    { value: 'plumbing', label: 'Plumbing & HVAC' },
    { value: 'furniture', label: 'Furniture Assembly' },
    { value: 'equipment', label: 'Equipment Setup' }
  ];

  const priorities = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' },
    { value: 'urgent', label: 'Urgent' }
  ];

  const handleInputChange = (field, value) => {
    const updatedData = { ...formData, [field]: value };
    setFormData(updatedData);
    
    // Clear error when user starts typing
    if (errors?.[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Notify parent component
    onProjectDetailsChange(updatedData);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData?.name?.trim()) {
      newErrors.name = 'Project name is required';
    } else if (formData?.name?.length > maxNameLength) {
      newErrors.name = `Project name must be ${maxNameLength} characters or less`;
    }

    if (formData?.description?.length > maxDescriptionLength) {
      newErrors.description = `Description must be ${maxDescriptionLength} characters or less`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const generateProjectName = () => {
    const timestamp = new Date()?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const randomId = Math.random()?.toString(36)?.substring(2, 6)?.toUpperCase();
    const generatedName = `Bildit AI Project ${timestamp} ${randomId}`;
    
    handleInputChange('name', generatedName);
  };

  return (
    <div className={`industrial-card ${className}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Project Details</h3>
          <Button
            variant="ghost"
            size="sm"
            iconName="Wand2"
            onClick={generateProjectName}
            className="text-accent hover:text-accent"
          >
            Auto-generate
          </Button>
        </div>

        <div className="space-y-4">
          {/* Project Name */}
          <div>
            <Input
              label="Project Name"
              type="text"
              placeholder="Enter a descriptive project name"
              value={formData?.name}
              onChange={(e) => handleInputChange('name', e?.target?.value)}
              error={errors?.name}
              required
              maxLength={maxNameLength}
              description={`${formData?.name?.length}/${maxNameLength} characters`}
            />
          </div>

          {/* Project Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description <span className="text-muted-foreground">(Optional)</span>
            </label>
            <textarea
              placeholder="Describe the construction project, components, or assembly process..."
              value={formData?.description}
              onChange={(e) => handleInputChange('description', e?.target?.value)}
              maxLength={maxDescriptionLength}
              rows={4}
              className={`w-full px-3 py-2 border rounded-md text-sm transition-colors duration-150 resize-none ${
                errors?.description 
                  ? 'border-error focus:border-error focus:ring-error/20' :'border-border focus:border-primary focus:ring-primary/20'
              } focus:outline-none focus:ring-2`}
            />
            <div className="flex justify-between items-center mt-1">
              {errors?.description && (
                <p className="text-xs text-error">{errors?.description}</p>
              )}
              <p className="text-xs text-muted-foreground ml-auto">
                {formData?.description?.length}/{maxDescriptionLength} characters
              </p>
            </div>
          </div>

          {/* Category and Priority Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Category
              </label>
              <select
                value={formData?.category}
                onChange={(e) => handleInputChange('category', e?.target?.value)}
                className="w-full px-3 py-2 border border-border rounded-md text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150"
              >
                {categories?.map((category) => (
                  <option key={category?.value} value={category?.value}>
                    {category?.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Priority
              </label>
              <select
                value={formData?.priority}
                onChange={(e) => handleInputChange('priority', e?.target?.value)}
                className="w-full px-3 py-2 border border-border rounded-md text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150"
              >
                {priorities?.map((priority) => (
                  <option key={priority?.value} value={priority?.value}>
                    {priority?.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Project Guidelines */}
          <div className="p-3 bg-accent/10 border border-accent/20 rounded-md">
            <div className="flex items-start space-x-2">
              <Icon name="Lightbulb" size={16} className="text-accent mt-0.5" />
              <div className="text-xs text-accent">
                <p className="font-medium mb-1">Project Tips:</p>
                <ul className="space-y-1">
                  <li>• Use descriptive names that identify the assembly type</li>
                  <li>• Include key components or final product in the description</li>
                  <li>• Higher priority projects are processed first in the queue</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsForm;