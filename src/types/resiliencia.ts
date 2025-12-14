export interface CategoriaResiliencia {
  score: number;
  peso: number;
  descricao: string;
  itensAvaliados: string[];
  itensAusentes: string[];
}

export interface ResilienciaClimatica {
  scoreGlobal: number;
  classificacao: "baixo" | "medio" | "alto" | "critico";
  categorias: {
    diversificacao: CategoriaResiliencia;
    conservacaoSolo: CategoriaResiliencia;
    gestaoAgua: CategoriaResiliencia;
    conformidadeZARC: CategoriaResiliencia;
    conformidadeAmbiental: CategoriaResiliencia;
    posColheita: CategoriaResiliencia;
  };
  riscos: Array<{
    nivel: "alto" | "medio" | "baixo";
    categoria: string;
    descricao: string;
  }>;
  recomendacoes: Array<{
    prioridade: "alta" | "media" | "baixa";
    titulo: string;
    descricao: string;
    trilhaRelacionada?: string;
  }>;
  ultimaAtualizacao: Date;
  historicoScore?: Array<{
    data: Date;
    score: number;
  }>;
}

export interface DadosCheckpoint {
  checkpointId: string;
  dados: Record<string, any>;
  concluidoEm: Date;
}
