import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { AnalisadorResiliencia } from "@/lib/resiliencia/analyzer";
import type { DadosCheckpoint } from "@/types/resiliencia";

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

    // Buscar todos os checkpoints concluídos do usuário
    const progressos = await prisma.progressoCheckpoint.findMany({
      where: {
        usuarioId,
        status: "concluido",
      },
      include: {
        checkpoint: true,
      },
    });

    console.log(`[Resiliencia] Total de checkpoints concluídos: ${progressos.length}`);
    console.log(`[Resiliencia] Checkpoints com dados coletados: ${progressos.filter(p => p.dadosColetadosJson).length}`);

    // Transformar dados para o formato esperado pelo analisador
    const dadosCheckpoints: DadosCheckpoint[] = progressos
      .filter((p) => p.dadosColetadosJson)
      .map((progresso) => {
        const dados = JSON.parse(progresso.dadosColetadosJson || "{}");
        console.log(`[Resiliencia] Checkpoint ${progresso.checkpoint.id}: ${Object.keys(dados).length} campos`);
        return {
          checkpointId: progresso.checkpoint.id,
          dados,
          concluidoEm: progresso.concluidoEm || new Date(),
        };
      });

    // Instanciar e executar o analisador
    const analisador = new AnalisadorResiliencia(dadosCheckpoints);
    const resultado = analisador.analisar();

    return NextResponse.json(resultado);
  } catch (error: any) {
    console.error("Erro ao analisar resiliência:", error);
    return NextResponse.json(
      { error: "Erro ao analisar resiliência: " + error.message },
      { status: 500 }
    );
  }
}
