// Tipos para o sistema de Gamificação do Agrinho

export type CategoriaConquista = "progresso" | "maestria" | "especial";
export type RaridadeConquista = "comum" | "rara" | "epica" | "lendaria";

// ============================================
// XP e Níveis
// ============================================

export interface NivelInfo {
  nivel: number;
  xpMinimo: number;
  xpProximo: number;
  titulo: string;
}

export interface ResultadoXP {
  xpGanho: number;
  xpTotal: number;
  nivelAnterior: number;
  nivelAtual: number;
  subidaDeNivel: boolean;
  titulo: string;
  progressoProximoNivel: {
    percentual: number;
    faltam: number;
  };
  conquistasDesbloqueadas: Conquista[];
}

export interface HistoricoXP {
  id: string;
  quantidade: number;
  fonte: string; // "checkpoint_completo", "badge_desbloqueado", "streak_bonus"
  descricao: string;
  checkpointId?: string;
  conquistaId?: string;
  criadoEm: Date;
}

// ============================================
// Conquistas (Badges)
// ============================================

export interface Conquista {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  categoria: CategoriaConquista;
  raridade: RaridadeConquista;
  condicoes: CondicoesConquista;
  xpBonus: number;
  criadaEm: Date;
}

export interface CondicoesConquista {
  tipo:
    | "completar_trilhas"
    | "completar_checkpoints"
    | "validacao_perfeita"
    | "trilha_especifica"
    | "elegibilidade_programa"
    | "elegibilidade_todos_programas"
    | "tempo_trilha"
    | "nivel_atingido";
  quantidade?: number | "todas";
  score?: number;
  tentativas?: number;
  trilhaId?: string;
  programaId?: string;
  horas?: number;
  nivel?: number;
}

export interface ConquistaUsuario {
  id: string;
  conquistaId: string;
  conquista?: Conquista;
  desbloqueadaEm: Date;
  vista: boolean;
}

// ============================================
// Usuário com Gamificação
// ============================================

export interface UsuarioGamificacao {
  id: string;
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
  tipoProdutor: "PF" | "PJ";

  // Gamificação
  xpTotal: number;
  nivel: number;
  tituloAtual: string;

  // Timestamps
  criadoEm: Date;
  atualizadoEm: Date;
  ultimoAcessoEm: Date;
}

export interface PerfilCompleto extends UsuarioGamificacao {
  progressoTrilhas: ProgressoTrilhaUsuario[];
  conquistas: ConquistaUsuario[];
  historicoXP: HistoricoXP[];
  documentos: any[];
  propriedades: any[];
}

export interface ProgressoTrilhaUsuario {
  id: string;
  trilhaId: string;
  status: "bloqueado" | "desbloqueado" | "em_progresso" | "concluido";
  xpGanho: number;
  checkpointsCompletos: number;
  checkpointsTotal: number;
  percentualCompleto: number;
  desbloqueadoEm?: Date;
  iniciadoEm?: Date;
  concluidoEm?: Date;
}

// ============================================
// Dashboard de Progresso
// ============================================

export interface DashboardData {
  usuario: {
    nome: string;
    nivel: number;
    titulo: string;
    xpTotal: number;
    proximoNivel: {
      nivel: number;
      xpFaltam: number;
      percentual: number;
    };
  };

  progresso: {
    checkpoints: {
      completos: number;
      total: number;
      percentual: number;
    };
    trilhas: {
      completas: number;
      total: number;
      percentual: number;
    };
  };

  conformidade: {
    scoreGlobal: number;
    eligibilidades: {
      programa: string;
      status: string;
      score: number;
    }[];
  };

  conquistas: {
    total: number;
    recentes: {
      nome: string;
      icone: string;
      raridade: string;
      desbloqueadaEm: Date;
    }[];
  };

  historicoXP: HistoricoXP[];
}

// ============================================
// Constantes de Níveis
// ============================================

export const NIVEIS: NivelInfo[] = [
  { nivel: 1, xpMinimo: 0, xpProximo: 100, titulo: "Iniciante" },
  { nivel: 2, xpMinimo: 100, xpProximo: 250, titulo: "Aprendiz" },
  { nivel: 3, xpMinimo: 250, xpProximo: 500, titulo: "Produtor" },
  { nivel: 4, xpMinimo: 500, xpProximo: 1000, titulo: "Experiente" },
  { nivel: 5, xpMinimo: 1000, xpProximo: 2000, titulo: "Profissional" },
  { nivel: 6, xpMinimo: 2000, xpProximo: 3500, titulo: "Especialista" },
  { nivel: 7, xpMinimo: 3500, xpProximo: 5500, titulo: "Mestre" },
  { nivel: 8, xpMinimo: 5500, xpProximo: 8000, titulo: "Guardião da Conformidade" },
  { nivel: 9, xpMinimo: 8000, xpProximo: 11000, titulo: "Lenda Rural" },
  { nivel: 10, xpMinimo: 11000, xpProximo: 99999999, titulo: "Ícone CONAB" },
];
