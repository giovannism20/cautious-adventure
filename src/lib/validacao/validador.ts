// Sistema de Validação Híbrida (Checklist + IA) do Agrinho

import { prisma } from "@/lib/db/client";
import { openai } from "@/lib/ai/openai";
import type {
  ResultadoValidacao,
  AnaliseConformidade,
  DocumentoVerificado,
  CriterioAtendido,
  Recomendacao,
} from "@/types/conformidade";
import type { ConfigCheckpoint, CriterioValidacao } from "@/types/trilha";

// ============================================
// Validar Checkpoint
// ============================================

export async function validarCheckpoint(
  usuarioId: string,
  checkpointId: string
): Promise<ResultadoValidacao> {
  const checkpoint = await prisma.checkpoint.findUnique({
    where: { id: checkpointId },
    include: { trilha: true },
  });

  if (!checkpoint) {
    throw new Error(`Checkpoint ${checkpointId} não encontrado`);
  }

  const config: ConfigCheckpoint = JSON.parse(checkpoint.configJson);

  if (!config.validacao) {
    throw new Error("Checkpoint não é do tipo validação");
  }

  return await validarComCriterios(usuarioId, config.validacao, checkpointId);
}

// ============================================
// Validar com Critérios
// ============================================

async function validarComCriterios(
  usuarioId: string,
  configValidacao: ConfigCheckpoint["validacao"],
  checkpointId: string
): Promise<ResultadoValidacao> {
  if (!configValidacao) {
    throw new Error("Configuração de validação não fornecida");
  }

  // Busca usuário completo
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    include: {
      documentos: {
        include: { tipoDocumento: true },
      },
      propriedades: true,
      progressoTrilhas: true,
    },
  });

  if (!usuario) {
    throw new Error(`Usuário ${usuarioId} não encontrado`);
  }

  // Busca progresso do checkpoint para dados coletados
  const progressoCheckpoint = await prisma.progressoCheckpoint.findUnique({
    where: {
      usuarioId_checkpointId: {
        usuarioId,
        checkpointId,
      },
    },
  });

  const dadosColetados = progressoCheckpoint?.dadosColetadosJson
    ? JSON.parse(progressoCheckpoint.dadosColetadosJson)
    : {};

  const criterios = configValidacao.criterios;

  // FASE 1: Validação binária (checklist)
  const resultadosCriterios = await Promise.all(
    criterios.map(async (criterio) => {
      return await verificarCriterio(
        criterio,
        usuario,
        dadosColetados
      );
    })
  );

  // Calcula score ponderado
  const scoreTotal = resultadosCriterios.reduce(
    (acc, r) => acc + r.score * r.peso,
    0
  );

  const aprovado = scoreTotal >= configValidacao.scoreMinimo;

  // FASE 2: Análise contextual da IA
  let analiseContextual: string | undefined;
  let recomendacoes: Recomendacao[] = [];

  if (!aprovado || scoreTotal < 100) {
    const analiseIA = await analisarConformidadeComIA(
      usuario,
      dadosColetados,
      resultadosCriterios
    );

    analiseContextual = analiseIA.analise;
    recomendacoes = analiseIA.recomendacoes;
  }

  // Monta análise final
  const analise: AnaliseConformidade = {
    documentosVerificados: montarResumoDocumentos(usuario, resultadosCriterios),
    criteriosAtendidos: resultadosCriterios,
    analiseContextual,
  };

  // Persiste validação
  await prisma.validacaoCheckpoint.create({
    data: {
      checkpointId,
      usuarioId,
      status: aprovado ? "aprovado" : "reprovado",
      scoreConformidade: Math.round(scoreTotal),
      analiseJson: JSON.stringify(analise),
      respostaIAJson: analiseContextual
        ? JSON.stringify({ analise: analiseContextual, recomendacoes })
        : null,
    },
  });

  return {
    aprovado,
    score: Math.round(scoreTotal),
    analise,
    recomendacoes,
  };
}

// ============================================
// Verificar Critério Individual
// ============================================

async function verificarCriterio(
  criterio: CriterioValidacao,
  usuario: any,
  dadosColetados: Record<string, any>
): Promise<CriterioAtendido> {
  let atendido = false;
  let score = 0;
  let motivo = "";

  switch (criterio.verificador) {
    case "documento": {
      const docsNecessarios = criterio.parametros.documentos as string[];
      const docsUsuario = usuario.documentos.filter(
        (d: any) =>
          docsNecessarios.includes(d.tipoDocumentoId) &&
          (d.status === "validado" || d.status === "informado")
      );
      atendido = docsUsuario.length === docsNecessarios.length;
      score = (docsUsuario.length / docsNecessarios.length) * 100;

      if (!atendido) {
        const faltantes = docsNecessarios.filter(
          (dn) => !docsUsuario.some((du: any) => du.tipoDocumentoId === dn)
        );
        motivo = `Documentos faltantes: ${faltantes.join(", ")}`;
      }
      break;
    }

    case "valor": {
      const campo = criterio.parametros.campo;
      const operador = criterio.parametros.operador;
      const valorEsperado = criterio.parametros.valor;

      // Tenta obter valor dos dados coletados primeiro, depois do usuário
      let valorAtual =
        dadosColetados[campo] || obterValorCampo(usuario, campo);

      if (valorAtual === undefined || valorAtual === null) {
        atendido = false;
        score = 0;
        motivo = `Campo ${campo} não informado`;
        break;
      }

      atendido = compararValor(valorAtual, operador, valorEsperado);
      score = atendido ? 100 : 0;

      if (!atendido) {
        motivo = `${campo}: ${valorAtual} ${operador} ${valorEsperado} não atendido`;
      }
      break;
    }

    case "condicao": {
      // Lógica customizada (pode ser expandida)
      const funcao = criterio.parametros.funcao;
      if (funcao === "possui_propriedade") {
        atendido = usuario.propriedades && usuario.propriedades.length > 0;
        score = atendido ? 100 : 0;
        motivo = atendido ? "" : "Nenhuma propriedade cadastrada";
      } else {
        // Condição desconhecida
        atendido = false;
        score = 0;
        motivo = `Condição ${funcao} não implementada`;
      }
      break;
    }
  }

  return {
    id: criterio.id,
    descricao: criterio.descricao,
    atendido,
    peso: criterio.peso,
    score,
    motivo,
  };
}

// ============================================
// Comparar Valor
// ============================================

function compararValor(
  valorAtual: any,
  operador: string,
  valorEsperado: any
): boolean {
  switch (operador) {
    case "==":
    case "===":
      return valorAtual === valorEsperado;
    case "!=":
    case "!==":
      return valorAtual !== valorEsperado;
    case ">":
      return Number(valorAtual) > Number(valorEsperado);
    case ">=":
      return Number(valorAtual) >= Number(valorEsperado);
    case "<":
      return Number(valorAtual) < Number(valorEsperado);
    case "<=":
      return Number(valorAtual) <= Number(valorEsperado);
    default:
      return false;
  }
}

// ============================================
// Obter Valor de Campo
// ============================================

function obterValorCampo(usuario: any, campo: string): any {
  // Tenta acessar campo no usuário ou em propriedades
  if (campo in usuario) {
    return usuario[campo];
  }

  if (usuario.propriedades && usuario.propriedades.length > 0) {
    const propriedade = usuario.propriedades[0];
    if (campo in propriedade) {
      return propriedade[campo];
    }
  }

  return undefined;
}

// ============================================
// Montar Resumo de Documentos
// ============================================

function montarResumoDocumentos(
  usuario: any,
  criterios: CriterioAtendido[]
): DocumentoVerificado[] {
  const documentosVerificados: DocumentoVerificado[] = [];

  for (const criterio of criterios) {
    if (criterio.id.includes("doc_") || criterio.descricao.toLowerCase().includes("documento")) {
      // Extrai IDs de documentos do critério
      // (simplificado, pode ser melhorado)
      documentosVerificados.push({
        id: criterio.id,
        nome: criterio.descricao,
        status: criterio.atendido ? "OK" : "PENDENTE",
        motivo: criterio.motivo,
      });
    }
  }

  return documentosVerificados;
}

// ============================================
// Análise Contextual com IA
// ============================================

async function analisarConformidadeComIA(
  usuario: any,
  dadosColetados: Record<string, any>,
  criterios: CriterioAtendido[]
): Promise<{ analise: string; recomendacoes: Recomendacao[] }> {
  const criteriosFalhados = criterios.filter((c) => !c.atendido);
  const scoreAtual = criterios.reduce((acc, c) => acc + c.score * c.peso, 0);

  const prompt = construirPromptAnaliseConformidade(
    usuario,
    dadosColetados,
    criteriosFalhados,
    scoreAtual
  );

  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: PROMPT_SISTEMA_VALIDACAO_CONAB,
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    tools: [TOOL_GERAR_RECOMENDACOES],
    temperature: 0.3,
  });

  const analise = completion.choices[0].message.content || "";

  // Extrai recomendações via function calling
  let recomendacoes: Recomendacao[] = [];
  if (completion.choices[0].message.tool_calls) {
    const toolCall = completion.choices[0].message.tool_calls[0];
    if (toolCall.type === "function" && toolCall.function) {
      const args = JSON.parse(toolCall.function.arguments);
      recomendacoes = args.recomendacoes;
    }
  }

  return { analise, recomendacoes };
}

// ============================================
// Prompts e Tools para IA
// ============================================

const PROMPT_SISTEMA_VALIDACAO_CONAB = `
Você é um especialista em conformidade cadastral e legal para programas da CONAB (Companhia Nacional de Abastecimento).

Seu papel é analisar a situação do produtor rural e fornecer orientações claras sobre como regularizar sua situação para acessar programas como:
- SICAN (Sistema de Cadastro CONAB)
- PAA (Programa de Aquisição de Alimentos)
- PRONAF (Programa Nacional de Fortalecimento da Agricultura Familiar)

DIRETRIZES:
1. Seja claro e direto - produtores rurais precisam de orientações práticas
2. Priorize por impacto - o que é mais urgente/crítico
3. Contextualize para o Brasil rural - onde buscar documentos, órgãos responsáveis
4. Use tom empático mas profissional
5. Explique siglas e termos técnicos quando necessário

ESTRUTURA DA RESPOSTA:
- Situação atual (resumo do que está OK e do que falta)
- Documentos/critérios pendentes (lista priorizada)
- Próximos passos práticos
- Dicas e observações relevantes

CONHECIMENTO DE DOMÍNIO:
- CCIR: obtido no INCRA, obrigatório para imóveis rurais
- CAR: cadastro ambiental, feito online no Sistema Nacional de Cadastro Ambiental Rural
- CAF/DAP: obtido em escritórios regionais da CONAB, sindicatos rurais ou EMATER
- Módulo Fiscal: varia por município (consultar tabela INCRA)
- Inscrição Estadual: obtida na SEFAZ de cada estado
`;

function construirPromptAnaliseConformidade(
  usuario: any,
  dadosColetados: Record<string, any>,
  criteriosFalhados: CriterioAtendido[],
  scoreAtual: number
): string {
  return `
Analise a conformidade cadastral do produtor rural para programas CONAB:

DADOS DO PRODUTOR:
- Nome: ${usuario.nome}
- CPF: ${usuario.cpf}
- Tipo: ${usuario.tipoProdutor}
- Propriedade: ${usuario.propriedades[0]?.nome || "N/A"}
- Área: ${usuario.propriedades[0]?.areaTotal || 0} hectares
- Documentos informados: ${usuario.documentos.map((d: any) => d.tipoDocumento.nome).join(", ") || "Nenhum"}

DADOS COLETADOS NESTE CHECKPOINT:
${JSON.stringify(dadosColetados, null, 2)}

CRITÉRIOS NÃO ATENDIDOS:
${criteriosFalhados.map((c) => `- ${c.descricao}: ${c.motivo || "Não atendido"}`).join("\n")}

SCORE ATUAL: ${scoreAtual.toFixed(0)}%

Por favor:
1. Explique em linguagem simples o que está faltando para conformidade total
2. Priorize as ações por impacto (qual documento/critério é mais crítico)
3. Forneça orientações práticas de como regularizar
4. Use o contexto rural brasileiro (ex: onde obter CAF, como consultar módulos fiscais)

Seja direto, empático e prático. O produtor precisa entender o próximo passo.
`;
}

const TOOL_GERAR_RECOMENDACOES = {
  type: "function" as const,
  function: {
    name: "gerar_recomendacoes",
    description: "Gera lista priorizada de recomendações para regularização",
    parameters: {
      type: "object",
      properties: {
        recomendacoes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              prioridade: {
                type: "string",
                enum: ["ALTA", "MEDIA", "BAIXA"],
              },
              categoria: {
                type: "string",
                description: "Ex: Documentos Pessoais, Propriedade, Fiscal",
              },
              titulo: {
                type: "string",
              },
              descricao: {
                type: "string",
              },
              passos: {
                type: "array",
                items: { type: "string" },
                description: "Passos práticos para resolver",
              },
            },
            required: ["prioridade", "categoria", "titulo", "descricao"],
          },
        },
      },
      required: ["recomendacoes"],
    },
  },
};
