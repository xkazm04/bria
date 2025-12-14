/**
 * API Operation Error System
 *
 * Typed error classes and utilities for graceful API failure handling.
 * Transforms raw API errors into user-friendly, actionable error states.
 */

/**
 * Typed API operation error with user-friendly properties
 */
export class ApiOperationError extends Error {
  /** Unique identifier for the operation that failed */
  public readonly operationId: string;
  /** User-friendly message to display in UI */
  public readonly userMessage: string;
  /** Whether the operation can be retried */
  public readonly canRetry: boolean;
  /** Suggested delay before retry in milliseconds */
  public readonly retryDelay: number;
  /** HTTP status code if available */
  public readonly statusCode?: number;
  /** Original error for debugging */
  public readonly originalError?: unknown;
  /** Timestamp when error occurred */
  public readonly timestamp: number;

  constructor(options: ApiOperationErrorOptions) {
    super(options.userMessage || options.message || 'An operation failed');

    this.name = 'ApiOperationError';
    this.operationId = options.operationId;
    this.userMessage = options.userMessage || this.getDefaultUserMessage(options);
    this.canRetry = options.canRetry ?? this.isRetryable(options);
    this.retryDelay = options.retryDelay ?? this.getDefaultRetryDelay(options);
    this.statusCode = options.statusCode;
    this.originalError = options.originalError;
    this.timestamp = Date.now();

    // Maintain proper prototype chain
    Object.setPrototypeOf(this, ApiOperationError.prototype);
  }

  private getDefaultUserMessage(options: ApiOperationErrorOptions): string {
    const operationName = getOperationDisplayName(options.operationId);

    if (options.statusCode) {
      switch (options.statusCode) {
        case 400:
          return `Invalid request for ${operationName}. Please check your inputs.`;
        case 401:
        case 403:
          return `Authentication required for ${operationName}.`;
        case 404:
          return `Resource not found for ${operationName}.`;
        case 408:
          return `${operationName} timed out. Please try again.`;
        case 413:
          return `Image too large for ${operationName}. Try a smaller image.`;
        case 429:
          return `Too many requests. Please wait a moment before trying ${operationName} again.`;
        case 500:
        case 502:
        case 503:
          return `${operationName} service is temporarily unavailable. Please try again.`;
        default:
          if (options.statusCode >= 500) {
            return `Server error during ${operationName}. Please try again later.`;
          }
          return `${operationName} failed. Please try again.`;
      }
    }

    return `${operationName} failed. Please try again.`;
  }

  private isRetryable(options: ApiOperationErrorOptions): boolean {
    if (options.statusCode) {
      // Client errors (except timeout and rate limit) are not retryable
      if (options.statusCode >= 400 && options.statusCode < 500) {
        return [408, 429].includes(options.statusCode);
      }
      // Server errors are generally retryable
      return options.statusCode >= 500;
    }
    // Network errors are generally retryable
    return true;
  }

  private getDefaultRetryDelay(options: ApiOperationErrorOptions): number {
    if (options.statusCode === 429) {
      return 5000; // Rate limit: wait 5 seconds
    }
    if (options.statusCode && options.statusCode >= 500) {
      return 2000; // Server error: wait 2 seconds
    }
    return 1000; // Default: wait 1 second
  }

  /**
   * Convert to a plain object for serialization
   */
  toJSON(): ApiOperationErrorJson {
    return {
      name: this.name,
      operationId: this.operationId,
      userMessage: this.userMessage,
      canRetry: this.canRetry,
      retryDelay: this.retryDelay,
      statusCode: this.statusCode,
      timestamp: this.timestamp,
      message: this.message,
    };
  }
}

export interface ApiOperationErrorOptions {
  /** Unique identifier for the operation */
  operationId: string;
  /** Technical error message */
  message?: string;
  /** User-friendly message (auto-generated if not provided) */
  userMessage?: string;
  /** HTTP status code */
  statusCode?: number;
  /** Whether operation can be retried (auto-determined if not provided) */
  canRetry?: boolean;
  /** Retry delay in ms (auto-determined if not provided) */
  retryDelay?: number;
  /** Original error object */
  originalError?: unknown;
}

export interface ApiOperationErrorJson {
  name: string;
  operationId: string;
  userMessage: string;
  canRetry: boolean;
  retryDelay: number;
  statusCode?: number;
  timestamp: number;
  message: string;
}

/**
 * Operation ID to user-friendly display name mapping
 */
const OPERATION_DISPLAY_NAMES: Record<string, string> = {
  // Bria operations
  'bria.blur': 'Background Blur',
  'bria.remove-bg': 'Background Removal',
  'bria.enhance': 'Image Enhancement',
  'bria.expand': 'Canvas Expansion',
  'bria.erase': 'Object Erase',
  'bria.gen-fill': 'Generative Fill',

  // FIBO operations
  'fibo.generate': 'Image Generation',
  'fibo.inspire': 'Style Inspiration',
  'fibo.refine': 'Image Refinement',
  'fibo.structured-prompt': 'Prompt Analysis',

  // Tool operations
  aperture: 'Aperture Adjustment',
  focus: 'Focus Adjustment',
  contrast: 'Contrast Enhancement',
  erase: 'Erase Object',
  blend: 'Blend Content',
  expand: 'Expand Canvas',
  'remove-bg': 'Background Removal',
  enhance: 'Image Enhancement',
  'gen-fill': 'Generative Fill',

  // AI operations
  'ai.analyze-camera': 'Camera Analysis',
  'ai.blend-prompt': 'Blend Prompt Generation',
  'ai.product-photographer': 'Product Photography',
  'ai.scene-director': 'Scene Direction',
  'ai.cleanup-wizard': 'Cleanup Wizard',
  'ai.mood-transformer': 'Mood Transformation',
  'ai.variations': 'Image Variations',

  // Canvas operations
  'canvas.transfer': 'Canvas Transfer',
  'canvas.composite': 'Canvas Composite',
};

/**
 * Get a user-friendly display name for an operation ID
 */
export function getOperationDisplayName(operationId: string): string {
  return OPERATION_DISPLAY_NAMES[operationId] || formatOperationId(operationId);
}

/**
 * Format an operation ID into a readable string
 */
function formatOperationId(operationId: string): string {
  return operationId
    .split(/[._-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Error state for UI components
 */
export interface ErrorState {
  /** Whether there is an error */
  hasError: boolean;
  /** The error if present */
  error: ApiOperationError | null;
  /** Clear the error state */
  clearError: () => void;
  /** Retry the failed operation */
  retry: () => void;
}

/**
 * Transform any error into an ApiOperationError
 */
export function transformError(
  operationId: string,
  error: unknown,
  statusCode?: number
): ApiOperationError {
  // Already an ApiOperationError
  if (error instanceof ApiOperationError) {
    return error;
  }

  // Standard Error
  if (error instanceof Error) {
    return new ApiOperationError({
      operationId,
      message: error.message,
      statusCode,
      originalError: error,
    });
  }

  // API response with error field
  if (
    typeof error === 'object' &&
    error !== null &&
    'error' in error &&
    typeof (error as { error: unknown }).error === 'string'
  ) {
    return new ApiOperationError({
      operationId,
      message: (error as { error: string }).error,
      statusCode,
      originalError: error,
    });
  }

  // String error
  if (typeof error === 'string') {
    return new ApiOperationError({
      operationId,
      message: error,
      statusCode,
      originalError: error,
    });
  }

  // Unknown error type
  return new ApiOperationError({
    operationId,
    message: 'An unknown error occurred',
    statusCode,
    originalError: error,
  });
}

/**
 * Check if an error is an ApiOperationError
 */
export function isApiOperationError(error: unknown): error is ApiOperationError {
  return error instanceof ApiOperationError;
}

/**
 * Create an error for validation failures
 */
export function createValidationError(
  operationId: string,
  message: string
): ApiOperationError {
  return new ApiOperationError({
    operationId,
    userMessage: message,
    canRetry: false,
    statusCode: 400,
  });
}

/**
 * Create an error for network failures
 */
export function createNetworkError(operationId: string): ApiOperationError {
  return new ApiOperationError({
    operationId,
    userMessage: `Network error during ${getOperationDisplayName(operationId)}. Check your connection and try again.`,
    canRetry: true,
    retryDelay: 2000,
  });
}

/**
 * Create an error for timeout
 */
export function createTimeoutError(operationId: string): ApiOperationError {
  return new ApiOperationError({
    operationId,
    userMessage: `${getOperationDisplayName(operationId)} is taking longer than expected. Please try again.`,
    canRetry: true,
    retryDelay: 1000,
    statusCode: 408,
  });
}
