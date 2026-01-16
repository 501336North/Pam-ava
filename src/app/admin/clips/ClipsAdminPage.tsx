'use client';

/**
 * @fileoverview Video Clips Admin Page
 * Task 5.1: Video Clips Admin Page
 *
 * Admin UI to upload and manage video clips for a tenant.
 */

import { useState, useEffect, useCallback, type FormEvent } from 'react';
import type { VideoClip } from '@/types';

/**
 * Props for ClipsAdminPage.
 */
export interface ClipsAdminPageProps {
  tenantId: string;
}

/**
 * Video Clips Admin Page Component.
 */
export function ClipsAdminPage({ tenantId }: ClipsAdminPageProps) {
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Form state
  const [triggerKey, setTriggerKey] = useState('');
  const [label, setLabel] = useState('');
  const [file, setFile] = useState<File | null>(null);

  /**
   * Fetch clips from API.
   */
  const fetchClips = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/v1/admin/clips?tenantId=${tenantId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch clips');
      }

      const data = await response.json();
      setClips(data.clips || []);
    } catch (err) {
      setError('Failed to load clips');
      console.error('Fetch clips error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  /**
   * Handle form submission for upload.
   */
  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('tenantId', tenantId);
      formData.append('triggerKey', triggerKey);
      formData.append('label', label);
      if (file) {
        formData.append('file', file);
      }

      const response = await fetch('/api/v1/admin/clips', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
      }

      // Reset form and refresh list
      setTriggerKey('');
      setLabel('');
      setFile(null);
      await fetchClips();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  /**
   * Handle clip deletion.
   */
  const handleDelete = async (clipId: string) => {
    try {
      const response = await fetch(`/api/v1/admin/clips/${clipId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to delete clip');
      }

      // Refresh list
      await fetchClips();
    } catch (err) {
      console.error('Delete clip error:', err);
    }
  };

  // Fetch clips on mount
  useEffect(() => {
    fetchClips();
  }, [fetchClips]);

  // Loading state
  if (isLoading) {
    return (
      <div className="clips-admin" data-testid="clips-loading">
        <p>Loading clips...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="clips-admin clips-admin-error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="clips-admin" data-testid="clips-admin">
      <h1>Video Clips</h1>

      {/* Upload Form */}
      <form
        className="upload-form"
        data-testid="upload-form"
        onSubmit={handleUpload}
      >
        <h2>Upload New Clip</h2>

        {uploadError && (
          <div className="upload-error" role="alert">
            {uploadError}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="triggerKey">Trigger Key</label>
          <input
            id="triggerKey"
            type="text"
            value={triggerKey}
            onChange={(e) => setTriggerKey(e.target.value)}
            placeholder="e.g., greeting, products, farewell"
          />
        </div>

        <div className="form-field">
          <label htmlFor="label">Label</label>
          <input
            id="label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g., Welcome Message"
          />
        </div>

        <div className="form-field">
          <label htmlFor="file">Video File</label>
          <input
            id="file"
            type="file"
            accept="video/*"
            data-testid="file-input"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>

        <button type="submit" className="upload-btn">
          Upload
        </button>
      </form>

      {/* Clips List */}
      <div className="clips-list">
        <h2>Existing Clips</h2>

        {clips.length === 0 ? (
          <p className="no-clips">No clips found. Upload your first clip above.</p>
        ) : (
          <table className="clips-table">
            <thead>
              <tr>
                <th>Label</th>
                <th>Trigger Key</th>
                <th>URL</th>
                <th>Default</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clips.map((clip) => (
                <tr key={clip.id} data-testid={`clip-row-${clip.id}`}>
                  <td>{clip.label}</td>
                  <td>{clip.triggerKey}</td>
                  <td className="url-cell">{clip.url}</td>
                  <td>{clip.isDefault ? 'Yes' : 'No'}</td>
                  <td>
                    <button
                      type="button"
                      className="delete-btn"
                      data-testid={`delete-clip-${clip.id}`}
                      onClick={() => handleDelete(clip.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
