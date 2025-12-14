'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useUIDensity, type UseUIDensityReturn, type UseUIDensityOptions } from '../hooks/useUIDensity';

// ==================== Context ====================

const UIDensityContext = createContext<UseUIDensityReturn | null>(null);

// ==================== Provider ====================

interface UIDensityProviderProps extends UseUIDensityOptions {
  children: ReactNode;
}

export function UIDensityProvider({ children, ...options }: UIDensityProviderProps) {
  const density = useUIDensity(options);

  return (
    <UIDensityContext.Provider value={density}>
      {children}
    </UIDensityContext.Provider>
  );
}

// ==================== Hook ====================

export function useUIDensityContext(): UseUIDensityReturn {
  const context = useContext(UIDensityContext);

  if (!context) {
    throw new Error('useUIDensityContext must be used within a UIDensityProvider');
  }

  return context;
}

// ==================== Optional Hook ====================

/**
 * Use this when you want to access density context but it's optional
 * Returns null if not within a provider
 */
export function useOptionalUIDensity(): UseUIDensityReturn | null {
  return useContext(UIDensityContext);
}
