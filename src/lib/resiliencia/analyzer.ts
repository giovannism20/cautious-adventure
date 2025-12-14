import type { ResilienciaClimatica, CategoriaResiliencia, DadosCheckpoint } from "@/types/resiliencia";

export class AnalisadorResiliencia {
  private dadosCheckpoints: DadosCheckpoint[] = [];

  constructor(dadosCheckpoints: DadosCheckpoint[]) {
    this.dadosCheckpoints = dadosCheckpoints;
  }

  analisar(): ResilienciaClimatica {
    console.log(`[Analyzer] Total de checkpoints para analisar: ${this.dadosCheckpoints.length}`);
    console.log(`[Analyzer] IDs dos checkpoints: ${this.dadosCheckpoints.map(d => d.checkpointId).join(', ')}`);

    const categorias = {
      diversificacao: this.analisarDiversificacao(),
      conservacaoSolo: this.analisarConservacaoSolo(),
      gestaoAgua: this.analisarGestaoAgua(),
      conformidadeZARC: this.analisarConformidadeZARC(),
      conformidadeAmbiental: this.analisarConformidadeAmbiental(),
      posColheita: this.analisarPosColheita(),
    };

    const scoreGlobal = this.calcularScoreGlobal(categorias);
    const classificacao = this.classificarRisco(scoreGlobal);
    const riscos = this.identificarRiscos(categorias, scoreGlobal);
    const recomendacoes = this.gerarRecomendacoes(categorias, riscos);

    return {
      scoreGlobal,
      classificacao,
      categorias,
      riscos,
      recomendacoes,
      ultimaAtualizacao: new Date(),
    };
  }

  private analisarDiversificacao(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosEmbrapa = this.buscarDadosCheckpoint("checkpoint_embrapa_consorcio");
    console.log(`[Diversificacao] checkpoint_embrapa_consorcio encontrado: ${!!dadosEmbrapa}`);

    if (dadosEmbrapa) {
      if (dadosEmbrapa.dados.pratica_consorcio === "Sim") {
        score += 40;
        itensAvaliados.push("Pratica consórcio de culturas");
      } else {
        itensAusentes.push("Não pratica consórcio");
      }

      if (dadosEmbrapa.dados.pratica_rotacao === "Sim") {
        score += 40;
        itensAvaliados.push("Pratica rotação de culturas");
      } else {
        itensAusentes.push("Não pratica rotação");
      }
    } else {
      itensAusentes.push("Checkpoint de consórcio não completado");
    }

    const dadosPraticas = this.buscarDadosCheckpoint("checkpoint_embrapa_praticas_atuais");
    if (dadosPraticas) {
      if (["Policultivo", "Agrofloresta", "Misto"].includes(dadosPraticas.dados.sistema_cultivo)) {
        score += 20;
        itensAvaliados.push("Sistema de cultivo diversificado");
      } else if (dadosPraticas.dados.sistema_cultivo === "Monocultura") {
        itensAusentes.push("Sistema de monocultura (alto risco)");
      }
    }

    return {
      score: Math.min(score, 100),
      peso: 0.25,
      descricao: "Diversificação de culturas e sistemas",
      itensAvaliados,
      itensAusentes,
    };
  }

  private analisarConservacaoSolo(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosSoloAgua = this.buscarDadosCheckpoint("checkpoint_embrapa_solo_agua");

    if (dadosSoloAgua) {
      const pratica = dadosSoloAgua.dados.pratica_conservacao_solo;
      if (pratica === "Múltiplas práticas") {
        score += 50;
        itensAvaliados.push("Múltiplas práticas de conservação");
      } else if (["Plantio direto", "Terraceamento", "Curvas de nível", "Cobertura vegetal"].includes(pratica)) {
        score += 35;
        itensAvaliados.push(`Pratica ${pratica}`);
      } else if (pratica === "Nenhuma") {
        itensAusentes.push("Sem práticas de conservação de solo (crítico)");
      }

      if (dadosSoloAgua.dados.pratica_compostagem === "Sim") {
        score += 25;
        itensAvaliados.push("Pratica compostagem");
      } else {
        itensAusentes.push("Não pratica compostagem");
      }
    } else {
      itensAusentes.push("Checkpoint de solo e água não completado");
    }

    const dadosPraticas = this.buscarDadosCheckpoint("checkpoint_embrapa_praticas_atuais");
    if (dadosPraticas) {
      if (["Orgânica", "Mista"].includes(dadosPraticas.dados.adubacao_tipo)) {
        score += 25;
        itensAvaliados.push("Usa adubação orgânica/mista");
      }
    }

    return {
      score: Math.min(score, 100),
      peso: 0.20,
      descricao: "Conservação e manejo de solo",
      itensAvaliados,
      itensAusentes,
    };
  }

