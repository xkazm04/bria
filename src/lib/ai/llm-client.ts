/**
 * LLM Client for AI Features
 * 
 * Provides text generation capabilities using Anthropic Claude API
 */

import type { LLMMessage, LLMResponse } from './types';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class LLMClient {
  private apiKey: string;
  private baseUrl: string;
  private model: string;

  constructor(options?: {
    apiKey?: string;
    baseUrl?: string;
    model?: string;
  }) {
    this.apiKey = options?.apiKey || process.env.ANTHROPIC_API_KEY || '';
    this.baseUrl = options?.baseUrl || 'https://api.anthropic.com';
    this.model = options?.model || 'claude-haiku-4-5';
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  async chat(messages: LLMMessage[]): Promise<LLMResponse> {
    // Extract system message and convert to Anthropic format
    const systemMessage = messages.find(m => m.role === 'system');
    const anthropicMessages: AnthropicMessage[] = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const response = await fetch(`${this.baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        system: systemMessage?.content || undefined,
        messages: anthropicMessages,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    
    // Extract text from content blocks
    const textContent = data.content
      ?.filter((block: { type: string }) => block.type === 'text')
      .map((block: { text: string }) => block.text)
      .join('') || '';

    return {
      content: textContent,
      usage: data.usage ? {
        promptTokens: data.usage.input_tokens,
        completionTokens: data.usage.output_tokens,
        totalTokens: data.usage.input_tokens + data.usage.output_tokens,
      } : undefined,
    };
  }

  async generateJSON<T>(
    systemPrompt: string,
    userPrompt: string
  ): Promise<T> {
    const messages: LLMMessage[] = [
      {
        role: 'system',
        content: `${systemPrompt}\n\nYou must respond with valid JSON only. No markdown, no explanations, just pure JSON.`,
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ];

    const response = await this.chat(messages);
    
    // Clean the response - remove markdown code blocks if present
    let jsonStr = response.content.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    try {
      return JSON.parse(jsonStr) as T;
    } catch {
      console.error('[LLM] Failed to parse JSON:', jsonStr);
      throw new Error('Failed to parse LLM response as JSON');
    }
  }

  async analyze(prompt: string): Promise<string> {
    const messages: LLMMessage[] = [
      {
        role: 'system',
        content: 'You are an expert image generation assistant. Provide concise, actionable analysis.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ];

    const response = await this.chat(messages);
    return response.content;
  }
}

// Singleton instance
let instance: LLMClient | null = null;

export function getLLMClient(): LLMClient {
  if (!instance) {
    instance = new LLMClient();
  }
  return instance;
}






