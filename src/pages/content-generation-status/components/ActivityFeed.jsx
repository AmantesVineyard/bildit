import React from 'react';
import { Info, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const ActivityFeed = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-500" />;
      case 'processing':
        return <Clock size={16} className="text-blue-500" />;
      default:
        return <Info size={16} className="text-gray-500" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'success':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'error':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'processing':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Feed</h3>
      <div className="max-h-96 overflow-y-auto">
        {activities?.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Info size={24} className="mx-auto mb-2 opacity-50" />
            <p>No activity logs yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities?.map((activity) => (
              <div
                key={activity?.id}
                className={`border rounded-lg p-3 ${getActivityColor(activity?.type)}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getActivityIcon(activity?.type)}
                  </div>
                  <div className="flex-grow">
                    <div className="text-sm font-medium">{activity?.message}</div>
                    <div className="text-xs opacity-75 mt-1">{activity?.timestamp}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;