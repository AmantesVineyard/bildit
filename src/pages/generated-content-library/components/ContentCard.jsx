import React, { useState } from 'react';
import { Calendar, User, Eye, Download, FileText, Video, BookOpen, MoreVertical } from 'lucide-react';

const ContentCard = ({ content, type, selected, onSelect }) => {
  const [showMenu, setShowMenu] = useState(false);

  const getTypeConfig = () => {
    switch (type) {
      case 'guides':
        return {
          icon: <FileText size={20} />,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200'
        };
      case 'videos':
        return {
          icon: <Video size={20} />,
          color: 'text-purple-600',
          bgColor: 'bg-purple-50',
          borderColor: 'border-purple-200'
        };
      case 'manuals':
        return {
          icon: <BookOpen size={20} />,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        };
      default:
        return {
          icon: <FileText size={20} />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        };
    }
  };

  const getContentPreview = () => {
    if (!content?.output_content) return 'No preview available';
    
    const output = content?.output_content;
    let text = '';
    
    if (type === 'guides' && output?.guide) {
      text = output?.guide;
    } else if (type === 'videos' && output?.script) {
      text = output?.script;
    } else if (type === 'manuals' && output?.manual) {
      text = output?.manual;
    }
    
    return text?.length > 120 ? text?.substring(0, 120) + '...' : text;
  };

  const handleView = () => {
    // Open content viewer modal or navigate to detail page
    console.log('Viewing content:', content?.id);
  };

  const handleDownload = () => {
    // Implement download functionality
    console.log('Downloading content:', content?.id);
  };

  const config = getTypeConfig();

  return (
    <div className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
      selected ? 'ring-2 ring-blue-500' : ''
    } ${config?.borderColor}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative">
            <input
              type="checkbox"
              checked={selected}
              onChange={(e) => onSelect(e?.target?.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
          </div>
          <div className={`p-2 rounded-lg ${config?.bgColor}`}>
            <div className={config?.color}>
              {config?.icon}
            </div>
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 truncate">
              {content?.projects?.name || 'Untitled Project'}
            </h3>
            <p className="text-sm text-gray-500 truncate">
              {content?.analysis_type?.replace('_', ' ')?.toUpperCase()}
            </p>
          </div>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-gray-400 hover:text-gray-600 rounded"
          >
            <MoreVertical size={16} />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-1 z-10 min-w-32">
              <button
                onClick={handleView}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Eye size={14} />
                View
              </button>
              <button
                onClick={handleDownload}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Download size={14} />
                Download
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Content Preview */}
      <div className="mb-3">
        <p className="text-sm text-gray-700 leading-relaxed">
          {getContentPreview()}
        </p>
      </div>
      {/* Metadata */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar size={12} />
          <span>Created: {new Date(content.created_at)?.toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <User size={12} />
          <span>AI Model: {content?.ai_model || 'GEMINI AI'}</span>
        </div>
      </div>
      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleView}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <Eye size={14} />
          View
        </button>
        <button
          onClick={handleDownload}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-sm rounded-lg text-white ${
            type === 'guides' ? 'bg-blue-600 hover:bg-blue-700' :
            type === 'videos'? 'bg-purple-600 hover:bg-purple-700' : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          <Download size={14} />
          Download
        </button>
      </div>
    </div>
  );
};

export default ContentCard;