/**
 * AI Settings Admin Page Tests
 * Task 5.2: AI Settings Admin Page
 *
 * Tests for the admin UI to configure AI provider settings.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { SettingsAdminPage } from '@/app/admin/settings/SettingsAdminPage';
import type { TenantSettings } from '@/types';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('SettingsAdminPage', () => {
  const mockOpenRouterSettings: TenantSettings = {
    id: 'settings-1',
    tenantId: 'tenant-1',
    aiProvider: 'openrouter',
    aiModel: 'anthropic/claude-3-haiku',
    aiApiKey: 'sk-or-v1-abc123',
    aiBaseUrl: null,
    systemPrompt: 'You are a helpful shopping assistant.',
  };

  const mockOllamaSettings: TenantSettings = {
    id: 'settings-2',
    tenantId: 'tenant-1',
    aiProvider: 'ollama',
    aiModel: 'llama3.2',
    aiApiKey: null,
    aiBaseUrl: 'http://localhost:11434',
    systemPrompt: 'You are a helpful shopping assistant.',
  };

  const defaultProps = {
    tenantId: 'tenant-1',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
    });
  });

  describe('loading settings', () => {
    it('should show current AI settings', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('settings-form')).toBeInTheDocument();
      });
    });

    it('should fetch settings on mount', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/v1/admin/settings'),
          expect.any(Object)
        );
      });
    });

    it('should populate form with current settings', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const providerSelect = screen.getByLabelText(/ai provider/i);
        expect(providerSelect).toHaveValue('openrouter');
      });
    });

    it('should show loading state initially', () => {
      render(<SettingsAdminPage {...defaultProps} />);

      expect(screen.getByTestId('settings-loading')).toBeInTheDocument();
    });
  });

  describe('OpenRouter settings', () => {
    it('should show API key field when OpenRouter selected', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/api key/i)).toBeInTheDocument();
      });
    });

    it('should populate API key from settings', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const apiKeyInput = screen.getByLabelText(/api key/i);
        expect(apiKeyInput).toHaveValue('sk-or-v1-abc123');
      });
    });

    it('should show model selector with OpenRouter models', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/model/i)).toBeInTheDocument();
      });
    });

    it('should hide base URL field for OpenRouter', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.queryByLabelText(/base url/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Ollama settings', () => {
    beforeEach(() => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ settings: mockOllamaSettings }),
      });
    });

    it('should show base URL field when Ollama selected', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/base url/i)).toBeInTheDocument();
      });
    });

    it('should populate base URL from settings', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const baseUrlInput = screen.getByLabelText(/base url/i);
        expect(baseUrlInput).toHaveValue('http://localhost:11434');
      });
    });

    it('should hide API key field for Ollama', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.queryByLabelText(/api key/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('switching providers', () => {
    it('should show API key field when switching to OpenRouter', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ settings: mockOllamaSettings }),
      });

      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/ai provider/i)).toBeInTheDocument();
      });

      // Switch to OpenRouter
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/ai provider/i), {
          target: { value: 'openrouter' },
        });
      });

      await waitFor(() => {
        expect(screen.getByLabelText(/api key/i)).toBeInTheDocument();
      });
    });

    it('should show base URL field when switching to Ollama', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/ai provider/i)).toBeInTheDocument();
      });

      // Switch to Ollama
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/ai provider/i), {
          target: { value: 'ollama' },
        });
      });

      await waitFor(() => {
        expect(screen.getByLabelText(/base url/i)).toBeInTheDocument();
      });
    });
  });

  describe('saving settings', () => {
    it('should call save API on form submit', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
        });

      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('settings-form')).toBeInTheDocument();
      });

      // Submit form
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /save/i }));
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/v1/admin/settings'),
          expect.objectContaining({
            method: 'PUT',
          })
        );
      });
    });

    it('should show success message after save', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
        });

      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('settings-form')).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /save/i }));
      });

      await waitFor(() => {
        expect(screen.getByText(/settings saved/i)).toBeInTheDocument();
      });
    });

    it('should show error message on save failure', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ settings: mockOpenRouterSettings }),
        })
        .mockResolvedValueOnce({
          ok: false,
          json: () => Promise.resolve({ error: 'Invalid API key' }),
        });

      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByTestId('settings-form')).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /save/i }));
      });

      await waitFor(() => {
        expect(screen.getByText(/invalid api key/i)).toBeInTheDocument();
      });
    });
  });

  describe('system prompt', () => {
    it('should show system prompt textarea', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByLabelText(/system prompt/i)).toBeInTheDocument();
      });
    });

    it('should populate system prompt from settings', async () => {
      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        const promptTextarea = screen.getByLabelText(/system prompt/i);
        expect(promptTextarea).toHaveValue(
          'You are a helpful shopping assistant.'
        );
      });
    });
  });

  describe('error handling', () => {
    it('should show error when fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      render(<SettingsAdminPage {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText(/failed to load settings/i)).toBeInTheDocument();
      });
    });
  });
});
