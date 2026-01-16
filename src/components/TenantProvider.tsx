'use client';

/**
 * @fileoverview TenantProvider
 * Task 4.1: TenantProvider and Routing
 *
 * React context provider for tenant state management.
 * Extracts tenant from URL query parameter and loads configuration.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import type { Tenant } from '@/types';

/**
 * Tenant context value shape.
 */
interface TenantContextValue {
  tenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Props for TenantProvider.
 */
interface TenantProviderProps {
  children: ReactNode;
  /** Function to fetch tenant by slug (dependency injection for testing) */
  getTenant?: (slug: string) => Promise<Tenant>;
}

const TenantContext = createContext<TenantContextValue | null>(null);

/**
 * Extracts the store slug from URL query parameters.
 */
function getStoreSlugFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('store');
}

/**
 * Provider component that manages tenant state.
 */
export function TenantProvider({ children, getTenant }: TenantProviderProps) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const slug = getStoreSlugFromUrl();

    if (!slug) {
      // No store parameter - show prompt
      setIsLoading(false);
      return;
    }

    if (!getTenant) {
      setError('Tenant service not configured');
      return;
    }

    setIsLoading(true);
    setError(null);

    getTenant(slug)
      .then((loadedTenant) => {
        setTenant(loadedTenant);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load store');
        setIsLoading(false);
      });
  }, [getTenant]);

  return (
    <TenantContext.Provider value={{ tenant, isLoading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

/**
 * Hook to access tenant context.
 * @throws Error if used outside TenantProvider
 */
export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);

  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }

  return context;
}
