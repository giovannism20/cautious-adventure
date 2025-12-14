// API de Dashboard - Estatísticas e progresso do usuário

import { prisma } from "@/lib/db/client";
import { obterNivelPorXP, calcularProgressoNivel } from "@/lib/gamification/xp-manager";
import { NextRequest, NextResponse } from "next/server";
import type { DashboardData } from "@/types/gamificacao";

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

    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: {
        progressoTrilhas: {
          include: { trilha: true },
        },
        conquistas: {
          include: { conquista: true },
          orderBy: { desbloqueadaEm: "desc" },
          take: 5,
        },
        historicoXP: {
          orderBy: { criadoEm: "desc" },
          take: 10,
        },
        eligibilidades: {
          include: { programa: true },
        },
      },
    });

    if (!usuario) {
      return NextResponse.json(
        { error: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    const totalCheckpoints = await prisma.checkpoint.count();
    const checkpointsCompletos = await prisma.progressoCheckpoint.count({
      where: {
        usuarioId,
        status: "concluido",
      },
    });

    const totalTrilhas = await prisma.trilha.count();
    const trilhasCompletas = usuario.progressoTrilhas.filter(
      (p) => p.status === "concluido"
    ).length;

    const nivelAtual = obterNivelPorXP(usuario.xpTotal);
    const progressoNivel = calcularProgressoNivel(usuario.xpTotal, nivelAtual);

    const validacoes = await prisma.validacaoCheckpoint.findMany({
      where: { usuarioId },
    });

    const scoreGlobal =
      validacoes.length > 0
        ? Math.round(
            validacoes.reduce((acc, v) => acc + v.scoreConformidade, 0) /
              validacoes.length
          )
        : 0;

    const dashboard: DashboardData = {
      usuario: {
        nome: usuario.nome,
        nivel: usuario.nivel,
        titulo: usuario.tituloAtual,
        xpTotal: usuario.xpTotal,
        proximoNivel: {
          nivel: nivelAtual.nivel + 1,
          xpFaltam: progressoNivel.faltam,
          percentual: progressoNivel.percentual,
        },
      },
      progresso: {
        checkpoints: {
          completos: checkpointsCompletos,
          total: totalCheckpoints,
          percentual: (checkpointsCompletos / totalCheckpoints) * 100,
        },
        trilhas: {
          completas: trilhasCompletas,
          total: totalTrilhas,
          percentual: (trilhasCompletas / totalTrilhas) * 100,
        },
      },
      conformidade: {
        scoreGlobal,
        eligibilidades: usuario.eligibilidades.map((e) => ({
          programa: e.programa.sigla,
          status: e.status,
          score: e.scoreConformidade,
        })),
      },
      conquistas: {
        total: await prisma.conquistaUsuario.count({ where: { usuarioId } }),
        recentes: usuario.conquistas.map((c) => ({
          nome: c.conquista.nome,
          icone: c.conquista.icone,
          raridade: c.conquista.raridade,
          desbloqueadaEm: c.desbloqueadaEm,
        })),
      },
      historicoXP: usuario.historicoXP.map((h) => ({
        ...h,
        checkpointId: h.checkpointId || undefined,
        conquistaId: h.conquistaId || undefined,
      })),
    };

    return NextResponse.json(dashboard);
  } catch (error: any) {
    console.error("Erro ao buscar dashboard:", error);
    return NextResponse.json(
      { error: "Erro ao buscar dashboard: " + error.message },
      { status: 500 }
    );
  }
}
