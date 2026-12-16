import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

@Injectable()
export class AiGatewayService {
  private readonly logger = new Logger(AiGatewayService.name);

  constructor(private readonly config: ConfigService) {}

  async completeChat(
    systemPrompt: string,
    userPrompt: string,
    fallback: () => Promise<string>,
  ): Promise<{ reply: string; provider: 'ai' | 'rule-based' }> {
    const apiKey = this.config.get<string>('AI_API_KEY', '');
    const apiUrl = this.config.get<string>('AI_API_URL', '');
    const model = this.config.get<string>('AI_MODEL', 'gpt-4o-mini');
    const timeoutMs = Number(this.config.get<string>('AI_TIMEOUT_MS', '15000')) || 15000;

    if (!apiKey || !apiUrl || apiKey === 'your-api-key-here') {
      return { reply: await fallback(), provider: 'rule-based' };
    }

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

      if (!response.ok) {
        this.logger.warn(`AI API responded ${response.status}; falling back to rule-based engine.`);
        return { reply: await fallback(), provider: 'rule-based' };
      }

      const data = (await response.json()) as ChatCompletionResponse;
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        return { reply: await fallback(), provider: 'rule-based' };
      }
      return { reply: content, provider: 'ai' };
    } catch {
      this.logger.warn('AI API request failed or timed out; falling back to rule-based engine.');
      return { reply: await fallback(), provider: 'rule-based' };
    } finally {
      clearTimeout(timer);
    }
  }
}
