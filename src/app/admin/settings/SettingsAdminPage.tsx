'use client';

/**
 * @fileoverview AI Settings Admin Page
 * Task 5.2: AI Settings Admin Page
 *
 * Admin UI to configure AI provider settings for a tenant.
 */

import { useState, useEffect, useCallback, type FormEvent } from 'react';
import type { TenantSettings, AIProvider } from '@/types';

/**
 * Props for SettingsAdminPage.
 */
export interface SettingsAdminPageProps {
  tenantId: string;
}

/**
 * Available AI providers.
 */
const AI_PROVIDERS: { value: AIProvider; label: string }[] = [
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'ollama', label: 'Ollama (Local)' },
];

/**
 * OpenRouter model options.
 */
const OPENROUTER_MODELS = [
  { value: 'anthropic/claude-3-haiku', label: 'Claude 3 Haiku' },
  { value: 'anthropic/claude-3-sonnet', label: 'Claude 3 Sonnet' },
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'meta-llama/llama-3.1-8b-instruct', label: 'Llama 3.1 8B' },
];

/**
 * Ollama model options.
 */
const OLLAMA_MODELS = [
  { value: 'llama3.2', label: 'Llama 3.2' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'phi3', label: 'Phi-3' },
];

/**
 * AI Settings Admin Page Component.
 */
export function SettingsAdminPage({ tenantId }: SettingsAdminPageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form state
  const [provider, setProvider] = useState<AIProvider>('openrouter');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');

  /**
   * Fetch settings from API.
   */
  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/v1/admin/settings?tenantId=${tenantId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch settings');
      }

      const data = await response.json();
      const settings: TenantSettings = data.settings;

      // Populate form
      setProvider(settings.aiProvider);
      setModel(settings.aiModel);
      setApiKey(settings.aiApiKey || '');
      setBaseUrl(settings.aiBaseUrl || '');
      setSystemPrompt(settings.systemPrompt || '');
    } catch (err) {
      setError('Failed to load settings');
      console.error('Fetch settings error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  /**
   * Handle form submission.
   */
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const payload: Partial<TenantSettings> = {
        tenantId,
        aiProvider: provider,
        aiModel: model,
        aiApiKey: provider === 'openrouter' ? apiKey : null,
        aiBaseUrl: provider === 'ollama' ? baseUrl : null,
        systemPrompt,
      };

      const response = await fetch(`/api/v1/admin/settings?tenantId=${tenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save settings');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Get model options based on provider
  const modelOptions = provider === 'openrouter' ? OPENROUTER_MODELS : OLLAMA_MODELS;

  // Loading state
  if (isLoading) {
    return (
      <div className="settings-admin" data-testid="settings-loading">
        <p>Loading settings...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="settings-admin settings-admin-error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="settings-admin" data-testid="settings-admin">
      <h1>AI Settings</h1>

      <form
        className="settings-form"
        data-testid="settings-form"
        onSubmit={handleSave}
      >
        {saveError && (
          <div className="save-error" role="alert">
            {saveError}
          </div>
        )}

        {saveSuccess && (
          <div className="save-success" role="status">
            Settings saved successfully!
          </div>
        )}

        {/* AI Provider */}
        <div className="form-field">
          <label htmlFor="provider">AI Provider</label>
          <select
            id="provider"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value as AIProvider);
              // Reset model when changing provider
              setModel(e.target.value === 'openrouter' ? OPENROUTER_MODELS[0].value : OLLAMA_MODELS[0].value);
            }}
          >
            {AI_PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Model Selection */}
        <div className="form-field">
          <label htmlFor="model">Model</label>
          <select
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {modelOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* OpenRouter: API Key */}
        {provider === 'openrouter' && (
          <div className="form-field">
            <label htmlFor="apiKey">API Key</label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
            />
          </div>
        )}

        {/* Ollama: Base URL */}
        {provider === 'ollama' && (
          <div className="form-field">
            <label htmlFor="baseUrl">Base URL</label>
            <input
              id="baseUrl"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:11434"
            />
          </div>
        )}

        {/* System Prompt */}
        <div className="form-field">
          <label htmlFor="systemPrompt">System Prompt</label>
          <textarea
            id="systemPrompt"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={5}
            placeholder="You are a helpful shopping assistant..."
          />
        </div>

        {/* Submit */}
        <button type="submit" className="save-btn">
          Save Settings
        </button>
      </form>
    </div>
  );
}