  private analisarGestaoAgua(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosSoloAgua = this.buscarDadosCheckpoint("checkpoint_embrapa_solo_agua");

    if (dadosSoloAgua) {
      const irrigacao = dadosSoloAgua.dados.sistema_irrigacao;
      if (["Gotejamento", "Aspersão"].includes(irrigacao)) {
        score += 40;
        itensAvaliados.push(`Sistema de irrigação: ${irrigacao}`);
      } else if (irrigacao === "Não possui") {
        itensAusentes.push("Sem sistema de irrigação (vulnerável a secas)");
      }

      if (dadosSoloAgua.dados.captacao_agua_chuva === "Sim") {
        score += 35;
        itensAvaliados.push("Captação de água da chuva");
      } else {
        itensAusentes.push("Sem captação de água da chuva");
      }
    }

    const dadosRecursos = this.buscarDadosCheckpoint("checkpoint_ambiental_recursos_hidricos");
    if (dadosRecursos) {
      if (dadosRecursos.dados.possui_outorga === "Sim") {
        score += 25;
        itensAvaliados.push("Possui outorga de água");
      }
    } else {
      itensAusentes.push("Checkpoint de recursos hídricos não completado");
    }

    return {
      score: Math.min(score, 100),
      peso: 0.20,
      descricao: "Gestão e disponibilidade hídrica",
      itensAvaliados,
      itensAusentes,
    };
  }

  private analisarConformidadeZARC(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosLocalizacao = this.buscarDadosCheckpoint("checkpoint_zarc_localizacao");
    if (dadosLocalizacao) {
      score += 25;
      itensAvaliados.push("Dados de localização e cultivo registrados");
    }

    const dadosJanela = this.buscarDadosCheckpoint("checkpoint_zarc_janela_plantio");
    if (dadosJanela) {
      score += 25;
      itensAvaliados.push("Janela de plantio definida");
    } else {
      itensAusentes.push("Janela de plantio não definida (risco climático)");
    }

    const dadosSolo = this.buscarDadosCheckpoint("checkpoint_zarc_tipo_solo");
    if (dadosSolo) {
      score += 25;
      itensAvaliados.push("Tipo de solo caracterizado");
    }

    const dadosCultivar = this.buscarDadosCheckpoint("checkpoint_zarc_ciclo_cultivar");
    if (dadosCultivar) {
      score += 25;
      itensAvaliados.push("Cultivar e ciclo adequados");
    }

    if (itensAvaliados.length === 0) {
      itensAusentes.push("Trilha ZARC não iniciada (alto risco climático)");
    }

    return {
      score: Math.min(score, 100),
      peso: 0.15,
      descricao: "Conformidade com ZARC (Proagro/Seguro)",
      itensAvaliados,
      itensAusentes,
    };
  }

  private analisarConformidadeAmbiental(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosReserva = this.buscarDadosCheckpoint("checkpoint_ambiental_reserva_legal");
    if (dadosReserva) {
      if (dadosReserva.dados.situacao_reserva_legal === "Regular") {
        score += 40;
        itensAvaliados.push("Reserva Legal regular");
      } else {
        itensAusentes.push("Reserva Legal irregular");
      }
    }

    const dadosAPP = this.buscarDadosCheckpoint("checkpoint_ambiental_app");
    if (dadosAPP) {
      if (["Preservadas", "Em recuperação"].includes(dadosAPP.dados.situacao_app)) {
        score += 40;
        itensAvaliados.push("APP preservadas/em recuperação");
      } else if (dadosAPP.dados.situacao_app === "Degradadas") {
        itensAusentes.push("APP degradadas (risco de multas)");
      }
    }

    const dadosLicenca = this.buscarDadosCheckpoint("checkpoint_ambiental_licenciamento");
    if (dadosLicenca) {
      if (["Sim", "Não necessária"].includes(dadosLicenca.dados.possui_licenca_ambiental)) {
        score += 20;
        itensAvaliados.push("Licenciamento ambiental regular");
      }
    }

    return {
      score: Math.min(score, 100),
      peso: 0.10,
      descricao: "Conformidade ambiental",
      itensAvaliados,
      itensAusentes,
    };
  }

