export interface AssistantContext {
  recentCheckIns: Array<{ sleepHours: number | null; energy: string | null; focusMinutes: number; note: string | null; createdAt: string }>;
  recentMessages: Array<{ role: "user" | "assistant"; content: string }>;
  goals: Array<{ title: string; description: string | null; status: string }>;
  habits: Array<{ title: string; frequency: string; completedToday: boolean }>;
}

export interface AssistantProvider {
  generate(userMessage: string, context: AssistantContext): Promise<string | null>;
}

export interface OpenAiCompatibleProviderOptions {
  url: string;
  apiKey: string;
  model: string;
  timeoutMs?: number;
}

export function createOpenAiCompatibleProvider(
  options: OpenAiCompatibleProviderOptions
): AssistantProvider {
  const timeoutMs = options.timeoutMs ?? 8_000;

  return {
    async generate(userMessage, context) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(options.url, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${options.apiKey}`
          },
          body: JSON.stringify({
            model: options.model,
            messages: [
              {
                role: "system",
                content: "Você é um assistente de bem-estar. Ofereça orientação geral, sem diagnóstico, sem prescrição e sem substituir ajuda profissional. Seja breve, acolhedor e sugira passos pequenos e seguros."
              },
              {
                role: "user",
                content: JSON.stringify({ message: userMessage, context })
              }
            ],
            temperature: 0.2,
            max_tokens: 240
          }),
          signal: controller.signal
        });
        if (!response.ok) return null;
        const payload: unknown = await response.json();
        if (!payload || typeof payload !== "object" || !("choices" in payload) || !Array.isArray(payload.choices)) return null;
        const content = payload.choices[0]?.message?.content;
        return typeof content === "string" && content.trim() ? content.trim() : null;
      } catch {
        return null;
      } finally {
        clearTimeout(timeout);
      }
    }
  };
}
