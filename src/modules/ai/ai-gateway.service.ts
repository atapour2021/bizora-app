import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
}

interface ImageGenerationResponse {
  data?: Array<{ url?: string; b64_json?: string }>;
}

export interface AiUsageStats {
  totalRequests: number;
  aiRequests: number;
  fallbackRequests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

@Injectable()
export class AiGatewayService {
  private readonly logger = new Logger(AiGatewayService.name);
  private readonly usage: AiUsageStats = {
    totalRequests: 0,
    aiRequests: 0,
    fallbackRequests: 0,
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
  };

  constructor(private readonly config: ConfigService) {}

  getUsageStats(): AiUsageStats {
    return { ...this.usage };
  }

  async completeChat(
    systemPrompt: string,
    userPrompt: string,
    fallback: () => Promise<string>,
  ): Promise<{ reply: string; provider: 'ai' | 'rule-based' }> {
    this.usage.totalRequests += 1;
    const apiKey = this.config.get<string>('AI_API_KEY', '');
    const apiUrl = this.config.get<string>('AI_API_URL', '');
    const model = this.config.get<string>('AI_MODEL', 'gpt-4o-mini');
    const timeoutMs = Number(this.config.get<string>('AI_TIMEOUT_MS', '15000')) || 15000;

    if (!apiKey || !apiUrl || apiKey === 'your-api-key-here') {
      this.usage.fallbackRequests += 1;
      return { reply: await fallback(), provider: 'rule-based' };
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(`${apiUrl.replace(/\/+$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
          signal: controller.signal,
        });

        if (response.status >= 500 && attempt === 0) {
          continue;
        }
        if (!response.ok) {
          break;
        }

        const data = (await response.json()) as ChatCompletionResponse;
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          this.usage.aiRequests += 1;
          this.usage.promptTokens += data.usage?.prompt_tokens ?? 0;
          this.usage.completionTokens += data.usage?.completion_tokens ?? 0;
          this.usage.totalTokens += data.usage?.total_tokens ?? 0;
          return { reply: content, provider: 'ai' };
        }
        break;
      } catch {
        if (attempt === 0) continue;
      } finally {
        clearTimeout(timer);
      }
    }

    this.logger.warn('AI chat unavailable; using deterministic rule-based fallback.');
    this.usage.fallbackRequests += 1;
    return { reply: await fallback(), provider: 'rule-based' };
  }

  async generateImage(
    prompt: string,
  ): Promise<{ imageUrl: string; provider: 'ai' | 'fallback' }> {
    const apiKey = this.config.get<string>('AI_API_KEY', '');
    const apiUrl = this.config.get<string>('AI_API_URL', '');
    const model = this.config.get<string>('AI_PREVIEW_MODEL', 'gpt-image-2');
    const timeoutMs = Number(this.config.get<string>('AI_PREVIEW_TIMEOUT_MS', '60000')) || 60000;

    if (apiKey && apiUrl && apiKey !== 'your-api-key-here') {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(`${apiUrl.replace(/\/+$/, '')}/images/generations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({ model, prompt, size: '1024x1024' }),
          signal: controller.signal,
        });
        if (response.ok) {
          const data = (await response.json()) as ImageGenerationResponse;
          const first = data.data?.[0];
          if (first?.url) {
            return { imageUrl: first.url, provider: 'ai' };
          }
          if (first?.b64_json) {
            return { imageUrl: `data:image/png;base64,${first.b64_json}`, provider: 'ai' };
          }
        }
      } catch {
        this.logger.warn('Image generation failed or timed out; returning SVG preview.');
      } finally {
        clearTimeout(timer);
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5b4df7"/><stop offset="100%" stop-color="#7c6ff9"/></linearGradient></defs><rect width="600" height="400" rx="20" fill="url(#g)"/><text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Vazirmatn, sans-serif" font-size="24" font-weight="700">Bizora AI Studio</text><text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" fill="#e5e7eb" font-family="Vazirmatn, sans-serif" font-size="14">${prompt.slice(0, 48).replace(/[<>&]/g, '')}</text></svg>`;
    return {
      imageUrl: `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`,
      provider: 'fallback',
    };
  }
}
