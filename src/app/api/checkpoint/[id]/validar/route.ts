// API de Checkpoint - Validação

import { prisma } from "@/lib/db/client";
import { validarCheckpoint } from "@/lib/validacao/validador";
import { completarCheckpoint } from "@/lib/gamification/progression";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { usuarioId } = body;

    if (!usuarioId) {
      return NextResponse.json(
        { error: "usuarioId é obrigatório" },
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

    if (checkpoint.tipo !== "validacao") {
      return NextResponse.json(
        { error: "Checkpoint não é do tipo validação" },
        { status: 400 }
      );
    }

    const resultado = await validarCheckpoint(usuarioId, id);

    if (resultado.aprovado) {
      const resultadoCompleto = await completarCheckpoint(usuarioId, id);

      return NextResponse.json({
        aprovado: true,
        score: resultado.score,
        analise: resultado.analise,
        resultado: resultadoCompleto,
      });
    }

    return NextResponse.json({
      aprovado: false,
      score: resultado.score,
      analise: resultado.analise,
      recomendacoes: resultado.recomendacoes,
    });
  } catch (error: any) {
    console.error("Erro na validação:", error);
    return NextResponse.json(
      { error: "Erro na validação: " + error.message },
      { status: 500 }
    );
  }
}
