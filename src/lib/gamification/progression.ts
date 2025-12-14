// Sistema de Progressão de Trilhas e Checkpoints

import { prisma } from "@/lib/db/client";
import { adicionarXP } from "./xp-manager";
import { verificarConquistas } from "./conquistas";
import type { ResultadoCheckpoint } from "@/types/trilha";

// ============================================
// Verificar Desbloqueio de Checkpoint
// ============================================

export async function verificarDesbloqueioCheckpoint(
  usuarioId: string,
  checkpointId: string
): Promise<{ desbloqueado: boolean; motivo?: string }> {
  const checkpoint = await prisma.checkpoint.findUnique({
    where: { id: checkpointId },
  });

  if (!checkpoint) {
    return { desbloqueado: false, motivo: "Checkpoint não encontrado" };
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
  });

  if (!usuario) {
    return { desbloqueado: false, motivo: "Usuário não encontrado" };
  }

  if (checkpoint.checkpointPreRequisitoId) {
    const progressoPreRequisito = await prisma.progressoCheckpoint.findUnique({
      where: {
        usuarioId_checkpointId: {
          usuarioId,
          checkpointId: checkpoint.checkpointPreRequisitoId,
        },
      },
    });

    if (progressoPreRequisito?.status !== "concluido") {
      return {
        desbloqueado: false,
        motivo: "Complete o checkpoint anterior primeiro",
      };
    }
  }

  return { desbloqueado: true };
}

// ============================================
// Desbloquear Checkpoint
// ============================================

export async function desbloquearCheckpoint(
  usuarioId: string,
  checkpointId: string
) {
  await prisma.progressoCheckpoint.update({
    where: {
      usuarioId_checkpointId: {
        usuarioId,
        checkpointId,
      },
    },
    data: {
      status: "desbloqueado",
      desbloqueadoEm: new Date(),
    },
  });
}

// ============================================
// Completar Checkpoint
// ============================================

export async function completarCheckpoint(
  usuarioId: string,
  checkpointId: string,
  dados?: Record<string, any>
): Promise<ResultadoCheckpoint> {
  const checkpoint = await prisma.checkpoint.findUnique({
    where: { id: checkpointId },
  });

  if (!checkpoint) {
    throw new Error("Checkpoint não encontrado");
  }

  await prisma.progressoCheckpoint.update({
    where: {
      usuarioId_checkpointId: {
        usuarioId,
        checkpointId,
      },
    },
    data: {
      status: "concluido",
      xpGanho: checkpoint.xpRecompensa,
      dadosColetadosJson: dados ? JSON.stringify(dados) : undefined,
      concluidoEm: new Date(),
    },
  });

  const resultadoXP = await adicionarXP(
    usuarioId,
    checkpoint.xpRecompensa,
    "checkpoint_completo",
    {
      checkpointId,
      descricao: `Checkpoint completado: ${checkpoint.nome}`,
    }
  );

  const progressoTrilha = await atualizarProgressoTrilha(
    usuarioId,
    checkpoint.trilhaId
  );

  if (progressoTrilha.percentualCompleto === 100) {
    await completarTrilha(usuarioId, checkpoint.trilhaId);
  }

  const proximoCheckpoint = await buscarProximoCheckpoint(checkpoint);
  if (proximoCheckpoint) {
    await desbloquearCheckpoint(usuarioId, proximoCheckpoint.id);
  }

  const conquistasDesbloqueadas = await verificarConquistas(usuarioId);

  return {
    sucesso: true,
    xpGanho: checkpoint.xpRecompensa,
    novoNivel: resultadoXP.subidaDeNivel
      ? {
          subiu: true,
          nivel: resultadoXP.nivelAtual,
          titulo: resultadoXP.titulo,
        }
      : undefined,
    conquistasDesbloqueadas: conquistasDesbloqueadas.map((c) => ({
      id: c.id,
      nome: c.nome,
      descricao: c.descricao,
      icone: c.icone,
      raridade: c.raridade,
      xpBonus: c.xpBonus,
    })),
    proximoCheckpoint: proximoCheckpoint
      ? {
          id: proximoCheckpoint.id,
          nome: proximoCheckpoint.nome,
        }
      : undefined,
  };
}

