import React, { useState, useEffect } from 'react';
import { Search, Filter, FileText, Video, BookOpen } from 'lucide-react';
import { contentGenerationService } from '../../services/contentGenerationService';
import ContentCard from './components/ContentCard';
import FilterPanel from './components/FilterPanel';
import ExportControls from './components/ExportControls';

const GeneratedContentLibrary = () => {
  const [activeTab, setActiveTab] = useState('guides');
  const [contentLibrary, setContentLibrary] = useState({
    interactiveGuides: [],
    videoTutorials: [],
    digitalManuals: []
  });
  const [filteredContent, setFilteredContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    dateRange: 'all',
    project: 'all',
    sortBy: 'date'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedContent, setSelectedContent] = useState([]);

  const tabs = [
    {
      id: 'guides',
      label: 'Interactive Guides',
      icon: <FileText size={20} />,
      count: contentLibrary?.interactiveGuides?.length,
      color: 'text-blue-600 border-blue-500'
    },
    {
      id: 'videos',
      label: 'Video Tutorials',
      icon: <Video size={20} />,
      count: contentLibrary?.videoTutorials?.length,
      color: 'text-purple-600 border-purple-500'
    },
    {
      id: 'manuals',
      label: 'Digital Manuals',
      icon: <BookOpen size={20} />,
      count: contentLibrary?.digitalManuals?.length,
      color: 'text-green-600 border-green-500'
    }
  ];

  useEffect(() => {
    loadContentLibrary();
  }, []);

  useEffect(() => {
    filterContent();
  }, [activeTab, contentLibrary, searchTerm, filters]);

  const loadContentLibrary = async () => {
    try {
      setLoading(true);
      setError('');
      const library = await contentGenerationService?.getContentLibrary();
      setContentLibrary(library);
    } catch (err) {
      console.error('Error loading content library:', err);
      setError('Failed to load content library');
    } finally {
      setLoading(false);
    }
  };

  const filterContent = () => {
    let content = [];
    
    switch (activeTab) {
      case 'guides':
        content = contentLibrary?.interactiveGuides || [];
        break;
      case 'videos':
        content = contentLibrary?.videoTutorials || [];
        break;
      case 'manuals':
        content = contentLibrary?.digitalManuals || [];
        break;
      default:
        content = [];
    }

    // Apply search filter
    if (searchTerm) {
      content = content?.filter(item => 
        item?.projects?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
        item?.input_content?.toLowerCase()?.includes(searchTerm?.toLowerCase())
      );
    }

    // Apply date filter
    if (filters?.dateRange !== 'all') {
      const now = new Date();
      let filterDate = new Date();
      
      switch (filters?.dateRange) {
        case 'today':
          filterDate?.setDate(now?.getDate());
          break;
        case 'week':
          filterDate?.setDate(now?.getDate() - 7);
          break;
        case 'month':
          filterDate?.setMonth(now?.getMonth() - 1);
          break;
        default:
          filterDate = new Date(0);
      }
      
      content = content?.filter(item => 
        new Date(item.created_at) >= filterDate
      );
    }

    // Apply sorting
    content?.sort((a, b) => {
      switch (filters?.sortBy) {
        case 'name':
          return (a?.projects?.name || '')?.localeCompare(b?.projects?.name || '');
        case 'date':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    setFilteredContent(content);
  };

  const handleSearch = (e) => {
    setSearchTerm(e?.target?.value);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleContentSelect = (contentId, selected) => {
    if (selected) {
      setSelectedContent(prev => [...prev, contentId]);
    } else {
      setSelectedContent(prev => prev?.filter(id => id !== contentId));
    }
  };

  const handleBulkAction = (action) => {
    console.log(`Performing ${action} on:`, selectedContent);
    // Implement bulk actions (download, export, etc.)
    setSelectedContent([]);
  };

  const getContentTypeLabel = () => {
    switch (activeTab) {
      case 'guides':
        return 'Interactive Guide';
      case 'videos':
        return 'Video Tutorial';
      case 'manuals':
        return 'Digital Manual';
      default:
        return 'Content';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading content library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Generated Content Library</h1>
              <p className="text-gray-600 mt-1">Access and manage your AI-generated interactive guides, video tutorials, and digital manuals</p>
            </div>
            <ExportControls 
              selectedContent={selectedContent}
              onBulkAction={handleBulkAction}
              contentType={activeTab}
            />
          </div>

          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search content by project name or description..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter size={16} />
              Filters
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs?.map((tab) => (
                <button
                  key={tab?.id}
                  onClick={() => setActiveTab(tab?.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 ${
                    activeTab === tab?.id
                      ? `${tab?.color} border-current`
                      : 'text-gray-500 hover:text-gray-700 border-transparent hover:border-gray-300'
                  }`}
                >
                  {tab?.icon}
                  {tab?.label}
                  <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                    {tab?.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <FilterPanel 
            filters={filters}
            onFilterChange={handleFilterChange}
            onClose={() => setShowFilters(false)}
          />
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-red-800">
              <span className="font-medium">Error: {error}</span>
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {getContentTypeLabel()} ({filteredContent?.length})
            </h2>
            {selectedContent?.length > 0 && (
              <div className="text-sm text-gray-600">
                {selectedContent?.length} item(s) selected
              </div>
            )}
          </div>

          {filteredContent?.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                {activeTab === 'guides' && <FileText size={48} className="mx-auto" />}
                {activeTab === 'videos' && <Video size={48} className="mx-auto" />}
                {activeTab === 'manuals' && <BookOpen size={48} className="mx-auto" />}
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No {getContentTypeLabel()}s Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filters?.dateRange !== 'all' ?'Try adjusting your search or filters to find content.' :'Start by generating content from your projects to build your library.'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContent?.map((content) => (
                <ContentCard
                  key={content?.id}
                  content={content}
                  type={activeTab}
                  selected={selectedContent?.includes(content?.id)}
                  onSelect={(selected) => handleContentSelect(content?.id, selected)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GeneratedContentLibrary;