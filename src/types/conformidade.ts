// Tipos para o sistema de Conformidade e Validação CONAB

export type StatusDocumento = "pendente" | "informado" | "validado" | "invalido";
export type StatusValidacao = "aprovado" | "pendente" | "reprovado";
export type StatusEligibilidade = "elegivel" | "nao_elegivel" | "pendente" | "em_analise";
export type PrioridadeRecomendacao = "ALTA" | "MEDIA" | "BAIXA";

// ============================================
// Documentos
// ============================================

export interface TipoDocumento {
  id: string;
  nome: string;
  descricao: string;
  categoria: "pessoal" | "propriedade" | "fiscal" | "ambiental";
  obrigatorio: boolean;
  programas: string[]; // ["PAA", "PRONAF"]
  regrasValidacao?: Record<string, any>;
}

export interface Documento {
  id: string;
  tipoDocumentoId: string;
  tipoDocumento?: TipoDocumento;
  numero?: string;
  orgaoEmissor?: string;
  dataEmissao?: Date;
  dataValidade?: Date;
  status: StatusDocumento;
  observacoes?: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

// ============================================
// Propriedade Rural
// ============================================

export interface Propriedade {
  id: string;
  nome: string;
  areaTotal: number; // hectares
  numeroModulosFiscais: number;
  municipio: string;
  uf: string;
  latitude?: number;
  longitude?: number;
  possuiCCIR: boolean;
  numeroCCIR?: string;
  possuiCAR: boolean;
  numeroCAR?: string;
  criadaEm: Date;
  atualizadaEm: Date;
}

// ============================================
// Validação
// ============================================

export interface ResultadoValidacao {
  aprovado: boolean;
  score: number; // 0-100
  analise: AnaliseConformidade;
  recomendacoes: Recomendacao[];
}

export interface AnaliseConformidade {
  documentosVerificados: DocumentoVerificado[];
  criteriosAtendidos: CriterioAtendido[];
  analiseContextual?: string; // Análise da IA
}

export interface DocumentoVerificado {
  id: string;
  nome: string;
  status: "OK" | "PENDENTE" | "INVALIDO";
  motivo?: string;
}

export interface CriterioAtendido {
  id: string;
  descricao: string;
  atendido: boolean;
  peso: number;
  score: number; // 0-100 para este critério
  motivo?: string;
}

export interface Recomendacao {
  prioridade: PrioridadeRecomendacao;
  categoria: string;
  titulo: string;
  descricao: string;
  passos?: string[];
}

// ============================================
// Programas CONAB
// ============================================

export interface Programa {
  id: string;
  sigla: string; // "PAA", "PRONAF", "SICAN"
  nome: string;
  descricao: string;
  requisitos: RequisitosPrograma;
  ativo: boolean;
}

export interface RequisitosPrograma {
  areaMaximaModulos?: number; // ex: 4 para agricultura familiar
  documentos: string[]; // IDs de TipoDocumento obrigatórios
  rendaMaximaAnual?: number;
  percentualRendaAgricola?: number; // ex: 50% para PRONAF
  maoObraFamiliar?: boolean;
  outros?: Record<string, any>;
}

export interface EligibilidadePrograma {
  id: string;
  programaId: string;
  programa?: Programa;
  status: StatusEligibilidade;
  scoreConformidade: number; // 0-100
  motivos?: MotivoEligibilidade;
  analisadoEm: Date;
}

export interface MotivoEligibilidade {
  aprovados: string[];
  pendentes: string[];
  reprovados: string[];
}

// ============================================
// Relatório de Conformidade
// ============================================

export interface RelatorioConformidade {
  scoreGlobal: number; // 0-100
  elegibilidades: EligibilidadePrograma[];
  documentosPendentes: DocumentoVerificado[];
  recomendacoesPrioritarias: Recomendacao[];
  progresso: {
    documentosCompletos: number;
    documentosTotal: number;
    percentual: number;
  };
}
