import React, { useState } from 'react';
import { FileText, Video, BookOpen, ChevronDown, ChevronRight } from 'lucide-react';

const ContentPreview = ({ content }) => {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev?.[section]
    }));
  };

  const contentTypes = [
    {
      key: 'guide',
      title: 'Interactive Guide',
      icon: <FileText size={20} />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      key: 'video',
      title: 'Video Tutorial',
      icon: <Video size={20} />,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      key: 'manual',
      title: 'Digital Manual',
      icon: <BookOpen size={20} />,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    }
  ];

  const getContentText = (contentItem, type) => {
    if (!contentItem?.output_content) return 'Content being generated...';
    
    const output = contentItem?.output_content;
    
    if (type === 'guide' && output?.guide) {
      return output?.guide?.substring(0, 300) + '...';
    }
    if (type === 'video' && output?.script) {
      return output?.script?.substring(0, 300) + '...';
    }
    if (type === 'manual' && output?.manual) {
      return output?.manual?.substring(0, 300) + '...';
    }
    
    return 'Content preview not available';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Content Preview</h3>
      {!content ? (
        <div className="text-center text-gray-500 py-8">
          <BookOpen size={24} className="mx-auto mb-2 opacity-50" />
          <p>Content preview will appear here as generation completes</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contentTypes?.map((type) => {
            const contentItem = content?.[type?.key];
            const isExpanded = expandedSections?.[type?.key];
            
            return (
              <div key={type?.key} className={`border rounded-lg ${type?.borderColor}`}>
                <button
                  onClick={() => toggleSection(type?.key)}
                  className={`w-full p-4 text-left ${type?.bgColor} rounded-t-lg hover:opacity-80 transition-opacity`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={type?.color}>
                        {type?.icon}
                      </div>
                      <span className={`font-medium ${type?.color}`}>{type?.title}</span>
                    </div>
                    <div className={type?.color}>
                      {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    </div>
                  </div>
                </button>
                {isExpanded && (
                  <div className="p-4 border-t">
                    <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {getContentText(contentItem, type?.key)}
                    </div>
                    {contentItem && (
                      <div className="mt-3 text-xs text-gray-500">
                        Generated: {new Date(contentItem.created_at)?.toLocaleString()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContentPreview;