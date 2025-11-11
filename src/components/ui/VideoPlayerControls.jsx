import React, { useState, useRef, useEffect, useCallback } from 'react';

import Button from './Button';

const VideoPlayerControls = ({ 
  videoRef,
  steps = [],
  currentStep = 0,
  onStepChange,
  onCameraOrbit,
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const progressRef = useRef(null);
  const playPromiseRef = useRef(null);

  // Handle play/pause with proper Promise management
  const handleVideoPlay = useCallback(async () => {
    const video = videoRef?.current;
    if (!video || isLoading) return;

    try {
      setIsLoading(true);
      
      // If there's a pending play promise, wait for it to resolve or reject
      if (playPromiseRef?.current) {
        try {
          await playPromiseRef?.current;
        } catch (error) {
          // Ignore aborted play errors
          if (error?.name !== 'AbortError') {
            console.warn('Previous play promise rejected:', error);
          }
        }
      }

      // Start new play operation
      playPromiseRef.current = video?.play();
      await playPromiseRef?.current;
      playPromiseRef.current = null;
      
    } catch (error) {
      // Handle common video play errors
      if (error?.name === 'AbortError') {
        console.log('Play was aborted - this is normal behavior');
      } else if (error?.name === 'NotAllowedError') {
        console.warn('Play was prevented by browser policy - user interaction required');
      } else {
        console.error('Video play error:', error);
      }
      playPromiseRef.current = null;
    } finally {
      setIsLoading(false);
    }
  }, [videoRef, isLoading]);

  const handleVideoPause = useCallback(() => {
    const video = videoRef?.current;
    if (!video) return;

    // Cancel any pending play promise
    if (playPromiseRef?.current) {
      playPromiseRef.current = null;
    }

    video?.pause();
  }, [videoRef]);

  const togglePlay = useCallback(() => {
    const video = videoRef?.current;
    if (!video || isLoading) return;

    if (isPlaying) {
      handleVideoPause();
    } else {
      handleVideoPlay();
    }
  }, [videoRef, isPlaying, isLoading, handleVideoPlay, handleVideoPause]);

  useEffect(() => {
    const video = videoRef?.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video?.currentTime || 0);
    const updateDuration = () => setDuration(video?.duration || 0);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    // Remove existing listeners first to prevent duplicates
    video?.removeEventListener('timeupdate', updateTime);
    video?.removeEventListener('loadedmetadata', updateDuration);
    video?.removeEventListener('play', handlePlay);
    video?.removeEventListener('pause', handlePause);
    video?.removeEventListener('waiting', handleWaiting);
    video?.removeEventListener('canplay', handleCanPlay);

    // Add event listeners
    video?.addEventListener('timeupdate', updateTime);
    video?.addEventListener('loadedmetadata', updateDuration);
    video?.addEventListener('play', handlePlay);
    video?.addEventListener('pause', handlePause);
    video?.addEventListener('waiting', handleWaiting);
    video?.addEventListener('canplay', handleCanPlay);

    // Initialize state
    setIsPlaying(!video?.paused);
    setCurrentTime(video?.currentTime || 0);
    setDuration(video?.duration || 0);

    return () => {
      video?.removeEventListener('timeupdate', updateTime);
      video?.removeEventListener('loadedmetadata', updateDuration);
      video?.removeEventListener('play', handlePlay);
      video?.removeEventListener('pause', handlePause);
      video?.removeEventListener('waiting', handleWaiting);
      video?.removeEventListener('canplay', handleCanPlay);
    };
  }, [videoRef]);

  const handleProgressClick = useCallback((e) => {
    const video = videoRef?.current;
    if (!video || !progressRef?.current) return;

    const rect = progressRef?.current?.getBoundingClientRect();
    const clickX = e?.clientX - rect?.left;
    const newTime = (clickX / rect?.width) * duration;
    
    // Ensure the new time is within valid bounds
    if (newTime >= 0 && newTime <= duration) {
      video.currentTime = newTime;
    }
  }, [videoRef, duration]);

  const handleVolumeChange = useCallback((e) => {
    const newVolume = parseFloat(e?.target?.value);
    setVolume(newVolume);
    if (videoRef?.current) {
      videoRef.current.volume = newVolume;
    }
  }, [videoRef]);

  const handleSpeedChange = useCallback((speed) => {
    setPlaybackSpeed(speed);
    setShowSpeedMenu(false);
    if (videoRef?.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [videoRef]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds?.toString()?.padStart(2, '0')}`;
  };

  const handleStepNavigation = (direction) => {
    const newStep = direction === 'next' 
      ? Math.min(currentStep + 1, steps?.length - 1)
      : Math.max(currentStep - 1, 0);
    
    if (onStepChange) {
      onStepChange(newStep);
    }
  };

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className={`bg-card border border-border rounded-md industrial-shadow ${className}`}>
      {/* Step Navigation */}
      {steps?.length > 0 && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-foreground">
              Assembly Steps
            </h3>
            <span className="text-xs text-muted-foreground">
              Step {currentStep + 1} of {steps?.length}
            </span>
          </div>
          
          <div className="flex items-center space-x-2 mb-3">
            <Button
              variant="outline"
              size="sm"
              iconName="ChevronLeft"
              disabled={currentStep === 0}
              onClick={() => handleStepNavigation('prev')}
            />
            
            <div className="flex-1 text-center">
              <p className="text-sm font-medium text-foreground">
                {steps?.[currentStep]?.title || `Step ${currentStep + 1}`}
              </p>
              {steps?.[currentStep]?.description && (
                <p className="text-xs text-muted-foreground mt-1">
                  {steps?.[currentStep]?.description}
                </p>
              )}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              iconName="ChevronRight"
              disabled={currentStep === steps?.length - 1}
              onClick={() => handleStepNavigation('next')}
            />
          </div>

          {/* Step Progress */}
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps?.length) * 100}%` }}
            />
          </div>
        </div>
      )}
      {/* Video Controls */}
      <div className="p-4">
        {/* Progress Bar */}
        <div className="mb-4">
          <div 
            ref={progressRef}
            className="w-full bg-muted rounded-full h-2 cursor-pointer"
            onClick={handleProgressClick}
          >
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-100"
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Play/Pause */}
            <Button
              variant="outline"
              size="sm"
              iconName={isLoading ? "Loader2" : (isPlaying ? "Pause" : "Play")}
              onClick={togglePlay}
              disabled={isLoading}
              className={isLoading ? "animate-spin" : ""}
            />

            {/* Volume Control */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                iconName={volume === 0 ? "VolumeX" : volume < 0.5 ? "Volume1" : "Volume2"}
                onClick={() => setShowVolumeSlider(!showVolumeSlider)}
              />
              
              {showVolumeSlider && (
                <div className="absolute bottom-full left-0 mb-2 p-2 bg-popover border border-border rounded-md industrial-shadow">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Speed Control */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              >
                {playbackSpeed}x
              </Button>
              
              {showSpeedMenu && (
                <div className="absolute bottom-full left-0 mb-2 bg-popover border border-border rounded-md industrial-shadow py-1">
                  {speedOptions?.map((speed) => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`block w-full px-3 py-1 text-sm text-left hover:bg-muted ${
                        playbackSpeed === speed ? 'bg-muted text-primary' : 'text-foreground'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Camera Controls */}
          {onCameraOrbit && (
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                iconName="RotateCcw"
                onClick={() => onCameraOrbit('left')}
                title="Rotate Left"
              />
              <Button
                variant="ghost"
                size="sm"
                iconName="RotateCw"
                onClick={() => onCameraOrbit('right')}
                title="Rotate Right"
              />
              <Button
                variant="ghost"
                size="sm"
                iconName="ZoomIn"
                onClick={() => onCameraOrbit('zoomIn')}
                title="Zoom In"
              />
              <Button
                variant="ghost"
                size="sm"
                iconName="ZoomOut"
                onClick={() => onCameraOrbit('zoomOut')}
                title="Zoom Out"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerControls;