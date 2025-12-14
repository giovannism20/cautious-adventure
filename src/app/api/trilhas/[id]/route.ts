// API de Trilha Individual - Detalhes com checkpoints

import { prisma } from "@/lib/db/client";
import { NextRequest, NextResponse } from "next/server";
import type { TrilhaCompleta, CheckpointDetalhado } from "@/types/trilha";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const usuarioId = searchParams.get("usuarioId");

    if (!usuarioId) {
      return NextResponse.json(
        { error: "usuarioId é obrigatório" },
        { status: 400 }
      );
    }

    const trilha = await prisma.trilha.findUnique({
      where: { id },
      include: {
        checkpoints: {
          orderBy: { ordem: "asc" },
        },
      },
    });

    if (!trilha) {
      return NextResponse.json({ error: "Trilha não encontrada" }, { status: 404 });
    }

    const progressoTrilha = await prisma.progressoTrilha.findUnique({
      where: {
        usuarioId_trilhaId: {
          usuarioId,
          trilhaId: id,
        },
      },
    });

    const progressosCheckpoints = await prisma.progressoCheckpoint.findMany({
      where: {
        usuarioId,
        checkpointId: { in: trilha.checkpoints.map((c) => c.id) },
      },
    });

    const checkpointsDetalhados: CheckpointDetalhado[] = trilha.checkpoints.map(
      (checkpoint) => {
        const progresso = progressosCheckpoints.find(
          (p) => p.checkpointId === checkpoint.id
        );

        return {
          id: checkpoint.id,
          nome: checkpoint.nome,
          descricao: checkpoint.descricao,
          ordem: checkpoint.ordem,
          tipo: checkpoint.tipo as any,
          xpRecompensa: checkpoint.xpRecompensa,
          status: progresso?.status as any || "bloqueado",
          config: JSON.parse(checkpoint.configJson),
          progresso: progresso
            ? {
                tentativas: progresso.tentativas,
                xpGanho: progresso.xpGanho,
                dadosColetados: progresso.dadosColetadosJson
                  ? JSON.parse(progresso.dadosColetadosJson)
                  : undefined,
              }
            : undefined,
        };
      }
    );

    const trilhaCompleta: TrilhaCompleta = {
      id: trilha.id,
      nome: trilha.nome,
      descricao: trilha.descricao,
      icone: trilha.icone,
      ordem: trilha.ordem,
      obrigatoria: trilha.obrigatoria,
      xpTotal: trilha.xpTotal,
      status: progressoTrilha?.status as any || "bloqueado",
      progresso: {
        checkpointsCompletos: progressoTrilha?.checkpointsCompletos || 0,
        checkpointsTotal: progressoTrilha?.checkpointsTotal || 0,
        percentual: progressoTrilha?.percentualCompleto || 0,
        xpGanho: progressoTrilha?.xpGanho || 0,
      },
      checkpoints: checkpointsDetalhados,
    };

    return NextResponse.json(trilhaCompleta);
  } catch (error: any) {
    console.error("Erro ao buscar trilha:", error);
    return NextResponse.json(
      { error: "Erro ao buscar trilha: " + error.message },
      { status: 500 }
    );
  }
}
