/**
 * Video Clips Admin Page Tests
 * Task 5.1: Video Clips Admin Page
 *
 * Tests for the admin UI to manage video clips.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ClipsAdminPage } from '@/app/admin/clips/ClipsAdminPage';
import type { VideoClip } from '@/types';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('ClipsAdminPage', () => {
  const mockClips: VideoClip[] = [
    {
      id: 'clip-1',
      tenantId: 'tenant-1',
      triggerKey: 'greeting',
      url: '/clips/greeting.mp4',
      label: 'Greeting Clip',
      isDefault: true,
    },
    {
      id: 'clip-2',
      tenantId: 'tenant-1',
      triggerKey: 'products',
      url: '/clips/products.mp4',
      label: 'Products Clip',
      isDefault: false,
    },
    {
      id: 'clip-3',
      tenantId: 'tenant-1',
      triggerKey: 'farewell',
      url: '/clips/farewell.mp4',
      label: 'Farewell Clip',
      isDefault: false,
    },
  ];

  const defaultProps = {
    tenantId: 'tenant-1',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ clips: mockClips }),
    });
  });

  describe('listing clips', () => {
    it('should list existing clips for tenant', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText('Greeting Clip')).toBeInTheDocument();
        expect(screen.getByText('Products Clip')).toBeInTheDocument();
        expect(screen.getByText('Farewell Clip')).toBeInTheDocument();
      });
    });

    it('should show clip trigger keys', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText('greeting')).toBeInTheDocument();
        expect(screen.getByText('products')).toBeInTheDocument();
        expect(screen.getByText('farewell')).toBeInTheDocument();
      });
    });

    it('should fetch clips on mount', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/v1/admin/clips'),
          expect.any(Object)
        );
      });
    });

    it('should show loading state initially', () => {
      render(<ClipsAdminPage {...defaultProps} />);

      expect(screen.getByTestId('clips-loading')).toBeInTheDocument();
    });

    it('should show empty state when no clips', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ clips: [] }),
      });

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText(/no clips found/i)).toBeInTheDocument();
      });
    });
  });

  describe('upload form', () => {
    it('should have upload form', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('upload-form')).toBeInTheDocument();
      });
    });

    it('should accept video file input', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const fileInput = screen.getByTestId('file-input');
        expect(fileInput).toHaveAttribute('accept', 'video/*');
      });
    });

    it('should have trigger key input', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/trigger key/i)).toBeInTheDocument();
      });
    });

    it('should have label input', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/label/i)).toBeInTheDocument();
      });
    });

    it('should call upload API on form submit', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ clips: mockClips }),
      }).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ clip: { id: 'new-clip' } }),
      });

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('upload-form')).toBeInTheDocument();
      });

      // Fill form
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/trigger key/i), {
          target: { value: 'new_trigger' },
        });
        fireEvent.change(screen.getByLabelText(/label/i), {
          target: { value: 'New Clip' },
        });
      });

      // Submit
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /upload/i }));
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/v1/admin/clips'),
          expect.objectContaining({
            method: 'POST',
          })
        );
      });
    });
  });

  describe('delete functionality', () => {
    it('should have delete button for each clip', async () => {
      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const deleteButtons = screen.getAllByTestId(/delete-clip-/);
        expect(deleteButtons).toHaveLength(3);
      });
    });

    it('should call delete API when delete button clicked', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ clips: mockClips }),
      }).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('delete-clip-clip-1')).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.click(screen.getByTestId('delete-clip-clip-1'));
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/v1/admin/clips/clip-1'),
          expect.objectContaining({
            method: 'DELETE',
          })
        );
      });
    });

    it('should remove clip from list after deletion', async () => {
      const updatedClips = mockClips.filter((c) => c.id !== 'clip-1');
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ clips: mockClips }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ success: true }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ clips: updatedClips }),
        });

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText('Greeting Clip')).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.click(screen.getByTestId('delete-clip-clip-1'));
      });

      await waitFor(() => {
        expect(screen.queryByText('Greeting Clip')).not.toBeInTheDocument();
      });
    });
  });

  describe('error handling', () => {
    it('should show error when fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText(/failed to load clips/i)).toBeInTheDocument();
      });
    });

    it('should show error when upload fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ clips: mockClips }),
      }).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: 'Upload failed' }),
      });

      render(<ClipsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('upload-form')).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/trigger key/i), {
          target: { value: 'test' },
        });
        fireEvent.change(screen.getByLabelText(/label/i), {
          target: { value: 'Test' },
        });
        fireEvent.click(screen.getByRole('button', { name: /upload/i }));
      });

      await waitFor(() => {
        expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
      });
    });
  });
});
