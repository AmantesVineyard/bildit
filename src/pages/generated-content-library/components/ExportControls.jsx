import React, { useState } from 'react';
import { Download, Share2, Archive, ChevronDown } from 'lucide-react';

const ExportControls = ({ selectedContent, onBulkAction, contentType }) => {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const exportOptions = [
    { id: 'pdf', label: 'Export as PDF', icon: <Download size={14} /> },
    { id: 'markdown', label: 'Export as Markdown', icon: <Download size={14} /> },
    { id: 'zip', label: 'Download as ZIP', icon: <Archive size={14} /> }
  ];

  const handleExportOption = (option) => {
    onBulkAction(`export_${option}`);
    setShowExportMenu(false);
  };

  const getContentTypeLabel = () => {
    switch (contentType) {
      case 'guides':
        return 'Guides';
      case 'videos':
        return 'Videos';
      case 'manuals':
        return 'Manuals';
      default:
        return 'Content';
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Batch Export Button */}
      <div className="relative">
        <button
          onClick={() => setShowExportMenu(!showExportMenu)}
          disabled={selectedContent?.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={16} />
          Export {selectedContent?.length > 0 ? `(${selectedContent?.length})` : getContentTypeLabel()}
          <ChevronDown size={14} />
        </button>

        {showExportMenu && (
          <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-1 z-20 min-w-48">
            {exportOptions?.map((option) => (
              <button
                key={option?.id}
                onClick={() => handleExportOption(option?.id)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                {option?.icon}
                {option?.label}
              </button>
            ))}
            <hr className="my-1" />
            <div className="px-3 py-2 text-xs text-gray-500">
              {selectedContent?.length > 0 
                ? `Export ${selectedContent?.length} selected item(s)`
                : `Export all ${getContentTypeLabel()?.toLowerCase()}`
              }
            </div>
          </div>
        )}
      </div>
      {/* Share Button */}
      <button
        onClick={() => onBulkAction('share')}
        disabled={selectedContent?.length === 0}
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Share2 size={16} />
        Share
      </button>
    </div>
  );
};

export default ExportControls;