  private analisarPosColheita(): CategoriaResiliencia {
    let score = 0;
    const itensAvaliados: string[] = [];
    const itensAusentes: string[] = [];

    const dadosPosColheita = this.buscarDadosCheckpoint("checkpoint_embrapa_pos_colheita");

    if (dadosPosColheita) {
      if (["Sim", "Compartilhada"].includes(dadosPosColheita.dados.possui_estrutura_armazenamento)) {
        score += 40;
        itensAvaliados.push("Possui estrutura de armazenamento");
      } else {
        itensAusentes.push("Sem estrutura de armazenamento (risco de perdas)");
      }

      if (dadosPosColheita.dados.controle_umidade === "Sim") {
        score += 30;
        itensAvaliados.push("Controla umidade");
      } else {
        itensAusentes.push("Sem controle de umidade");
      }

      if (dadosPosColheita.dados.controle_pragas_pos_colheita === "Sim") {
        score += 30;
        itensAvaliados.push("Controla pragas pós-colheita");
      } else {
        itensAusentes.push("Sem controle de pragas pós-colheita");
      }
    } else {
      itensAusentes.push("Checkpoint de pós-colheita não completado");
    }

    return {
      score: Math.min(score, 100),
      peso: 0.10,
      descricao: "Manejo pós-colheita e armazenamento",
      itensAvaliados,
      itensAusentes,
    };
  }

  private calcularScoreGlobal(categorias: ResilienciaClimatica["categorias"]): number {
    let scoreTotal = 0;
    let pesoTotal = 0;

    Object.values(categorias).forEach((categoria) => {
      scoreTotal += categoria.score * categoria.peso;
      pesoTotal += categoria.peso;
    });

    return Math.round(scoreTotal / pesoTotal);
  }

  private classificarRisco(score: number): "baixo" | "medio" | "alto" | "critico" {
    if (score >= 80) return "baixo";
    if (score >= 60) return "medio";
    if (score >= 40) return "alto";
    return "critico";
  }

  private identificarRiscos(
    categorias: ResilienciaClimatica["categorias"],
    scoreGlobal: number
  ): ResilienciaClimatica["riscos"] {
    const riscos: ResilienciaClimatica["riscos"] = [];

    Object.entries(categorias).forEach(([key, categoria]) => {
      if (categoria.score < 40) {
        riscos.push({
          nivel: "alto",
          categoria: categoria.descricao,
          descricao: categoria.itensAusentes[0] || `${categoria.descricao} crítica`,
        });
      } else if (categoria.score < 60) {
        riscos.push({
          nivel: "medio",
          categoria: categoria.descricao,
          descricao: categoria.itensAusentes[0] || `${categoria.descricao} precisa melhorar`,
        });
      }
    });

    return riscos.slice(0, 5);
  }

  private gerarRecomendacoes(
    categorias: ResilienciaClimatica["categorias"],
    riscos: ResilienciaClimatica["riscos"]
  ): ResilienciaClimatica["recomendacoes"] {
    const recomendacoes: ResilienciaClimatica["recomendacoes"] = [];

    if (categorias.diversificacao.score < 50) {
      recomendacoes.push({
        prioridade: "alta",
        titulo: "Diversifique suas culturas",
        descricao: "Consórcio e rotação reduzem risco de perda total em eventos climáticos adversos",
        trilhaRelacionada: "trilha_embrapa_resiliente",
      });
    }

    if (categorias.gestaoAgua.score < 50) {
      recomendacoes.push({
        prioridade: "alta",
        titulo: "Melhore a gestão hídrica",
        descricao: "Instale sistema de captação de água da chuva e considere irrigação",
        trilhaRelacionada: "trilha_embrapa_resiliente",
      });
    }

    if (categorias.conservacaoSolo.score < 50) {
      recomendacoes.push({
        prioridade: "alta",
        titulo: "Adote práticas de conservação",
        descricao: "Plantio direto, curvas de nível e compostagem protegem seu solo",
        trilhaRelacionada: "trilha_embrapa_resiliente",
      });
    }

    if (categorias.conformidadeZARC.score < 50) {
      recomendacoes.push({
        prioridade: "media",
        titulo: "Complete a trilha ZARC",
        descricao: "Acesse Proagro e Seguro Rural, fundamentais para proteção climática",
        trilhaRelacionada: "trilha_zarc",
      });
    }

    if (categorias.posColheita.score < 50) {
      recomendacoes.push({
        prioridade: "media",
        titulo: "Invista em armazenamento",
        descricao: "Estrutura adequada reduz perdas pós-colheita em até 30%",
        trilhaRelacionada: "trilha_embrapa_resiliente",
      });
    }

    if (categorias.conformidadeAmbiental.score < 60) {
      recomendacoes.push({
        prioridade: "media",
        titulo: "Regularize situação ambiental",
        descricao: "Evite multas e garanta acesso a crédito e programas públicos",
        trilhaRelacionada: "trilha_legislacao_ambiental",
      });
    }

    return recomendacoes.slice(0, 4);
  }

  private buscarDadosCheckpoint(checkpointId: string): DadosCheckpoint | null {
    return this.dadosCheckpoints.find((d) => d.checkpointId === checkpointId) || null;
  }
}
