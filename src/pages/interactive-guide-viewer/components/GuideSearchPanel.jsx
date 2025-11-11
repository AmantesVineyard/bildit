import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const GuideSearchPanel = ({ 
  steps = [], 
  onSearchResult, 
  onStepNavigate,
  isOpen = false,
  onToggle,
  className = '' 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchType, setSearchType] = useState('all'); // 'all', 'steps', 'components'

  useEffect(() => {
    if (!searchQuery?.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery?.toLowerCase();
    const results = [];

    steps?.forEach((step, stepIndex) => {
      // Search in step titles and descriptions
      if (searchType === 'all' || searchType === 'steps') {
        if (step?.title?.toLowerCase()?.includes(query) || 
            step?.description?.toLowerCase()?.includes(query)) {
          results?.push({
            type: 'step',
            stepIndex,
            title: step?.title,
            description: step?.description,
            match: 'title/description'
          });
        }

        // Search in instructions
        if (step?.instructions) {
          step?.instructions?.forEach((instruction, instrIndex) => {
            if (instruction?.text?.toLowerCase()?.includes(query)) {
              results?.push({
                type: 'instruction',
                stepIndex,
                title: `${step?.title} - Instruction ${instrIndex + 1}`,
                description: instruction?.text,
                match: 'instruction'
              });
            }
          });
        }
      }

      // Search in components
      if ((searchType === 'all' || searchType === 'components') && step?.components) {
        step?.components?.forEach((component) => {
          if (component?.name?.toLowerCase()?.includes(query) ||
              component?.description?.toLowerCase()?.includes(query) ||
              (component?.partNumber && component?.partNumber?.toLowerCase()?.includes(query))) {
            results?.push({
              type: 'component',
              stepIndex,
              title: component?.name,
              description: component?.description,
              partNumber: component?.partNumber,
              match: 'component'
            });
          }
        });
      }
    });

    setSearchResults(results?.slice(0, 20)); // Limit results
    if (onSearchResult) {
      onSearchResult(results);
    }
  }, [searchQuery, searchType, steps, onSearchResult]);

  const handleResultClick = (result) => {
    if (onStepNavigate) {
      onStepNavigate(result?.stepIndex);
    }
    setSearchQuery('');
    setSearchResults([]);
    if (onToggle) {
      onToggle(false);
    }
  };

  const getResultIcon = (type) => {
    switch (type) {
      case 'step':
        return 'Play';
      case 'instruction':
        return 'FileText';
      case 'component':
        return 'Package';
      default:
        return 'Search';
    }
  };

  const getResultTypeLabel = (type) => {
    switch (type) {
      case 'step':
        return 'Step';
      case 'instruction':
        return 'Instruction';
      case 'component':
        return 'Component';
      default:
        return 'Result';
    }
  };

  if (!isOpen) {
    return (
      <div className={`fixed top-20 right-4 z-40 ${className}`}>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onToggle && onToggle(true)}
          iconName="Search"
          className="bg-card border-border industrial-shadow"
        />
      </div>
    );
  }

  return (
    <div className={`fixed top-20 right-4 z-40 w-80 bg-card border border-border rounded-lg industrial-shadow ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-foreground">
            Search Guide
          </h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onToggle && onToggle(false)}
            iconName="X"
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        {/* Search Input */}
        <Input
          type="search"
          placeholder="Search steps, components, instructions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e?.target?.value)}
          className="mb-3"
        />

        {/* Search Type Filter */}
        <div className="flex space-x-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'steps', label: 'Steps' },
            { id: 'components', label: 'Components' }
          ]?.map((type) => (
            <button
              key={type?.id}
              onClick={() => setSearchType(type?.id)}
              className={`px-3 py-1 text-xs rounded-md transition-colors duration-150 ${
                searchType === type?.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {type?.label}
            </button>
          ))}
        </div>
      </div>
      {/* Search Results */}
      <div className="max-h-96 overflow-y-auto">
        {searchQuery?.trim() && searchResults?.length === 0 && (
          <div className="p-4 text-center">
            <Icon name="Search" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No results found for "{searchQuery}"
            </p>
          </div>
        )}

        {searchResults?.length > 0 && (
          <div className="p-2">
            <div className="text-xs text-muted-foreground mb-2 px-2">
              {searchResults?.length} results found
            </div>
            {searchResults?.map((result, index) => (
              <button
                key={index}
                onClick={() => handleResultClick(result)}
                className="w-full text-left p-3 rounded-md hover:bg-muted/50 transition-colors duration-150 mb-1"
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-md flex items-center justify-center mt-0.5">
                    <Icon 
                      name={getResultIcon(result?.type)} 
                      size={12} 
                      className="text-primary" 
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-medium text-primary">
                        {getResultTypeLabel(result?.type)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Step {result?.stepIndex + 1}
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-foreground mb-1 truncate">
                      {result?.title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {result?.description}
                    </p>
                    {result?.partNumber && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Part: {result?.partNumber}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Quick Actions */}
      {!searchQuery?.trim() && (
        <div className="p-4 border-t border-border">
          <h4 className="text-xs font-semibold text-foreground mb-2">
            Quick Actions
          </h4>
          <div className="space-y-1">
            <button
              onClick={() => setSearchQuery('component')}
              className="w-full text-left px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded"
            >
              Search all components
            </button>
            <button
              onClick={() => setSearchQuery('warning')}
              className="w-full text-left px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded"
            >
              Find safety warnings
            </button>
            <button
              onClick={() => setSearchQuery('torque')}
              className="w-full text-left px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded"
            >
              Search torque specifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuideSearchPanel;