// Tipos para o sistema de Trilhas e Checkpoints do Agrinho

export type StatusTrilha = "bloqueado" | "desbloqueado" | "em_progresso" | "concluido";
export type StatusCheckpoint = "bloqueado" | "desbloqueado" | "em_progresso" | "concluido";
export type TipoCheckpoint = "info" | "coleta" | "validacao" | "quiz";

// ============================================
// Config de Checkpoint
// ============================================

export interface ConfigCheckpoint {
  tipo: TipoCheckpoint;

  // Para tipo "info"
  conteudo?: {
    titulo: string;
    texto: string;
    icone?: string;
  };

  // Para tipo "coleta"
  coleta?: {
    campos: CampoColeta[];
    documentosNecessarios?: string[]; // IDs de TipoDocumento
  };

  // Para tipo "validacao"
  validacao?: {
    criterios: CriterioValidacao[];
    scoreMinimo: number; // 0-100
  };

  // Para tipo "quiz"
  quiz?: {
    perguntas: Pergunta[];
    scoreMinimoAprovacao: number; // percentual
  };
}

export interface CampoColeta {
  id: string;
  label: string;
  tipo: "text" | "number" | "date" | "select" | "boolean";
  obrigatorio: boolean;
  validacao?: string; // regex ou regra
  opcoes?: string[]; // para selects
  placeholder?: string;
  helperText?: string;
}

export interface CriterioValidacao {
  id: string;
  descricao: string;
  peso: number; // 0-1 (soma deve dar 1)
  verificador: "documento" | "valor" | "condicao";
  parametros: Record<string, any>;
}

export interface Pergunta {
  id: string;
  texto: string;
  opcoes: string[];
  respostaCorreta: number; // índice
  explicacao: string;
}

// ============================================
// Trilha Completa
// ============================================

export interface TrilhaCompleta {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  ordem: number;
  obrigatoria: boolean;
  xpTotal: number;

  status: StatusTrilha;
  progresso: {
    checkpointsCompletos: number;
    checkpointsTotal: number;
    percentual: number;
    xpGanho: number;
  };

  checkpoints: CheckpointDetalhado[];

  bloqueadoPor?: {
    tipo: "trilha" | "xp" | "nivel";
    requisito: string;
    valorAtual: number;
    valorNecessario: number;
  };
}

export interface CheckpointDetalhado {
  id: string;
  nome: string;
  descricao: string;
  ordem: number;
  tipo: TipoCheckpoint;
  xpRecompensa: number;

  status: StatusCheckpoint;
  config: ConfigCheckpoint;

  progresso?: {
    tentativas: number;
    xpGanho: number;
    dadosColetados?: Record<string, any>;
    ultimaValidacao?: {
      status: string;
      score: number;
      analise: any;
    };
  };
}

// ============================================
// Resultado de Checkpoint
// ============================================

export interface ResultadoCheckpoint {
  sucesso: boolean;
  xpGanho: number;
  novoNivel?: {
    subiu: boolean;
    nivel: number;
    titulo: string;
  };
  conquistasDesbloqueadas: ConquistaDesbloqueada[];
  proximoCheckpoint?: {
    id: string;
    nome: string;
  };
  mensagem?: string;
}

export interface ConquistaDesbloqueada {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  raridade: string;
  xpBonus: number;
}

// ============================================
// Lista de Trilhas (para dashboard)
// ============================================

export interface TrilhaResumo {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  ordem: number;
  status: StatusTrilha;
  percentualCompleto: number;
  xpGanho: number;
  xpTotal: number;
}
