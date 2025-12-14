'use client';

import React, { Component, type ReactNode } from 'react';
import { ApiOperationError, transformError } from '../lib/errors';
import { InlineErrorState } from './InlineErrorState';

interface OperationErrorBoundaryProps {
  /** Child content to wrap */
  children: ReactNode;
  /** Operation ID for error context */
  operationId: string;
  /** Callback when retry is clicked */
  onRetry?: () => void;
  /** Callback when error occurs */
  onError?: (error: ApiOperationError) => void;
  /** Custom fallback component */
  fallback?: (error: ApiOperationError, retry: () => void) => ReactNode;
  /** Additional CSS classes */
  className?: string;
}

interface OperationErrorBoundaryState {
  error: ApiOperationError | null;
}

/**
 * Error boundary wrapper for tool operations.
 * Catches errors and transforms them into user-friendly inline error states.
 */
export class OperationErrorBoundary extends Component<
  OperationErrorBoundaryProps,
  OperationErrorBoundaryState
> {
  constructor(props: OperationErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: unknown): OperationErrorBoundaryState {
    // This will be updated in componentDidCatch with proper transformation
    return { error: null };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo): void {
    const apiError = transformError(this.props.operationId, error);

    console.error(
      `[OperationErrorBoundary] ${this.props.operationId}:`,
      {
        error: apiError.toJSON(),
        componentStack: errorInfo.componentStack,
      }
    );

    this.setState({ error: apiError });
    this.props.onError?.(apiError);
  }

  handleRetry = (): void => {
    this.setState({ error: null });
    this.props.onRetry?.();
  };

  handleDismiss = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback, className } = this.props;

    if (error) {
      if (fallback) {
        return fallback(error, this.handleRetry);
      }

      return (
        <InlineErrorState
          error={error}
          onRetry={this.handleRetry}
          onDismiss={this.handleDismiss}
          className={className}
          data-testid={`error-boundary-${this.props.operationId}`}
        />
      );
    }

    return children;
  }
}

/**
 * HOC to wrap a component with operation error boundary
 */
export function withOperationErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  operationId: string
) {
  const displayName = WrappedComponent.displayName || WrappedComponent.name || 'Component';

  const ComponentWithErrorBoundary = (props: P & { onRetry?: () => void }) => {
    const { onRetry, ...rest } = props;
    return (
      <OperationErrorBoundary operationId={operationId} onRetry={onRetry}>
        <WrappedComponent {...(rest as P)} />
      </OperationErrorBoundary>
    );
  };

  ComponentWithErrorBoundary.displayName = `withOperationErrorBoundary(${displayName})`;

  return ComponentWithErrorBoundary;
}