// ============================================
// Atualizar Progresso da Trilha
// ============================================

async function atualizarProgressoTrilha(
  usuarioId: string,
  trilhaId: string
) {
  const checkpoints = await prisma.checkpoint.findMany({
    where: { trilhaId },
  });

  const progressosCheckpoints = await prisma.progressoCheckpoint.findMany({
    where: {
      usuarioId,
      checkpointId: { in: checkpoints.map((c) => c.id) },
    },
  });

  const checkpointsCompletos = progressosCheckpoints.filter(
    (p) => p.status === "concluido"
  ).length;

  const xpGanho = progressosCheckpoints.reduce((acc, p) => acc + p.xpGanho, 0);

  const percentual = (checkpointsCompletos / checkpoints.length) * 100;

  await prisma.progressoTrilha.update({
    where: {
      usuarioId_trilhaId: {
        usuarioId,
        trilhaId,
      },
    },
    data: {
      checkpointsCompletos,
      percentualCompleto: percentual,
      xpGanho,
      status:
        percentual === 100
          ? "concluido"
          : percentual > 0
          ? "em_progresso"
          : "desbloqueado",
    },
  });

  return { percentualCompleto: percentual };
}

// ============================================
// Completar Trilha
// ============================================

async function completarTrilha(usuarioId: string, trilhaId: string) {
  await prisma.progressoTrilha.update({
    where: {
      usuarioId_trilhaId: {
        usuarioId,
        trilhaId,
      },
    },
    data: {
      status: "concluido",
      concluidoEm: new Date(),
    },
  });

  const trilha = await prisma.trilha.findUnique({
    where: { id: trilhaId },
    include: {
      trilhasDependentes: true,
    },
  });

  if (trilha?.trilhasDependentes) {
    for (const trilhaDependente of trilha.trilhasDependentes) {
      await desbloquearTrilha(usuarioId, trilhaDependente.id);
    }
  }
}

// ============================================
// Desbloquear Trilha
// ============================================

async function desbloquearTrilha(usuarioId: string, trilhaId: string) {
  await prisma.progressoTrilha.update({
    where: {
      usuarioId_trilhaId: {
        usuarioId,
        trilhaId,
      },
    },
    data: {
      status: "desbloqueado",
      desbloqueadoEm: new Date(),
    },
  });

  const primeiroCheckpoint = await prisma.checkpoint.findFirst({
    where: { trilhaId },
    orderBy: { ordem: "asc" },
  });

  if (primeiroCheckpoint) {
    await desbloquearCheckpoint(usuarioId, primeiroCheckpoint.id);
  }
}

// ============================================
// Buscar Próximo Checkpoint
// ============================================

async function buscarProximoCheckpoint(checkpointAtual: any) {
  return await prisma.checkpoint.findFirst({
    where: {
      trilhaId: checkpointAtual.trilhaId,
      ordem: checkpointAtual.ordem + 1,
    },
  });
}

// ============================================
// Inicializar Progresso para Novo Usuário
// ============================================

export async function inicializarProgressoUsuario(usuarioId: string) {
  const trilhas = await prisma.trilha.findMany({
    include: { checkpoints: true },
  });

  for (const trilha of trilhas) {
    const desbloqueada = !trilha.trilhaPreRequisitoId;

    await prisma.progressoTrilha.create({
      data: {
        usuarioId,
        trilhaId: trilha.id,
        status: desbloqueada ? "desbloqueado" : "bloqueado",
        checkpointsTotal: trilha.checkpoints.length,
        desbloqueadoEm: desbloqueada ? new Date() : null,
      },
    });

    for (const checkpoint of trilha.checkpoints) {
      const desbloqueadoCheckpoint =
        desbloqueada && checkpoint.ordem === 1 && !checkpoint.checkpointPreRequisitoId;

      await prisma.progressoCheckpoint.create({
        data: {
          usuarioId,
          checkpointId: checkpoint.id,
          status: desbloqueadoCheckpoint ? "desbloqueado" : "bloqueado",
          desbloqueadoEm: desbloqueadoCheckpoint ? new Date() : null,
        },
      });
    }
  }
}
