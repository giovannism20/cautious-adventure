// API de Checkpoint - Interação conversacional

import { prisma } from "@/lib/db/client";
import { ConversationManagerAgrinho } from "@/lib/ai/conversation-manager-agrinho";
import { completarCheckpoint } from "@/lib/gamification/progression";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { usuarioId, mensagem, sessaoId } = body;

    if (!usuarioId || !mensagem || !sessaoId) {
      return NextResponse.json(
        { error: "usuarioId, mensagem e sessaoId são obrigatórios" },
        { status: 400 }
      );
    }

    const checkpoint = await prisma.checkpoint.findUnique({
      where: { id },
    });

    if (!checkpoint) {
      return NextResponse.json(
        { error: "Checkpoint não encontrado" },
        { status: 404 }
      );
    }

    const progresso = await prisma.progressoCheckpoint.findUnique({
      where: {
        usuarioId_checkpointId: {
          usuarioId,
          checkpointId: id,
        },
      },
    });

    if (progresso?.status === "bloqueado") {
      return NextResponse.json(
        { error: "Checkpoint ainda não desbloqueado" },
        { status: 403 }
      );
    }

    if (progresso?.status === "desbloqueado") {
      await prisma.progressoCheckpoint.update({
        where: {
          usuarioId_checkpointId: {
            usuarioId,
            checkpointId: id,
          },
        },
        data: {
          status: "em_progresso",
          iniciadoEm: new Date(),
        },
      });
    }

    await prisma.sessao.upsert({
      where: { id: sessaoId },
      create: {
        id: sessaoId,
        usuarioId,
        checkpointAtual: id,
        status: "ativa",
      },
      update: {
        checkpointAtual: id,
        ultimaAtividadeEm: new Date(),
      },
    });

    const isInitMessage = mensagem === "__iniciar__";

    if (!isInitMessage) {
      await prisma.mensagem.create({
        data: {
          sessaoId,
          role: "user",
          conteudo: mensagem,
          checkpointId: id,
        },
      });
    }

    const conversationManager = new ConversationManagerAgrinho(
      sessaoId,
      id,
      checkpoint
    );

    const resposta = await conversationManager.processarMensagem(mensagem);

    await prisma.mensagem.create({
      data: {
        sessaoId,
        role: "assistant",
        conteudo: resposta.mensagem,
        checkpointId: id,
        tokensUsados: resposta.tokensUsados,
      },
    });

    if (resposta.checkpointCompleto) {
      const resultado = await completarCheckpoint(
        usuarioId,
        id,
        resposta.dadosColetados
      );

      return NextResponse.json({
        mensagem: resposta.mensagem,
        checkpointCompleto: true,
        resultado,
      });
    }

    return NextResponse.json({
      mensagem: resposta.mensagem,
      checkpointCompleto: false,
    });
  } catch (error: any) {
    console.error("Erro na interação:", error);
    return NextResponse.json(
      { error: "Erro na interação: " + error.message },
      { status: 500 }
    );
  }
}
