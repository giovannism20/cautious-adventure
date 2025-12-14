// Sistema de Gerenciamento de XP e Níveis do Agrinho

import { prisma } from "@/lib/db/client";
import { NIVEIS, type NivelInfo, type ResultadoXP } from "@/types/gamificacao";

// ============================================
// Adicionar XP ao Usuário
// ============================================

export async function adicionarXP(
  usuarioId: string,
  quantidade: number,
  fonte: string,
  contexto: {
    checkpointId?: string;
    conquistaId?: string;
    descricao: string;
  }
): Promise<ResultadoXP> {
  // Busca usuário atual
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
  });

  if (!usuario) {
    throw new Error(`Usuário ${usuarioId} não encontrado`);
  }

  const xpAnterior = usuario.xpTotal;
  const nivelAnterior = usuario.nivel;

  const xpNovo = xpAnterior + quantidade;

  // Determina novo nível
  const novoNivel = obterNivelPorXP(xpNovo);
  const subidaDeNivel = novoNivel.nivel > nivelAnterior;

  // Atualiza usuário
  await prisma.usuario.update({
    where: { id: usuarioId },
    data: {
      xpTotal: xpNovo,
      nivel: novoNivel.nivel,
      tituloAtual: novoNivel.titulo,
      atualizadoEm: new Date(),
    },
  });

  // Registra no histórico
  await prisma.historicoXP.create({
    data: {
      usuarioId,
      quantidade,
      fonte,
      descricao: contexto.descricao,
      checkpointId: contexto.checkpointId,
      conquistaId: contexto.conquistaId,
    },
  });

  // Se subiu de nível, pode desbloquear conquistas
  let conquistasNovas: any[] = [];
  if (subidaDeNivel) {
    // Verificar conquistas será implementado no próximo arquivo
    // conquistasNovas = await verificarConquistasPorNivel(usuarioId, novoNivel.nivel);
  }

  const progressoNivel = calcularProgressoNivel(xpNovo, novoNivel);

  return {
    xpGanho: quantidade,
    xpTotal: xpNovo,
    nivelAnterior,
    nivelAtual: novoNivel.nivel,
    subidaDeNivel,
    titulo: novoNivel.titulo,
    progressoProximoNivel: progressoNivel,
    conquistasDesbloqueadas: conquistasNovas,
  };
}

// ============================================
// Obter Nível por XP
// ============================================

export function obterNivelPorXP(xpAtual: number): NivelInfo {
  const nivel = NIVEIS.find(
    (n) => xpAtual >= n.xpMinimo && xpAtual < n.xpProximo
  );

  return nivel || NIVEIS[NIVEIS.length - 1]; // Retorna último nível se ultrapassar
}

// ============================================
// Calcular Progresso do Nível Atual
// ============================================

export function calcularProgressoNivel(
  xpAtual: number,
  nivelInfo: NivelInfo
): { percentual: number; faltam: number } {
  const xpNecessario = nivelInfo.xpProximo - nivelInfo.xpMinimo;
  const xpProgresso = xpAtual - nivelInfo.xpMinimo;

  return {
    percentual: Math.min(100, (xpProgresso / xpNecessario) * 100),
    faltam: Math.max(0, nivelInfo.xpProximo - xpAtual),
  };
}

// ============================================
// Verificar Subida de Nível
// ============================================

export async function verificarSubidaNivel(
  usuarioId: string
): Promise<{ subiu: boolean; novoNivel?: number; titulo?: string }> {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
  });

  if (!usuario) {
    throw new Error(`Usuário ${usuarioId} não encontrado`);
  }

  const nivelEsperado = obterNivelPorXP(usuario.xpTotal);

  if (nivelEsperado.nivel > usuario.nivel) {
    await prisma.usuario.update({
      where: { id: usuarioId },
      data: {
        nivel: nivelEsperado.nivel,
        tituloAtual: nivelEsperado.titulo,
        atualizadoEm: new Date(),
      },
    });

    return {
      subiu: true,
      novoNivel: nivelEsperado.nivel,
      titulo: nivelEsperado.titulo,
    };
  }

  return { subiu: false };
}

// ============================================
// Buscar Histórico de XP
// ============================================

export async function buscarHistoricoXPRecente(
  usuarioId: string,
  limite: number = 10
) {
  return await prisma.historicoXP.findMany({
    where: { usuarioId },
    orderBy: { criadoEm: "desc" },
    take: limite,
  });
}

// ============================================
// Obter Informações de Nível por Número
// ============================================

export function obterNivelInfo(nivel: number): NivelInfo | undefined {
  return NIVEIS.find((n) => n.nivel === nivel);
}

// ============================================
// Calcular XP Total de uma Trilha
// ============================================

export async function calcularXPTrilha(trilhaId: string): Promise<number> {
  const checkpoints = await prisma.checkpoint.findMany({
    where: { trilhaId },
  });

  return checkpoints.reduce((total, cp) => total + cp.xpRecompensa, 0);
}
