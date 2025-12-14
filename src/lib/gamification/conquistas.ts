// Sistema de Conquistas (Badges) do Agrinho

import { prisma } from "@/lib/db/client";
import { adicionarXP } from "./xp-manager";
import type { Conquista, CondicoesConquista } from "@/types/gamificacao";

// ============================================
// Definição de Conquistas do Sistema
// ============================================

export const CONQUISTAS_SISTEMA: Omit<Conquista, "criadaEm">[] = [
  // Progresso básico
  {
    id: "badge_primeira_trilha",
    nome: "Primeiros Passos 🌱",
    descricao: "Complete sua primeira trilha",
    icone: "🌱",
    categoria: "progresso",
    raridade: "comum",
    condicoes: {
      tipo: "completar_trilhas",
      quantidade: 1,
    },
    xpBonus: 50,
  },
  {
    id: "badge_tres_trilhas",
    nome: "Caminhante Determinado 🚶",
    descricao: "Complete 3 trilhas",
    icone: "🚶",
    categoria: "progresso",
    raridade: "rara",
    condicoes: {
      tipo: "completar_trilhas",
      quantidade: 3,
    },
    xpBonus: 150,
  },
  {
    id: "badge_todas_trilhas",
    nome: "Mestre da Conformidade 👑",
    descricao: "Complete todas as trilhas disponíveis",
    icone: "👑",
    categoria: "progresso",
    raridade: "lendaria",
    condicoes: {
      tipo: "completar_trilhas",
      quantidade: "todas",
    },
    xpBonus: 500,
  },

  // Maestria
  {
    id: "badge_perfeito_primeira_tentativa",
    nome: "Perfeição 💯",
    descricao: "Passe em uma validação com 100% na primeira tentativa",
    icone: "💯",
    categoria: "maestria",
    raridade: "epica",
    condicoes: {
      tipo: "validacao_perfeita",
      tentativas: 1,
      score: 100,
    },
    xpBonus: 100,
  },
  {
    id: "badge_10_checkpoints",
    nome: "Persistente 🔟",
    descricao: "Complete 10 checkpoints",
    icone: "🔟",
    categoria: "progresso",
    raridade: "comum",
    condicoes: {
      tipo: "completar_checkpoints",
      quantidade: 10,
    },
    xpBonus: 75,
  },
  {
    id: "badge_25_checkpoints",
    nome: "Incansável 💪",
    descricao: "Complete 25 checkpoints",
    icone: "💪",
    categoria: "progresso",
    raridade: "rara",
    condicoes: {
      tipo: "completar_checkpoints",
      quantidade: 25,
    },
    xpBonus: 200,
  },

  // Especiais (baseados em contexto CONAB)
  {
    id: "badge_sican_completo",
    nome: "SICAN Validado 📋✅",
    descricao: "Complete o cadastro SICAN com sucesso",
    icone: "📋",
    categoria: "especial",
    raridade: "rara",
    condicoes: {
      tipo: "trilha_especifica",
      trilhaId: "trilha_cadastro_sican",
    },
    xpBonus: 200,
  },
  {
    id: "badge_elegivel_paa",
    nome: "Elegível PAA 🌽✅",
    descricao: "Torne-se elegível para o Programa de Aquisição de Alimentos",
    icone: "🌽",
    categoria: "especial",
    raridade: "epica",
    condicoes: {
      tipo: "elegibilidade_programa",
      programaId: "programa_paa",
    },
    xpBonus: 300,
  },
  {
    id: "badge_elegivel_pronaf",
    nome: "Elegível PRONAF 🚜✅",
    descricao: "Torne-se elegível para o PRONAF",
    icone: "🚜",
    categoria: "especial",
    raridade: "epica",
    condicoes: {
      tipo: "elegibilidade_programa",
      programaId: "programa_pronaf",
    },
    xpBonus: 300,
  },
  {
    id: "badge_todos_programas",
    nome: "Produtor Completo 🏆",
    descricao: "Elegível para todos os programas CONAB",
    icone: "🏆",
    categoria: "especial",
    raridade: "lendaria",
    condicoes: {
      tipo: "elegibilidade_todos_programas",
    },
    xpBonus: 1000,
  },

  // Velocidade
  {
    id: "badge_trilha_1_dia",
    nome: "Relâmpago ⚡",
    descricao: "Complete uma trilha em menos de 1 dia",
    icone: "⚡",
    categoria: "especial",
    raridade: "rara",
    condicoes: {
      tipo: "tempo_trilha",
      horas: 24,
    },
    xpBonus: 100,
  },

  // Níveis
  {
    id: "badge_nivel_5",
    nome: "Profissional 🎓",
    descricao: "Alcance o nível 5",
    icone: "🎓",
    categoria: "progresso",
    raridade: "rara",
    condicoes: {
      tipo: "nivel_atingido",
      nivel: 5,
    },
    xpBonus: 250,
  },
  {
    id: "badge_nivel_10",
    nome: "Ícone CONAB 🌟",
    descricao: "Alcance o nível máximo (10)",
    icone: "🌟",
    categoria: "progresso",
    raridade: "lendaria",
    condicoes: {
      tipo: "nivel_atingido",
      nivel: 10,
    },
    xpBonus: 1000,
  },
];

// ============================================
// Verificar Conquistas
// ============================================

