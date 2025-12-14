// API de Trilhas - Listar trilhas com progresso do usuário

import { prisma } from "@/lib/db/client";
import { NextRequest, NextResponse } from "next/server";
import type { TrilhaResumo } from "@/types/trilha";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const usuarioId = searchParams.get("usuarioId");

    if (!usuarioId) {
      return NextResponse.json(
        { error: "usuarioId é obrigatório" },
        { status: 400 }
      );
    }

    const trilhas = await prisma.trilha.findMany({
      orderBy: { ordem: "asc" },
    });

    const progressos = await prisma.progressoTrilha.findMany({
      where: { usuarioId },
    });

    const trilhasComProgresso: TrilhaResumo[] = trilhas.map((trilha) => {
      const progresso = progressos.find((p) => p.trilhaId === trilha.id);

      return {
        id: trilha.id,
        nome: trilha.nome,
        descricao: trilha.descricao,
        icone: trilha.icone,
        ordem: trilha.ordem,
        status: (progresso?.status || "bloqueado") as any,
        percentualCompleto: progresso?.percentualCompleto || 0,
        xpGanho: progresso?.xpGanho || 0,
        xpTotal: trilha.xpTotal,
      };
    });

    return NextResponse.json(trilhasComProgresso);
  } catch (error: any) {
    console.error("Erro ao buscar trilhas:", error);
    return NextResponse.json(
      { error: "Erro ao buscar trilhas: " + error.message },
      { status: 500 }
    );
  }
}
