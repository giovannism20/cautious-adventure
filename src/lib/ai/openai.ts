import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY não está configurada nas variáveis de ambiente");
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Configurações dos modelos
export const MODELS = {
  CONVERSATION: "gpt-4-turbo-preview", // Para conversação e coleta
  ANALYSIS: "gpt-4-turbo-preview", // Para análise de risco (suporta JSON mode)
} as const;

export const MODEL_CONFIG = {
  CONVERSATION: {
    model: MODELS.CONVERSATION,
    temperature: 0.7,
    max_tokens: 500,
  },
  ANALYSIS: {
    model: MODELS.ANALYSIS,
    temperature: 0.2,
    max_tokens: 2000,
  },
} as const;

// Função auxiliar para retry com backoff exponencial
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Se for erro de rate limit, aguarda mais tempo
      if (error instanceof OpenAI.APIError && error.status === 429) {
        const delay = initialDelay * Math.pow(2, i);
        console.log(`Rate limit atingido. Aguardando ${delay}ms antes de tentar novamente...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      // Para outros erros de API, não tenta novamente
      if (error instanceof OpenAI.APIError) {
        throw error;
      }

      // Para erros de rede, tenta novamente
      const delay = initialDelay * Math.pow(2, i);
      console.log(`Erro na requisição. Tentativa ${i + 1}/${maxRetries}. Aguardando ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError!;
}

// Função para contar tokens (estimativa simples)
export function estimateTokens(text: string): number {
  // Estimativa simples: ~4 caracteres por token
  return Math.ceil(text.length / 4);
}

// Função para truncar mensagens se exceder limite de tokens
export function truncateMessages(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  maxTokens = 8000
): OpenAI.Chat.ChatCompletionMessageParam[] {
  let totalTokens = 0;
  const truncated: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  // Mantém o system message sempre
  const systemMessage = messages.find(m => m.role === "system");
  if (systemMessage) {
    truncated.push(systemMessage);
    totalTokens += estimateTokens(JSON.stringify(systemMessage));
  }

  // Adiciona mensagens mais recentes primeiro
  const otherMessages = messages.filter(m => m.role !== "system").reverse();

  for (const message of otherMessages) {
    const messageTokens = estimateTokens(JSON.stringify(message));

    if (totalTokens + messageTokens > maxTokens) {
      break;
    }

    truncated.unshift(message);
    totalTokens += messageTokens;
  }

  // Se tem system message, garante que está no início
  if (systemMessage && truncated[0]?.role !== "system") {
    return [systemMessage, ...truncated.filter(m => m.role !== "system")];
  }

  return truncated;
}