export async function verificarConquistas(
  usuarioId: string
): Promise<Conquista[]> {
  // Busca usuário completo com relacionamentos
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    include: {
      progressoTrilhas: {
        include: { trilha: true },
      },
      conquistas: {
        include: { conquista: true },
      },
      eligibilidades: {
        include: { programa: true },
      },
    },
  });

  if (!usuario) {
    throw new Error(`Usuário ${usuarioId} não encontrado`);
  }

  const conquistasJaObtidas = usuario.conquistas.map((c) => c.conquistaId);

  // Busca todas as conquistas cadastradas no banco
  const conquistasDisponiveis = await prisma.conquista.findMany();

  const novasConquistas: Conquista[] = [];

  for (const conquista of conquistasDisponiveis) {
    // Pula se já obteve
    if (conquistasJaObtidas.includes(conquista.id)) continue;

    const condicoes = JSON.parse(conquista.condicoesJson) as CondicoesConquista;
    const atende = await verificarCondicaoConquista(usuario, condicoes);

    if (atende) {
      // Desbloqueia conquista
      await prisma.conquistaUsuario.create({
        data: {
          usuarioId: usuario.id,
          conquistaId: conquista.id,
        },
      });

      // Adiciona XP bonus
      if (conquista.xpBonus > 0) {
        await adicionarXP(usuario.id, conquista.xpBonus, "badge_desbloqueado", {
          conquistaId: conquista.id,
          descricao: `Badge desbloqueado: ${conquista.nome}`,
        });
      }

      novasConquistas.push({
        ...conquista,
        condicoes,
      } as any);
    }
  }

  return novasConquistas;
}

// ============================================
// Verificar Condição de Conquista
// ============================================

async function verificarCondicaoConquista(
  usuario: any,
  condicoes: CondicoesConquista
): Promise<boolean> {
  switch (condicoes.tipo) {
    case "completar_trilhas": {
      const trilhasCompletas = usuario.progressoTrilhas.filter(
        (p: any) => p.status === "concluido"
      ).length;

      if (condicoes.quantidade === "todas") {
        const totalTrilhas = await prisma.trilha.count();
        return trilhasCompletas === totalTrilhas;
      }

      return trilhasCompletas >= (condicoes.quantidade || 0);
    }

    case "completar_checkpoints": {
      const checkpointsCompletos = await prisma.progressoCheckpoint.count({
        where: {
          usuarioId: usuario.id,
          status: "concluido",
        },
      });

      return checkpointsCompletos >= (Number(condicoes.quantidade) || 0);
    }

    case "validacao_perfeita": {
      const temValidacaoPerfeita = await prisma.validacaoCheckpoint.findFirst({
        where: {
          usuarioId: usuario.id,
          scoreConformidade: condicoes.score || 100,
        },
        include: {
          checkpoint: {
            include: {
              progressos: {
                where: {
                  usuarioId: usuario.id,
                  tentativas: condicoes.tentativas || 1,
                },
              },
            },
          },
        },
      });

      return !!temValidacaoPerfeita;
    }

    case "trilha_especifica": {
      const progressoTrilha = usuario.progressoTrilhas.find(
        (p: any) => p.trilhaId === condicoes.trilhaId
      );
      return progressoTrilha?.status === "concluido";
    }

    case "elegibilidade_programa": {
      const elegibilidade = usuario.eligibilidades.find(
        (e: any) => e.programaId === condicoes.programaId
      );
      return elegibilidade?.status === "elegivel";
    }

    case "elegibilidade_todos_programas": {
      const totalProgramas = await prisma.programa.count({ where: { ativo: true } });
      const eligiveisCount = usuario.eligibilidades.filter(
        (e: any) => e.status === "elegivel"
      ).length;
      return eligiveisCount === totalProgramas && totalProgramas > 0;
    }

    case "tempo_trilha": {
      // Verifica se completou alguma trilha em menos de X horas
      const trilhaRapida = usuario.progressoTrilhas.find((p: any) => {
        if (p.status !== "concluido" || !p.iniciadoEm || !p.concluidoEm)
          return false;
        const diferencaMs =
          new Date(p.concluidoEm).getTime() - new Date(p.iniciadoEm).getTime();
        const diferencaHoras = diferencaMs / (1000 * 60 * 60);
        return diferencaHoras <= (condicoes.horas || 24);
      });
      return !!trilhaRapida;
    }

    case "nivel_atingido": {
      return usuario.nivel >= (condicoes.nivel || 1);
    }

    default:
      return false;
  }
}

// ============================================
// Buscar Conquistas do Usuário
// ============================================

export async function buscarConquistasUsuario(usuarioId: string) {
  return await prisma.conquistaUsuario.findMany({
    where: { usuarioId },
    include: {
      conquista: true,
    },
    orderBy: { desbloqueadaEm: "desc" },
  });
}

// ============================================
// Buscar Todas as Conquistas
// ============================================

export async function buscarTodasConquistas() {
  return await prisma.conquista.findMany({
    orderBy: [{ categoria: "asc" }, { raridade: "asc" }],
  });
}

// ============================================
// Inicializar Conquistas no Banco
// ============================================

export async function inicializarConquistas() {
  for (const conquista of CONQUISTAS_SISTEMA) {
    await prisma.conquista.upsert({
      where: { id: conquista.id },
      update: {
        nome: conquista.nome,
        descricao: conquista.descricao,
        icone: conquista.icone,
        categoria: conquista.categoria,
        raridade: conquista.raridade,
        condicoesJson: JSON.stringify(conquista.condicoes),
        xpBonus: conquista.xpBonus,
      },
      create: {
        id: conquista.id,
        nome: conquista.nome,
        descricao: conquista.descricao,
        icone: conquista.icone,
        categoria: conquista.categoria,
        raridade: conquista.raridade,
        condicoesJson: JSON.stringify(conquista.condicoes),
        xpBonus: conquista.xpBonus,
      },
    });
  }

  console.log(`✅ ${CONQUISTAS_SISTEMA.length} conquistas inicializadas`);
}
