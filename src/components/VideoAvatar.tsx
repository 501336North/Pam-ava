'use client';

/**
 * @fileoverview VideoAvatar Component
 * Task 4.3: VideoAvatar Component
 *
 * Video player component for the AI avatar clips.
 */

import { useState, useRef, useEffect } from 'react';

/**
 * Props for VideoAvatar.
 */
export interface VideoAvatarProps {
  /** URL of the video clip to play */
  clipUrl?: string;
  /** Whether the video should loop */
  isLooping: boolean;
  /** Optional callback when video ends */
  onEnded?: () => void;
}

/**
 * Placeholder component shown when no video or on error.
 */
function Placeholder() {
  return (
    <div className="video-placeholder" data-testid="video-placeholder">
      <div className="placeholder-avatar">
        <span className="avatar-icon">🎭</span>
      </div>
    </div>
  );
}

/**
 * Loading indicator for video.
 */
function LoadingIndicator() {
  return (
    <div className="video-loading" data-testid="video-loading">
      <div className="loading-spinner" />
    </div>
  );
}

/**
 * Video avatar component that plays clips.
 */
export function VideoAvatar({ clipUrl, isLooping, onEnded }: VideoAvatarProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Reset loading state when clip URL changes
  useEffect(() => {
    if (clipUrl) {
      setIsLoading(true);
      setHasError(false);
    }
  }, [clipUrl]);

  // Handle video ready to play
  const handleCanPlayThrough = () => {
    setIsLoading(false);
    videoRef.current?.play().catch(() => {
      // Autoplay might be blocked by browser
      console.log('Autoplay blocked, user interaction required');
    });
  };

  // Handle video error
  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  // Handle video ended
  const handleEnded = () => {
    onEnded?.();
  };

  // If no clip URL or error, show placeholder
  if (!clipUrl || hasError) {
    return <Placeholder />;
  }

  return (
    <div className="video-avatar-container">
      {isLoading && <LoadingIndicator />}
      <video
        ref={videoRef}
        className="video-avatar"
        data-testid="video-avatar"
        src={clipUrl}
        loop={isLooping}
        muted
        playsInline
        onCanPlayThrough={handleCanPlayThrough}
        onError={handleError}
        onEnded={handleEnded}
      />
    </div>
  );
}
