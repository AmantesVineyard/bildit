import React, { useRef, useState, useEffect, useCallback } from 'react';
import VideoPlayerControls from '../../../components/ui/VideoPlayerControls';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const VideoPlayer = ({ project, currentStep, onStepChange, onQualityChange }) => {
  const videoRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [videoQuality, setVideoQuality] = useState('4K');
  const [videoError, setVideoError] = useState(null);

  const qualityOptions = ['720p', '1080p', '4K'];

  // Handle fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Handle video errors
  useEffect(() => {
    const video = videoRef?.current;
    if (!video) return;

    const handleVideoError = (e) => {
      console.error('Video error:', e);
      const error = video?.error;
      if (error) {
        let errorMessage = 'Video playback error';
        switch (error?.code) {
          case error?.MEDIA_ERR_ABORTED:
            errorMessage = 'Video playback aborted';
            break;
          case error?.MEDIA_ERR_NETWORK:
            errorMessage = 'Network error while loading video';
            break;
          case error?.MEDIA_ERR_DECODE:
            errorMessage = 'Video decoding error';
            break;
          case error?.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage = 'Video format not supported';
            break;
          default:
            errorMessage = 'Unknown video error';
        }
        setVideoError(errorMessage);
      }
    };

    const handleVideoLoad = () => {
      setVideoError(null);
    };

    video?.addEventListener('error', handleVideoError);
    video?.addEventListener('loadstart', handleVideoLoad);

    return () => {
      video?.removeEventListener('error', handleVideoError);
      video?.removeEventListener('loadstart', handleVideoLoad);
    };
  }, []);

  const handleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await videoRef?.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn('Fullscreen operation failed:', error);
    }
  }, []);

  const handleCameraOrbit = useCallback((direction) => {
    // Mock camera orbit functionality
    console.log(`Camera orbit: ${direction}`);
  }, []);

  const handleQualitySelect = useCallback((quality) => {
    setVideoQuality(quality);
    if (onQualityChange) {
      onQualityChange(quality);
    }
  }, [onQualityChange]);

  return (
    <div className="bg-card rounded-lg industrial-shadow overflow-hidden">
      {/* Video Container */}
      <div className="relative bg-black aspect-video">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          poster={project?.thumbnailUrl}
          preload="metadata"
          playsInline
          crossOrigin="anonymous"
        >
          <source src={project?.videoUrl} type="video/mp4" />
          {showSubtitles && project?.subtitlesUrl && (
            <track
              kind="subtitles"
              src={project?.subtitlesUrl}
              srcLang="en"
              label="English"
              default
            />
          )}
        </video>

        {/* Video Error Display */}
        {videoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <div className="text-center text-white p-4">
              <Icon name="AlertCircle" size={48} className="mx-auto mb-2 text-destructive" />
              <p className="text-lg font-medium mb-1">Video Error</p>
              <p className="text-sm text-muted-foreground">{videoError}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setVideoError(null);
                  videoRef?.current?.load();
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Video Overlay Controls */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          {/* Quality Selector */}
          <div className="relative group">
            <Button
              variant="ghost"
              size="sm"
              className="bg-black/50 text-white hover:bg-black/70"
            >
              {videoQuality}
              <Icon name="ChevronDown" size={14} className="ml-1" />
            </Button>
            <div className="absolute top-full right-0 mt-1 bg-popover border border-border rounded-md industrial-shadow py-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              {qualityOptions?.map((quality) => (
                <button
                  key={quality}
                  onClick={() => handleQualitySelect(quality)}
                  className={`block w-full px-3 py-1 text-sm text-left hover:bg-muted whitespace-nowrap ${
                    videoQuality === quality ? 'bg-muted text-primary' : 'text-foreground'
                  }`}
                >
                  {quality}
                </button>
              ))}
            </div>
          </div>

          {/* Subtitle Toggle */}
          <Button
            variant="ghost"
            size="sm"
            iconName="Subtitles"
            onClick={() => setShowSubtitles(!showSubtitles)}
            className={`bg-black/50 text-white hover:bg-black/70 ${
              showSubtitles ? 'text-accent' : ''
            }`}
            title={showSubtitles ? 'Hide subtitles' : 'Show subtitles'}
          />

          {/* Fullscreen Toggle */}
          <Button
            variant="ghost"
            size="sm"
            iconName={isFullscreen ? "Minimize" : "Maximize"}
            onClick={handleFullscreen}
            className="bg-black/50 text-white hover:bg-black/70"
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          />
        </div>

        {/* Step Indicator Overlay */}
        {project?.steps && currentStep >= 0 && project?.steps?.[currentStep] && (
          <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-2 rounded-md max-w-xs">
            <div className="flex items-center space-x-2">
              <Icon name="Play" size={14} />
              <span className="text-sm font-medium truncate">
                Step {currentStep + 1}: {project?.steps?.[currentStep]?.title}
              </span>
            </div>
          </div>
        )}
      </div>
      {/* Video Controls */}
      <VideoPlayerControls
        videoRef={videoRef}
        steps={project?.steps}
        currentStep={currentStep}
        onStepChange={onStepChange}
        onCameraOrbit={handleCameraOrbit}
        className="border-t-0 rounded-t-none"
      />
    </div>
  );
};

export default VideoPlayer;