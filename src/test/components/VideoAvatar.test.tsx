/**
 * VideoAvatar Tests
 * Task 4.3: VideoAvatar Component
 *
 * Tests for the video avatar component that plays clips.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import { VideoAvatar, type VideoAvatarProps } from '@/components/VideoAvatar';

// Mock HTMLVideoElement methods
const mockPlay = vi.fn().mockResolvedValue(undefined);
const mockPause = vi.fn();
const mockLoad = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();

  // Mock video element methods
  Object.defineProperty(HTMLVideoElement.prototype, 'play', {
    configurable: true,
    value: mockPlay,
  });
  Object.defineProperty(HTMLVideoElement.prototype, 'pause', {
    configurable: true,
    value: mockPause,
  });
  Object.defineProperty(HTMLVideoElement.prototype, 'load', {
    configurable: true,
    value: mockLoad,
  });
});

describe('VideoAvatar', () => {
  const defaultProps: VideoAvatarProps = {
    clipUrl: '/clips/welcome.mp4',
    isLooping: false,
  };

  describe('video playback', () => {
    it('should play video when clipUrl changes', async () => {
      // Arrange & Act
      const { rerender } = render(<VideoAvatar {...defaultProps} />);

      // Trigger canplaythrough event
      const video = screen.getByTestId('video-avatar');
      await act(async () => {
        fireEvent.canPlayThrough(video);
      });

      // Assert
      await waitFor(() => {
        expect(mockPlay).toHaveBeenCalled();
      });

      // Change clip URL
      rerender(<VideoAvatar {...defaultProps} clipUrl="/clips/new.mp4" />);

      await waitFor(() => {
        expect(video).toHaveAttribute('src', '/clips/new.mp4');
      });
    });

    it('should update video src when clipUrl changes', () => {
      // Arrange
      const { rerender } = render(<VideoAvatar {...defaultProps} />);
      const video = screen.getByTestId('video-avatar');

      expect(video).toHaveAttribute('src', '/clips/welcome.mp4');

      // Act
      rerender(<VideoAvatar {...defaultProps} clipUrl="/clips/goodbye.mp4" />);

      // Assert
      expect(video).toHaveAttribute('src', '/clips/goodbye.mp4');
    });
  });

  describe('loading state', () => {
    it('should show loading state before video is ready', () => {
      // Act
      render(<VideoAvatar {...defaultProps} />);

      // Assert
      expect(screen.getByTestId('video-loading')).toBeInTheDocument();
    });

    it('should hide loading state after video is ready', async () => {
      // Arrange
      render(<VideoAvatar {...defaultProps} />);
      const video = screen.getByTestId('video-avatar');

      // Act - trigger canplaythrough
      await act(async () => {
        fireEvent.canPlayThrough(video);
      });

      // Assert
      await waitFor(() => {
        expect(screen.queryByTestId('video-loading')).not.toBeInTheDocument();
      });
    });
  });

  describe('error handling', () => {
    it('should handle missing clip gracefully', () => {
      // Arrange & Act
      render(<VideoAvatar clipUrl={undefined} isLooping={false} />);

      // Assert
      expect(screen.getByTestId('video-placeholder')).toBeInTheDocument();
    });

    it('should show placeholder on video error', async () => {
      // Arrange
      render(<VideoAvatar {...defaultProps} />);
      const video = screen.getByTestId('video-avatar');

      // Act - trigger error
      await act(async () => {
        fireEvent.error(video);
      });

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('video-placeholder')).toBeInTheDocument();
      });
    });
  });

  describe('looping behavior', () => {
    it('should loop video when isLooping is true', () => {
      // Arrange & Act
      render(<VideoAvatar {...defaultProps} isLooping={true} />);
      const video = screen.getByTestId('video-avatar');

      // Assert
      expect(video).toHaveAttribute('loop');
    });

    it('should not loop video when isLooping is false', () => {
      // Arrange & Act
      render(<VideoAvatar {...defaultProps} isLooping={false} />);
      const video = screen.getByTestId('video-avatar');

      // Assert
      expect(video).not.toHaveAttribute('loop');
    });
  });
});
