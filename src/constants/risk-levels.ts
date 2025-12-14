// Constantes para níveis de risco

export const RISK_LEVELS = {
  BAIXO: {
    label: "Baixo",
    color: "green",
    description: "Risco reduzido, condições favoráveis",
  },
  MEDIO: {
    label: "Médio",
    color: "yellow",
    description: "Risco moderado, requer atenção",
  },
  ALTO: {
    label: "Alto",
    color: "red",
    description: "Risco elevado, medidas urgentes recomendadas",
  },
  "N/A": {
    label: "Não Aplicável",
    color: "gray",
    description: "Não se aplica a este perfil",
  },
} as const;

export const PHASE_PROGRESS = {
  identificacao: 15,
  dados_cadastrais: 35,
  contexto_rural: 55,
  historico_risco: 75,
  necessidades_seguro: 90,
  confirmacao: 95,
  completed: 100,
} as const;

export const PHASE_LABELS = {
  identificacao: "Identificação",
  dados_cadastrais: "Dados Cadastrais",
  contexto_rural: "Contexto Rural",
  historico_risco: "Histórico e Risco",
  necessidades_seguro: "Necessidades de Seguro",
  confirmacao: "Confirmação",
  completed: "Concluído",
} as const;
