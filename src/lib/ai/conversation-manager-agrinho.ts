// Conversation Manager para Agrinho - Checkpoints

import { openai } from "./openai";
import { prisma } from "@/lib/db/client";
import { PROMPT_SISTEMA_COLETA_CONVERSACIONAL } from "./prompts-conab";
import type { ConfigCheckpoint } from "@/types/trilha";

export class ConversationManagerAgrinho {
  private sessaoId: string;
  private checkpointId: string;
  private checkpoint: any;

  constructor(sessaoId: string, checkpointId: string, checkpoint: any) {
    this.sessaoId = sessaoId;
    this.checkpointId = checkpointId;
    this.checkpoint = checkpoint;
  }

  async processarMensagem(mensagemUsuario: string): Promise<{
    mensagem: string;
    checkpointCompleto: boolean;
    dadosColetados?: Record<string, any>;
    tokensUsados: number;
  }> {
    const sessao = await prisma.sessao.findUnique({
      where: { id: this.sessaoId },
      include: { mensagens: true },
    });

    if (!sessao) {
      throw new Error("Sessão não encontrada");
    }

    const progresso = await prisma.progressoCheckpoint.findUnique({
      where: {
        usuarioId_checkpointId: {
          usuarioId: sessao.usuarioId,
          checkpointId: this.checkpointId,
        },
      },
    });

    const dadosJaColetados = progresso?.dadosColetadosJson
      ? JSON.parse(progresso.dadosColetadosJson)
      : {};

    const config: ConfigCheckpoint = JSON.parse(this.checkpoint.configJson);
    const isInicio = mensagemUsuario === "__iniciar__";

    const systemPrompt = isInicio
      ? this.construirSystemPromptInicial(config)
      : this.construirSystemPrompt(config, dadosJaColetados);

    const chatMessages = sessao.mensagens
      .filter((m) => m.checkpointId === this.checkpointId)
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.conteudo,
      }));

    if (!isInicio) {
      chatMessages.push({
        role: "user",
        content: mensagemUsuario,
      });
    }

    const tools = this.construirTools(config);

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: systemPrompt },
        ...chatMessages,
        ...(isInicio ? [{ role: "user" as const, content: "Vamos começar!" }] : [])
      ],
      tools: isInicio ? [] : tools,
      temperature: 0.7,
      max_tokens: 500,
    });

    const assistantMessage = completion.choices[0].message;
    const tokensUsed = completion.usage?.total_tokens || 0;

    let novosDados: Record<string, any> = {};
    if (assistantMessage.tool_calls) {
      for (const toolCall of assistantMessage.tool_calls) {
        if (toolCall.type === "function" && toolCall.function) {
          const args = JSON.parse(toolCall.function.arguments);
          novosDados = { ...novosDados, ...args };
        }
      }
    }

    if (Object.keys(novosDados).length > 0) {
      const dadosAtualizados = { ...dadosJaColetados, ...novosDados };
      await prisma.progressoCheckpoint.update({
        where: {
          usuarioId_checkpointId: {
            usuarioId: sessao.usuarioId,
            checkpointId: this.checkpointId,
          },
        },
        data: {
          dadosColetadosJson: JSON.stringify(dadosAtualizados),
        },
      });
    }

    const completo = this.verificarCheckpointCompleto(
      config,
      { ...dadosJaColetados, ...novosDados }
    );

    let mensagemFinal = assistantMessage.content || "";

    if (completo) {
      mensagemFinal += `\n\n🎉 Checkpoint completado! +${this.checkpoint.xpRecompensa} XP`;
    }

    return {
      mensagem: mensagemFinal,
      checkpointCompleto: completo,
      dadosColetados: completo ? { ...dadosJaColetados, ...novosDados } : undefined,
      tokensUsados: tokensUsed,
    };
  }

  private construirSystemPromptInicial(config: ConfigCheckpoint): string {
    const contextoCampos = config.coleta
      ? `\nFIELDS TO COLLECT:\n${JSON.stringify(config.coleta.campos, null, 2)}`
      : "";

    return `
${PROMPT_SISTEMA_COLETA_CONVERSACIONAL}

CURRENT CHECKPOINT: ${this.checkpoint.nome}
DESCRIPTION: ${this.checkpoint.descricao}
TYPE: ${this.checkpoint.tipo}
XP REWARD: ${this.checkpoint.xpRecompensa}
${contextoCampos}

FIRST MESSAGE INSTRUCTIONS:
- Brief introduction as Agrinho 🌾
- Ask directly for the first required information
- Be direct and objective - no asking if user is ready
- Use friendly, rural-appropriate language
- Your message MUST contain a direct question requesting the first necessary information

Example format:
"Olá! Sou o Agrinho 🌾

Para completar [checkpoint name], preciso de [information]. [Direct question]?"
`;
  }

  private construirSystemPrompt(
    config: ConfigCheckpoint,
    dadosJaColetados: Record<string, any>
  ): string {
    const contextoCampos = config.coleta
      ? `\nCAMPOS A COLETAR:\n${JSON.stringify(config.coleta.campos, null, 2)}`
      : "";

    const contextoDados =
      Object.keys(dadosJaColetados).length > 0
        ? `\nDADOS JÁ COLETADOS:\n${JSON.stringify(dadosJaColetados, null, 2)}`
        : "";

    return `
${PROMPT_SISTEMA_COLETA_CONVERSACIONAL}

CHECKPOINT ATUAL: ${this.checkpoint.nome}
DESCRIÇÃO: ${this.checkpoint.descricao}
TIPO: ${this.checkpoint.tipo}
XP RECOMPENSA: ${this.checkpoint.xpRecompensa}
${contextoCampos}
${contextoDados}

OBJETIVO: Coletar todas as informações necessárias de forma conversacional e amigável.
`;
  }

  private construirTools(config: ConfigCheckpoint): any[] {
    if (!config.coleta) return [];

    const properties: Record<string, any> = {};
    const required: string[] = [];

    for (const campo of config.coleta.campos) {
      properties[campo.id] = {
        type: campo.tipo === "number" ? "number" : "string",
        description: campo.label,
      };

      if (campo.obrigatorio) {
        required.push(campo.id);
      }

      if (campo.opcoes) {
        properties[campo.id].enum = campo.opcoes;
      }
    }

    return [
      {
        type: "function",
        function: {
          name: "extrair_dados_checkpoint",
          description: "Extrai dados fornecidos pelo usuário",
          parameters: {
            type: "object",
            properties,
            required,
          },
        },
      },
    ];
  }

  private verificarCheckpointCompleto(
    config: ConfigCheckpoint,
    dadosColetados: Record<string, any>
  ): boolean {
    if (!config.coleta) return true;

    const camposObrigatorios = config.coleta.campos
      .filter((c) => c.obrigatorio)
      .map((c) => c.id);

    return camposObrigatorios.every(
      (campo) =>
        dadosColetados[campo] !== undefined &&
        dadosColetados[campo] !== null &&
        dadosColetados[campo] !== ""
    );
  }
}
