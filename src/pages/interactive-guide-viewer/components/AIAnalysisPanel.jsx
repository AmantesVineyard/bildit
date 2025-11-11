import React, { useState, useEffect } from 'react';
import { X, Brain, TrendingUp, AlertTriangle, CheckCircle, Lightbulb } from 'lucide-react';

const AIAnalysisPanel = ({ 
  guideData, 
  analysisResults, 
  onAnalysisUpdate, 
  isOpen, 
  onClose 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(analysisResults);

  useEffect(() => {
    if (analysisResults) {
      setAnalysis(analysisResults);
    }
  }, [analysisResults]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Safety': return <AlertTriangle className="w-4 h-4" />;
      case 'Efficiency': return <TrendingUp className="w-4 h-4" />;
      case 'Clarity': return <CheckCircle className="w-4 h-4" />;
      case 'Tools': return <Lightbulb className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">AI Guide Analysis</h2>
              <p className="text-sm text-gray-600">Intelligent insights and recommendations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">Analyzing guide with AI...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-medium text-red-800 mb-2">Analysis Error</h3>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          )}

          {analysis && !loading && !error && (
            <div className="p-6 space-y-6">
              {/* Overall Assessment */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Overall Assessment</h3>
                <p className="text-gray-700 mb-4">{analysis?.overallAssessment}</p>
                
                {analysis?.completionScore !== undefined && (
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-600">Completion Score:</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-3 max-w-xs">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${analysis?.completionScore}%` }}
                      ></div>
                    </div>
                    <span className={`text-lg font-bold ${getScoreColor(analysis?.completionScore)}`}>
                      {analysis?.completionScore}%
                    </span>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="bg-green-50 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-green-900">Strengths</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis?.strengths?.map((strength, index) => (
                      <li key={index} className="flex items-start gap-2 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="bg-orange-50 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                    <h3 className="text-lg font-semibold text-orange-900">Improvements</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis?.improvements?.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-2 text-orange-800">
                        <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Safety Recommendations */}
                <div className="bg-red-50 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <h3 className="text-lg font-semibold text-red-900">Safety Recommendations</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis?.safetyRecommendations?.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2 text-red-800">
                        <div className="w-1.5 h-1.5 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Efficiency Tips */}
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-blue-900">Efficiency Tips</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis?.efficiencyTips?.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-blue-800">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Detailed Recommendations */}
              {analysis?.recommendations?.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Recommendations</h3>
                  <div className="space-y-3">
                    {analysis?.recommendations?.map((rec, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-start gap-3">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(rec?.category)}
                            <span className="text-sm font-medium text-gray-600">{rec?.category}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec?.priority)}`}>
                                {rec?.priority}
                              </span>
                            </div>
                            <p className="text-sm text-gray-800">{rec?.suggestion}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              AI-powered analysis using GEMINI technology
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysisPanel;