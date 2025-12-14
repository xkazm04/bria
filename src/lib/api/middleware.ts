/**
 * API Middleware Wrappers
 *
 * Centralized error handling, validation, and client initialization
 * for Bria and FIBO API routes. Eliminates 90% boilerplate from routes.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getBriaClient, BriaClient } from '@/lib/bria/client';
import { getFiboClient, FiboClient } from '@/lib/fibo/client';

// ==================== Types ====================

export interface BriaHandlerContext {
  client: BriaClient;
  body: Record<string, unknown>;
  /** Extract base64 from data URL if present */
  extractBase64: (value: string) => string;
}

export interface FiboHandlerContext {
  client: FiboClient;
  body: Record<string, unknown>;
}

export type BriaHandler = (ctx: BriaHandlerContext) => Promise<NextResponse>;
export type FiboHandler = (ctx: FiboHandlerContext) => Promise<NextResponse>;

export interface MiddlewareOptions {
  /** Required fields that must be present in request body */
  requiredFields?: string[];
  /** Fields that should be extracted from base64 data URLs */
  base64Fields?: string[];
  /** Operation name for error logging */
  operationName: string;
}

// ==================== Utilities ====================

/**
 * Extract base64 data from data URL format
 */
export function extractBase64(value: string): string {
  if (!value) return value;
  return value.startsWith('data:')
    ? value.replace(/^data:image\/\w+;base64,/, '')
    : value;
}

/**
 * Create standardized error response
 */
function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Create standardized success response
 */
export function successResponse<T extends Record<string, unknown>>(data: T): NextResponse {
  return NextResponse.json({ success: true, ...data });
}

// ==================== Bria Middleware ====================

/**
 * Middleware wrapper for Bria API routes
 *
 * Handles:
 * - JSON parsing
 * - Client availability check
 * - Required field validation
 * - Base64 extraction from data URLs
 * - Error response formatting
 *
 * @example
 * ```ts
 * export const POST = withBriaClient({
 *   operationName: 'Remove background',
 *   requiredFields: ['image'],
 *   base64Fields: ['image'],
 * }, async ({ client, body }) => {
 *   const result = await client.removeBackground(body.image as string);
 *   return successResponse({ resultUrl: result.result_url, seed: result.seed });
 * });
 * ```
 */
export function withBriaClient(
  options: MiddlewareOptions,
  handler: BriaHandler
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const { requiredFields = [], base64Fields = [], operationName } = options;

    try {
      // Parse JSON body
      let body: Record<string, unknown>;
      try {
        body = await request.json();
      } catch {
        return errorResponse('Invalid JSON body', 400);
      }

      // Validate required fields
      for (const field of requiredFields) {
        if (!body[field]) {
          return errorResponse(`${capitalize(field)} is required`, 400);
        }
      }

      // Get client and check availability
      const client = getBriaClient();
      if (!client.isAvailable()) {
        return errorResponse('Bria API key not configured', 503);
      }

      // Extract base64 from data URLs for specified fields
      for (const field of base64Fields) {
        if (body[field] && typeof body[field] === 'string') {
          body[field] = extractBase64(body[field] as string);
        }
      }

      // Execute handler
      return await handler({ client, body, extractBase64 });

    } catch (error) {
      console.error(`[API] ${operationName} error:`, error);
      return errorResponse(
        error instanceof Error ? error.message : `Failed to ${operationName.toLowerCase()}`,
        500
      );
    }
  };
}

// ==================== FIBO Middleware ====================

/**
 * Middleware wrapper for FIBO API routes
 *
 * Handles:
 * - JSON parsing
 * - Client availability check
 * - Required field validation
 * - Error response formatting
 *
 * @example
 * ```ts
 * export const POST = withFiboClient({
 *   operationName: 'Generate image',
 *   requiredFields: ['prompt'],
 * }, async ({ client, body }) => {
 *   const result = await client.generate(body.prompt as string);
 *   return successResponse({ image: result.image, structuredPrompt: result.structured_prompt });
 * });
 * ```
 */
export function withFiboClient(
  options: MiddlewareOptions,
  handler: FiboHandler
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const { requiredFields = [], operationName } = options;

    try {
      // Parse JSON body
      let body: Record<string, unknown>;
      try {
        body = await request.json();
      } catch {
        return errorResponse('Invalid JSON body', 400);
      }

      // Validate required fields
      for (const field of requiredFields) {
        if (!body[field]) {
          return errorResponse(`${capitalize(field)} is required`, 400);
        }
      }

      // Get client and check availability
      const client = getFiboClient();
      if (!client.isAvailable()) {
        return errorResponse('FIBO API key not configured', 503);
      }

      // Execute handler
      return await handler({ client, body });

    } catch (error) {
      console.error(`[API] ${operationName} error:`, error);
      return errorResponse(
        error instanceof Error ? error.message : `Failed to ${operationName.toLowerCase()}`,
        500
      );
    }
  };
}

// ==================== Helpers ====================

function capitalize(str: string): string {
  // Convert camelCase or snake_case to readable format
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .trim()
    .replace(/^\w/, c => c.toUpperCase());
}
