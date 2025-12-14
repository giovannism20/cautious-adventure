// Seed Data - Trilhas CONAB, Checkpoints, Programas e Tipos de Documentos

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Limpar dados existentes
  await prisma.validacaoCheckpoint.deleteMany();
  await prisma.progressoCheckpoint.deleteMany();
  await prisma.progressoTrilha.deleteMany();
  await prisma.conquistaUsuario.deleteMany();
  await prisma.historicoXP.deleteMany();
  await prisma.eligibilidadePrograma.deleteMany();
  await prisma.documento.deleteMany();
  await prisma.propriedade.deleteMany();
  await prisma.mensagem.deleteMany();
  await prisma.sessao.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.checkpoint.deleteMany();
  await prisma.trilha.deleteMany();
  await prisma.programa.deleteMany();
  await prisma.tipoDocumento.deleteMany();
  await prisma.conquista.deleteMany();

  // Tipos de Documentos
  console.log("📄 Criando tipos de documentos...");

  await prisma.tipoDocumento.createMany({
    data: [
      {
        id: "doc_cpf",
        nome: "CPF",
        descricao: "Cadastro de Pessoa Física",
        categoria: "pessoal",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN", "PAA", "PRONAF"]),
      },
      {
        id: "doc_rg",
        nome: "RG",
        descricao: "Registro Geral de Identidade",
        categoria: "pessoal",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN", "PAA", "PRONAF"]),
      },
      {
        id: "doc_comprovante_endereco",
        nome: "Comprovante de Endereço",
        descricao: "Comprovante de residência atualizado",
        categoria: "pessoal",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN", "PAA", "PRONAF"]),
      },
      {
        id: "doc_ccir",
        nome: "CCIR",
        descricao: "Certificado de Cadastro de Imóvel Rural (INCRA)",
        categoria: "propriedade",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN", "PAA", "PRONAF"]),
      },
      {
        id: "doc_car",
        nome: "CAR",
        descricao: "Cadastro Ambiental Rural",
        categoria: "ambiental",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN", "PAA", "PRONAF"]),
      },
      {
        id: "doc_inscricao_estadual",
        nome: "Inscrição Estadual",
        descricao: "Inscrição Estadual (SEFAZ)",
        categoria: "fiscal",
        obrigatorio: true,
        programasJson: JSON.stringify(["SICAN"]),
      },
      {
        id: "doc_caf",
        nome: "CAF/DAP",
        descricao: "Cadastro Nacional da Agricultura Familiar",
        categoria: "pessoal",
        obrigatorio: true,
        programasJson: JSON.stringify(["PAA", "PRONAF"]),
      },
      {
        id: "doc_generico",
        nome: "Documento",
        descricao: "Documento genérico para validação",
        categoria: "outros",
        obrigatorio: false,
        programasJson: JSON.stringify([]),
      },
    ],
  });

  // Programas CONAB
  console.log("🏛️ Criando programas...");

  await prisma.programa.createMany({
    data: [
      {
        id: "programa_sican",
        sigla: "SICAN",
        nome: "Sistema de Cadastro Nacional",
        descricao: "Cadastro base para acesso aos programas CONAB",
        requisitosJson: JSON.stringify({
          documentos: ["doc_cpf", "doc_rg", "doc_comprovante_endereco", "doc_ccir", "doc_car", "doc_inscricao_estadual"],
        }),
        ativo: true,
      },
      {
        id: "programa_paa",
        sigla: "PAA",
        nome: "Programa de Aquisição de Alimentos",
        descricao: "Programa de compra de alimentos da agricultura familiar",
        requisitosJson: JSON.stringify({
          areaMaximaModulos: 4,
          documentos: ["doc_caf"],
          percentualRendaAgricola: 50,
        }),
        ativo: true,
      },
      {
        id: "programa_pronaf",
        sigla: "PRONAF",
        nome: "Programa Nacional de Fortalecimento da Agricultura Familiar",
        descricao: "Crédito para agricultura familiar",
        requisitosJson: JSON.stringify({
          areaMaximaModulos: 4,
          documentos: ["doc_caf"],
          maoObraFamiliar: true,
        }),
        ativo: true,
      },
    ],
  });

  // Conquistas
  console.log("🏆 Criando conquistas...");

  const CONQUISTAS = [
    {
      id: "badge_primeira_trilha",
      nome: "Primeiros Passos 🌱",
      descricao: "Complete sua primeira trilha",
      icone: "🌱",
      categoria: "progresso",
      raridade: "comum",
      condicoesJson: JSON.stringify({ tipo: "completar_trilhas", quantidade: 1 }),
      xpBonus: 50,
    },
    {
      id: "badge_sican_completo",
      nome: "SICAN Validado 📋",
      descricao: "Complete o cadastro SICAN com sucesso",
      icone: "📋",
      categoria: "especial",
      raridade: "rara",
      condicoesJson: JSON.stringify({ tipo: "trilha_especifica", trilhaId: "trilha_cadastro_sican" }),
      xpBonus: 200,
    },
  ];

  for (const conquista of CONQUISTAS) {
    await prisma.conquista.create({ data: conquista });
  }

  // Trilha 1: Cadastro SICAN
  console.log("🛤️ Criando trilha SICAN...");

  await prisma.trilha.create({
    data: {
      id: "trilha_cadastro_sican",
      nome: "Cadastro SICAN",
      descricao: "Complete seu cadastro no Sistema CONAB",
      icone: "📋",
      ordem: 1,
      obrigatoria: true,
      // DESBLOQUEADA INICIALMENTE - Primeira trilha disponível
      xpTotal: 150,
      checkpoints: {
        create: [
          {
            id: "checkpoint_cpf_valido",
            nome: "Validar CPF/CNPJ",
            descricao: "Confirme seus dados pessoais básicos",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 10,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "cpf", label: "CPF", tipo: "text", obrigatorio: true },
                  { id: "nome", label: "Nome Completo", tipo: "text", obrigatorio: true },
                  { id: "data_nascimento", label: "Data de Nascimento", tipo: "date", obrigatorio: true },
                ],
                documentosNecessarios: ["doc_cpf"],
              },
            }),
          },
          {
            id: "checkpoint_rg_comprovante",
            nome: "RG e Comprovante de Endereço",
            descricao: "Informe seus documentos de identificação",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 15,
            checkpointPreRequisitoId: "checkpoint_cpf_valido",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "rg", label: "Número do RG", tipo: "text", obrigatorio: true },
                  { id: "orgao_emissor", label: "Órgão Emissor", tipo: "text", obrigatorio: true },
                  { id: "cep", label: "CEP", tipo: "text", obrigatorio: true },
                  { id: "logradouro", label: "Logradouro", tipo: "text", obrigatorio: true },
                  { id: "municipio", label: "Município", tipo: "text", obrigatorio: true },
                  { id: "uf", label: "UF", tipo: "select", obrigatorio: true, opcoes: ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"] },
                ],
                documentosNecessarios: ["doc_rg", "doc_comprovante_endereco"],
              },
            }),
          },
          {
            id: "checkpoint_ccir_incra",
            nome: "CCIR (INCRA)",
            descricao: "Cadastro da propriedade rural no INCRA",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_rg_comprovante",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "numero_ccir", label: "Número CCIR", tipo: "text", obrigatorio: true },
                  { id: "area_total", label: "Área Total (ha)", tipo: "number", obrigatorio: true },
                  { id: "municipio_propriedade", label: "Município da Propriedade", tipo: "text", obrigatorio: true },
                ],
                documentosNecessarios: ["doc_ccir"],
              },
            }),
          },
          {
            id: "checkpoint_car",
            nome: "CAR (Cadastro Ambiental Rural)",
            descricao: "Regularização ambiental da propriedade",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_ccir_incra",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "numero_car", label: "Número CAR", tipo: "text", obrigatorio: true },
                  { id: "data_cadastro_car", label: "Data do Cadastro", tipo: "date", obrigatorio: true },
                  { id: "situacao_car", label: "Situação", tipo: "select", obrigatorio: true, opcoes: ["Ativo", "Pendente", "Cancelado"] },
                ],
                documentosNecessarios: ["doc_car"],
              },
            }),
          },
          {
            id: "checkpoint_inscricao_estadual",
            nome: "Inscrição Estadual (SEFAZ)",
            descricao: "Regularização fiscal estadual",
            ordem: 5,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_car",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "numero_ie", label: "Número da Inscrição Estadual", tipo: "text", obrigatorio: true },
                  { id: "situacao_ie", label: "Situação Cadastral", tipo: "select", obrigatorio: true, opcoes: ["Ativo", "Suspenso", "Baixado"] },
                ],
                documentosNecessarios: ["doc_inscricao_estadual"],
              },
            }),
          },
          {
            id: "checkpoint_validacao_sican",
            nome: "Validação SICAN",
            descricao: "Verifique sua conformidade para o SICAN",
            ordem: 6,
            tipo: "validacao",
            xpRecompensa: 50,
            checkpointPreRequisitoId: "checkpoint_inscricao_estadual",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_doc_pessoal",
                    descricao: "Documentos pessoais completos",
                    peso: 0.3,
                    verificador: "documento",
                    parametros: { documentos: ["doc_cpf", "doc_rg", "doc_comprovante_endereco"] },
                  },
                  {
                    id: "crit_doc_propriedade",
                    descricao: "Documentos da propriedade completos",
                    peso: 0.4,
                    verificador: "documento",
                    parametros: { documentos: ["doc_ccir", "doc_car"] },
                  },
                  {
                    id: "crit_fiscal",
                    descricao: "Regularidade fiscal",
                    peso: 0.3,
                    verificador: "documento",
                    parametros: { documentos: ["doc_inscricao_estadual"] },
                  },
                ],
                scoreMinimo: 80,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 2: Enquadramento PAA
  console.log("🛤️ Criando trilha PAA...");

  await prisma.trilha.create({
    data: {
      id: "trilha_enquadramento_paa",
      nome: "Enquadramento PAA",
      descricao: "Programa de Aquisição de Alimentos",
      icone: "🌽",
      ordem: 2,
      obrigatoria: false,
      trilhaPreRequisitoId: "trilha_cadastro_sican", // BLOQUEADA - Precisa de cadastro SICAN
      xpTotal: 100,
      checkpoints: {
        create: [
          {
            id: "checkpoint_caf",
            nome: "CAF (Agricultura Familiar)",
            descricao: "Cadastro Nacional da Agricultura Familiar",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 25,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "numero_caf", label: "Número CAF/DAP", tipo: "text", obrigatorio: true },
                  { id: "data_emissao_caf", label: "Data de Emissão", tipo: "date", obrigatorio: true },
                ],
                documentosNecessarios: ["doc_caf"],
              },
            }),
          },
          {
            id: "checkpoint_area_modulos",
            nome: "Limite de Área",
            descricao: "Verificar área da propriedade (máx 4 módulos fiscais)",
            ordem: 2,
            tipo: "validacao",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_caf",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_area_maxima",
                    descricao: "Área não excede 4 módulos fiscais",
                    peso: 1.0,
                    verificador: "valor",
                    parametros: { campo: "numeroModulosFiscais", operador: "<=", valor: 4 },
                  },
                ],
                scoreMinimo: 100,
              },
            }),
          },
          {
            id: "checkpoint_renda_familiar",
            nome: "Renda Familiar",
            descricao: "Declarar renda anual familiar",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 15,
            checkpointPreRequisitoId: "checkpoint_area_modulos",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "renda_anual_familiar", label: "Renda Anual Familiar (R$)", tipo: "number", obrigatorio: true },
                  { id: "percentual_renda_agricola", label: "% Renda Agrícola", tipo: "number", obrigatorio: true },
                ],
              },
            }),
          },
          {
            id: "checkpoint_validacao_paa",
            nome: "Validação PAA",
            descricao: "Verifique elegibilidade para o PAA",
            ordem: 4,
            tipo: "validacao",
            xpRecompensa: 40,
            checkpointPreRequisitoId: "checkpoint_renda_familiar",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_possui_caf",
                    descricao: "Possui CAF válido",
                    peso: 0.4,
                    verificador: "documento",
                    parametros: { documentos: ["doc_caf"] },
                  },
                  {
                    id: "crit_area_ok",
                    descricao: "Área dentro do limite",
                    peso: 0.3,
                    verificador: "valor",
                    parametros: { campo: "numeroModulosFiscais", operador: "<=", valor: 4 },
                  },
                  {
                    id: "crit_renda_agricola",
                    descricao: "Renda majoritariamente agrícola",
                    peso: 0.3,
                    verificador: "valor",
                    parametros: { campo: "percentual_renda_agricola", operador: ">=", valor: 50 },
                  },
                ],
                scoreMinimo: 75,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 3: ZARC - Proagro e Seguro Rural
  console.log("🛤️ Criando trilha ZARC...");

  await prisma.trilha.create({
    data: {
      id: "trilha_zarc",
      nome: "ZARC - Proagro e Seguro Rural",
      descricao: "Zoneamento Agrícola de Risco Climático para acessar Proagro e Seguro Rural",
      icone: "🌦️",
      ordem: 3,
      obrigatoria: false,
      trilhaPreRequisitoId: null, // DESBLOQUEADA! Pode iniciar sem cadastro
      xpTotal: 120,
      checkpoints: {
        create: [
          {
            id: "checkpoint_zarc_localizacao",
            nome: "Localização e Cultivo",
            descricao: "Informações sobre localização da propriedade e cultivo planejado",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 20,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "cultura_principal", label: "Cultura Principal", tipo: "select", obrigatorio: true, opcoes: ["Soja", "Milho", "Feijão", "Arroz", "Trigo", "Café", "Algodão", "Mandioca"] },
                  { id: "area_cultivo", label: "Área de Cultivo (ha)", tipo: "number", obrigatorio: true },
                  { id: "municipio_cultivo", label: "Município", tipo: "text", obrigatorio: true },
                  { id: "uf_cultivo", label: "UF", tipo: "select", obrigatorio: true, opcoes: ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_zarc_janela_plantio",
            nome: "Janela de Plantio",
            descricao: "Definir período de plantio conforme ZARC",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_zarc_localizacao",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "data_plantio_inicio", label: "Data Início do Plantio", tipo: "date", obrigatorio: true },
                  { id: "data_plantio_fim", label: "Data Fim do Plantio", tipo: "date", obrigatorio: true },
                  { id: "safra", label: "Safra", tipo: "select", obrigatorio: true, opcoes: ["Primeira Safra", "Segunda Safra (Safrinha)", "Terceira Safra"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_zarc_tipo_solo",
            nome: "Tipo de Solo",
            descricao: "Classificação do solo da propriedade",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_zarc_janela_plantio",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "tipo_solo", label: "Tipo de Solo", tipo: "select", obrigatorio: true, opcoes: ["Tipo 1 (>55% argila)", "Tipo 2 (35-55% argila)", "Tipo 3 (<35% argila)"] },
                  { id: "capacidade_retencao_agua", label: "Capacidade de Retenção de Água", tipo: "select", obrigatorio: true, opcoes: ["Alta", "Média", "Baixa"] },
                  { id: "analise_solo_data", label: "Data da Última Análise de Solo", tipo: "date", obrigatorio: false },
                ],
              },
            }),
          },
          {
            id: "checkpoint_zarc_ciclo_cultivar",
            nome: "Ciclo da Cultivar",
            descricao: "Informações sobre a cultivar e seu ciclo",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_zarc_tipo_solo",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "nome_cultivar", label: "Nome da Cultivar", tipo: "text", obrigatorio: true },
                  { id: "ciclo_cultivar", label: "Ciclo", tipo: "select", obrigatorio: true, opcoes: ["Precoce (<100 dias)", "Médio (100-120 dias)", "Tardio (>120 dias)"] },
                  { id: "grupo_maturacao", label: "Grupo de Maturação", tipo: "text", obrigatorio: false },
                ],
              },
            }),
          },
          {
            id: "checkpoint_zarc_validacao",
            nome: "Validação ZARC",
            descricao: "Verificar conformidade com ZARC para Proagro/Seguro Rural",
            ordem: 5,
            tipo: "validacao",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_zarc_ciclo_cultivar",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_dados_completos",
                    descricao: "Informações completas sobre cultivo",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["cultura_principal", "area_cultivo", "data_plantio_inicio", "tipo_solo", "ciclo_cultivar"] },
                  },
                  {
                    id: "crit_janela_plantio",
                    descricao: "Janela de plantio definida",
                    peso: 0.4,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["data_plantio_inicio", "data_plantio_fim", "safra"] },
                  },
                  {
                    id: "crit_caracterizacao_solo",
                    descricao: "Solo caracterizado adequadamente",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["tipo_solo", "capacidade_retencao_agua"] },
                  },
                ],
                scoreMinimo: 80,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 4: Embrapa - Práticas Resilientes
  console.log("🛤️ Criando trilha Embrapa...");

  await prisma.trilha.create({
    data: {
      id: "trilha_embrapa_resiliente",
      nome: "Agricultura Resiliente Embrapa",
      descricao: "Práticas sustentáveis para agricultura familiar resiliente",
      icone: "🌱",
      ordem: 4,
      obrigatoria: false,
      trilhaPreRequisitoId: null, // DESBLOQUEADA! Práticas agrícolas não precisam de cadastro
      xpTotal: 140,
      checkpoints: {
        create: [
          {
            id: "checkpoint_embrapa_consorcio",
            nome: "Consórcio e Rotação",
            descricao: "Práticas de consórcio e rotação de culturas",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 25,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "pratica_consorcio", label: "Pratica Consórcio?", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Pretendo iniciar"] },
                  { id: "culturas_consorciadas", label: "Culturas Consorciadas", tipo: "text", obrigatorio: false },
                  { id: "pratica_rotacao", label: "Pratica Rotação de Culturas?", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Pretendo iniciar"] },
                  { id: "sequencia_rotacao", label: "Sequência de Rotação", tipo: "text", obrigatorio: false },
                ],
              },
            }),
          },
          {
            id: "checkpoint_embrapa_praticas_atuais",
            nome: "Práticas Atuais",
            descricao: "Levantamento das práticas agrícolas atuais",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_embrapa_consorcio",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "sistema_cultivo", label: "Sistema de Cultivo", tipo: "select", obrigatorio: true, opcoes: ["Monocultura", "Policultivo", "Agrofloresta", "Misto"] },
                  { id: "uso_agrotoxicos", label: "Uso de Agrotóxicos", tipo: "select", obrigatorio: true, opcoes: ["Convencional", "Reduzido", "Mínimo", "Não usa"] },
                  { id: "adubacao_tipo", label: "Tipo de Adubação", tipo: "select", obrigatorio: true, opcoes: ["Química", "Orgânica", "Mista", "Sem adubação"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_embrapa_solo_agua",
            nome: "Manejo de Solo e Água",
            descricao: "Práticas de conservação de solo e gestão hídrica",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_embrapa_praticas_atuais",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "pratica_conservacao_solo", label: "Práticas de Conservação", tipo: "select", obrigatorio: true, opcoes: ["Plantio direto", "Terraceamento", "Curvas de nível", "Cobertura vegetal", "Múltiplas práticas", "Nenhuma"] },
                  { id: "sistema_irrigacao", label: "Sistema de Irrigação", tipo: "select", obrigatorio: true, opcoes: ["Não possui", "Aspersão", "Gotejamento", "Sulcos", "Inundação"] },
                  { id: "captacao_agua_chuva", label: "Captação de Água da Chuva", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Em planejamento"] },
                  { id: "pratica_compostagem", label: "Pratica Compostagem", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Pretendo iniciar"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_embrapa_sementes",
            nome: "Escolha e Tratamento de Sementes",
            descricao: "Seleção e manejo de sementes",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_embrapa_solo_agua",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "origem_sementes", label: "Origem das Sementes", tipo: "select", obrigatorio: true, opcoes: ["Própria", "Certificada", "Mista", "Crioula"] },
                  { id: "tratamento_sementes", label: "Tratamento de Sementes", tipo: "select", obrigatorio: true, opcoes: ["Químico", "Biológico", "Sem tratamento", "Misto"] },
                  { id: "armazenamento_sementes", label: "Armazenamento Adequado", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Parcialmente"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_embrapa_pos_colheita",
            nome: "Pós-Colheita",
            descricao: "Práticas de pós-colheita e armazenamento",
            ordem: 5,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_embrapa_sementes",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_estrutura_armazenamento", label: "Possui Estrutura de Armazenamento", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Compartilhada"] },
                  { id: "tipo_armazenamento", label: "Tipo de Armazenamento", tipo: "select", obrigatorio: false, opcoes: ["Galpão", "Silo", "Tulha", "Paiol", "Outro"] },
                  { id: "controle_umidade", label: "Controle de Umidade", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Às vezes"] },
                  { id: "controle_pragas_pos_colheita", label: "Controle de Pragas", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Às vezes"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_embrapa_validacao",
            nome: "Avaliação de Resiliência",
            descricao: "Verificar nível de adoção de práticas resilientes",
            ordem: 6,
            tipo: "validacao",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_embrapa_pos_colheita",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_diversificacao",
                    descricao: "Diversificação de culturas",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["pratica_consorcio", "pratica_rotacao", "sistema_cultivo"] },
                  },
                  {
                    id: "crit_conservacao",
                    descricao: "Práticas de conservação",
                    peso: 0.4,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["pratica_conservacao_solo", "sistema_irrigacao", "pratica_compostagem"] },
                  },
                  {
                    id: "crit_manejo_sustentavel",
                    descricao: "Manejo sustentável",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["origem_sementes", "controle_umidade", "controle_pragas_pos_colheita"] },
                  },
                ],
                scoreMinimo: 70,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 5: Legislação Ambiental
  console.log("🛤️ Criando trilha Legislação Ambiental...");

  await prisma.trilha.create({
    data: {
      id: "trilha_legislacao_ambiental",
      nome: "Conformidade Ambiental",
      descricao: "Adequação à legislação ambiental brasileira",
      icone: "🌳",
      ordem: 5,
      obrigatoria: false,
      trilhaPreRequisitoId: null, // DESBLOQUEADA! Conhecimento ambiental independe de cadastro
      xpTotal: 130,
      checkpoints: {
        create: [
          {
            id: "checkpoint_ambiental_reserva_legal",
            nome: "Reserva Legal",
            descricao: "Verificação da Reserva Legal da propriedade",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 30,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_reserva_legal", label: "Possui Reserva Legal Averbada", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Em regularização"] },
                  { id: "area_reserva_legal", label: "Área de Reserva Legal (ha)", tipo: "number", obrigatorio: false },
                  { id: "percentual_reserva_legal", label: "Percentual da Propriedade", tipo: "number", obrigatorio: false },
                  { id: "situacao_reserva_legal", label: "Situação", tipo: "select", obrigatorio: true, opcoes: ["Regular", "Déficit", "Compensação", "Em recomposição"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_ambiental_app",
            nome: "Áreas de Preservação Permanente",
            descricao: "APP - nascentes, rios, encostas",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_ambiental_reserva_legal",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_app", label: "Possui APP na Propriedade", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não"] },
                  { id: "tipos_app", label: "Tipos de APP", tipo: "text", obrigatorio: false },
                  { id: "area_app_total", label: "Área Total de APP (ha)", tipo: "number", obrigatorio: false },
                  { id: "situacao_app", label: "Situação das APP", tipo: "select", obrigatorio: true, opcoes: ["Preservadas", "Degradadas", "Em recuperação", "Não aplicável"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_ambiental_licenciamento",
            nome: "Licenciamento Ambiental",
            descricao: "Licenças e autorizações ambientais",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_ambiental_app",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_licenca_ambiental", label: "Possui Licença Ambiental", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Não necessária", "Em processo"] },
                  { id: "tipo_licenca", label: "Tipo de Licença", tipo: "select", obrigatorio: false, opcoes: ["LP (Prévia)", "LI (Instalação)", "LO (Operação)", "LAU (Autorização Única)"] },
                  { id: "orgao_licenciador", label: "Órgão Licenciador", tipo: "text", obrigatorio: false },
                  { id: "data_validade_licenca", label: "Data de Validade", tipo: "date", obrigatorio: false },
                ],
              },
            }),
          },
          {
            id: "checkpoint_ambiental_recursos_hidricos",
            nome: "Recursos Hídricos",
            descricao: "Outorga de uso de água",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_ambiental_licenciamento",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "utiliza_recursos_hidricos", label: "Utiliza Recursos Hídricos", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não"] },
                  { id: "possui_outorga", label: "Possui Outorga de Água", tipo: "select", obrigatorio: false, opcoes: ["Sim", "Não", "Dispensada", "Em processo"] },
                  { id: "fonte_agua", label: "Fonte de Água", tipo: "select", obrigatorio: false, opcoes: ["Rio/córrego", "Poço", "Nascente", "Açude", "Múltiplas fontes"] },
                  { id: "finalidade_uso_agua", label: "Finalidade", tipo: "select", obrigatorio: false, opcoes: ["Irrigação", "Dessedentação animal", "Consumo humano", "Múltiplas finalidades"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_ambiental_validacao",
            nome: "Validação Ambiental",
            descricao: "Verificar conformidade ambiental",
            ordem: 5,
            tipo: "validacao",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_ambiental_recursos_hidricos",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_reserva_legal_ok",
                    descricao: "Reserva Legal regular",
                    peso: 0.35,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["possui_reserva_legal", "situacao_reserva_legal"] },
                  },
                  {
                    id: "crit_app_ok",
                    descricao: "APP preservadas ou em recuperação",
                    peso: 0.35,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["possui_app", "situacao_app"] },
                  },
                  {
                    id: "crit_licencas_ok",
                    descricao: "Licenças e outorgas regulares",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["possui_licenca_ambiental", "possui_outorga"] },
                  },
                ],
                scoreMinimo: 75,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 6: Certificação Orgânica
  console.log("🛤️ Criando trilha Certificação Orgânica...");

  await prisma.trilha.create({
    data: {
      id: "trilha_certificacao_organica",
      nome: "Certificação Orgânica",
      descricao: "Processo para obtenção de certificação orgânica",
      icone: "🌿",
      ordem: 6,
      obrigatoria: false,
      trilhaPreRequisitoId: null, // DESBLOQUEADA! Aprendizado sobre orgânicos independe de cadastro
      xpTotal: 150,
      checkpoints: {
        create: [
          {
            id: "checkpoint_organico_introducao",
            nome: "Princípios da Agricultura Orgânica",
            descricao: "Entendimento dos princípios orgânicos",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 20,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "conhece_agricultura_organica", label: "Conhece os Princípios da Agricultura Orgânica", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Parcialmente", "Não"] },
                  { id: "motivo_interesse_organico", label: "Motivo do Interesse", tipo: "select", obrigatorio: true, opcoes: ["Melhor preço", "Saúde", "Meio ambiente", "Certificação existente", "Múltiplos motivos"] },
                  { id: "tempo_livre_insumos", label: "Há Quanto Tempo Não Usa Agrotóxicos Sintéticos", tipo: "select", obrigatorio: true, opcoes: ["Nunca usei", "Menos de 1 ano", "1-2 anos", "Mais de 2 anos"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_organico_praticas_atuais",
            nome: "Práticas Atuais",
            descricao: "Levantamento de práticas de manejo",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_organico_introducao",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "usa_agrotoxicos_sinteticos", label: "Usa Agrotóxicos Sintéticos", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Raramente"] },
                  { id: "usa_fertilizantes_sinteticos", label: "Usa Fertilizantes Químicos Sintéticos", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Raramente"] },
                  { id: "usa_ogm", label: "Usa Sementes Transgênicas (OGM)", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não"] },
                  { id: "praticas_organicas_atuais", label: "Práticas Orgânicas Atuais", tipo: "text", obrigatorio: false },
                ],
              },
            }),
          },
          {
            id: "checkpoint_organico_transicao",
            nome: "Período de Transição",
            descricao: "Planejamento do período de conversão",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_organico_praticas_atuais",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "inicio_transicao", label: "Pretende Iniciar Transição Quando", tipo: "select", obrigatorio: true, opcoes: ["Imediatamente", "Próxima safra", "Em 6 meses", "Em 1 ano", "Já está em transição"] },
                  { id: "culturas_transicao", label: "Culturas para Conversão", tipo: "text", obrigatorio: true },
                  { id: "area_transicao", label: "Área em Transição (ha)", tipo: "number", obrigatorio: true },
                  { id: "suporte_tecnico", label: "Possui Suporte Técnico", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Em busca"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_organico_plano_manejo",
            nome: "Plano de Manejo Orgânico",
            descricao: "Elaboração do plano de manejo",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_organico_transicao",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "controle_pragas_organico", label: "Estratégia de Controle de Pragas", tipo: "select", obrigatorio: true, opcoes: ["Controle biológico", "Plantas repelentes", "Manejo integrado", "Ainda não definido"] },
                  { id: "fertilizacao_organica", label: "Estratégia de Fertilização", tipo: "select", obrigatorio: true, opcoes: ["Compostagem", "Adubação verde", "Biofertilizantes", "Combinação de métodos", "Ainda não definido"] },
                  { id: "controle_plantas_invasoras", label: "Controle de Plantas Invasoras", tipo: "select", obrigatorio: true, opcoes: ["Manual", "Mecânico", "Cobertura morta", "Combinação", "Ainda não definido"] },
                  { id: "registro_atividades", label: "Possui Sistema de Registro de Atividades", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Em desenvolvimento"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_organico_certificadora",
            nome: "Escolha da Certificadora",
            descricao: "Seleção do mecanismo de certificação",
            ordem: 5,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_organico_plano_manejo",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "tipo_certificacao", label: "Tipo de Certificação Pretendida", tipo: "select", obrigatorio: true, opcoes: ["Certificação por Auditoria", "Sistema Participativo de Garantia (SPG)", "Controle Social (OCS)", "Ainda não decidiu"] },
                  { id: "certificadora_escolhida", label: "Certificadora/SPG", tipo: "text", obrigatorio: false },
                  { id: "associacao_produtores", label: "Participa de Associação de Produtores", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Pretendo participar"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_organico_validacao",
            nome: "Validação para Certificação",
            descricao: "Verificar prontidão para certificação orgânica",
            ordem: 6,
            tipo: "validacao",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_organico_certificadora",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_livre_insumos_proibidos",
                    descricao: "Livre de insumos proibidos",
                    peso: 0.35,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["usa_agrotoxicos_sinteticos", "usa_fertilizantes_sinteticos", "usa_ogm"] },
                  },
                  {
                    id: "crit_plano_manejo",
                    descricao: "Plano de manejo orgânico elaborado",
                    peso: 0.35,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["controle_pragas_organico", "fertilizacao_organica", "registro_atividades"] },
                  },
                  {
                    id: "crit_certificacao_definida",
                    descricao: "Tipo de certificação definido",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["tipo_certificacao", "associacao_produtores"] },
                  },
                ],
                scoreMinimo: 75,
              },
            }),
          },
        ],
      },
    },
  });

  // Trilha 7: PNAE - Programa Nacional de Alimentação Escolar
  console.log("🛤️ Criando trilha PNAE...");

  await prisma.trilha.create({
    data: {
      id: "trilha_pnae",
      nome: "PNAE - Alimentação Escolar",
      descricao: "Programa Nacional de Alimentação Escolar",
      icone: "🍎",
      ordem: 7,
      obrigatoria: false,
      trilhaPreRequisitoId: "trilha_enquadramento_paa", // BLOQUEADA - Precisa de enquadramento PAA
      xpTotal: 120,
      checkpoints: {
        create: [
          {
            id: "checkpoint_pnae_capacidade_producao",
            nome: "Capacidade de Produção",
            descricao: "Levantamento da capacidade produtiva para alimentação escolar",
            ordem: 1,
            tipo: "coleta",
            xpRecompensa: 25,
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "produtos_fornecimento", label: "Produtos para Fornecimento", tipo: "text", obrigatorio: true },
                  { id: "capacidade_producao_mensal", label: "Capacidade de Produção Mensal (kg)", tipo: "number", obrigatorio: true },
                  { id: "sazonalidade_producao", label: "Sazonalidade", tipo: "select", obrigatorio: true, opcoes: ["Ano todo", "Safra específica", "Intermitente"] },
                  { id: "forma_venda", label: "Forma de Venda", tipo: "select", obrigatorio: true, opcoes: ["Individual", "Associação/Cooperativa"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_pnae_seguranca_alimentar",
            nome: "Segurança Alimentar e Higiene",
            descricao: "Boas práticas de produção e higiene",
            ordem: 2,
            tipo: "coleta",
            xpRecompensa: 30,
            checkpointPreRequisitoId: "checkpoint_pnae_capacidade_producao",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_boas_praticas", label: "Aplica Boas Práticas de Fabricação", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Parcialmente", "Não", "Em treinamento"] },
                  { id: "local_higienizacao", label: "Possui Local para Higienização dos Produtos", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Compartilhado"] },
                  { id: "agua_tratada", label: "Usa Água Tratada/Potável", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não"] },
                  { id: "controle_qualidade", label: "Realiza Controle de Qualidade", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Às vezes"] },
                ],
              },
            }),
          },
          {
            id: "checkpoint_pnae_proposta",
            nome: "Proposta de Fornecimento",
            descricao: "Elaboração da proposta para alimentação escolar",
            ordem: 3,
            tipo: "coleta",
            xpRecompensa: 25,
            checkpointPreRequisitoId: "checkpoint_pnae_seguranca_alimentar",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "municipio_fornecimento", label: "Município de Fornecimento", tipo: "text", obrigatorio: true },
                  { id: "escolas_atendidas", label: "Número de Escolas a Atender", tipo: "number", obrigatorio: true },
                  { id: "frequencia_entrega", label: "Frequência de Entrega", tipo: "select", obrigatorio: true, opcoes: ["Semanal", "Quinzenal", "Mensal"] },
                  { id: "produtos_prioritarios", label: "Produtos Prioritários", tipo: "text", obrigatorio: true },
                ],
              },
            }),
          },
          {
            id: "checkpoint_pnae_logistica",
            nome: "Logística de Entrega",
            descricao: "Planejamento logístico para entrega",
            ordem: 4,
            tipo: "coleta",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_pnae_proposta",
            configJson: JSON.stringify({
              tipo: "coleta",
              coleta: {
                campos: [
                  { id: "possui_transporte", label: "Possui Transporte Próprio", tipo: "select", obrigatorio: true, opcoes: ["Sim", "Não", "Compartilhado"] },
                  { id: "tipo_transporte", label: "Tipo de Transporte", tipo: "select", obrigatorio: false, opcoes: ["Caminhão", "Caminhonete", "Utilitário", "Outro"] },
                  { id: "condicoes_transporte", label: "Condições do Transporte", tipo: "select", obrigatorio: true, opcoes: ["Refrigerado", "Coberto", "Aberto", "Misto"] },
                  { id: "distancia_entrega", label: "Distância Média de Entrega (km)", tipo: "number", obrigatorio: true },
                ],
              },
            }),
          },
          {
            id: "checkpoint_pnae_validacao",
            nome: "Validação PNAE",
            descricao: "Verificar elegibilidade para o PNAE",
            ordem: 5,
            tipo: "validacao",
            xpRecompensa: 20,
            checkpointPreRequisitoId: "checkpoint_pnae_logistica",
            configJson: JSON.stringify({
              tipo: "validacao",
              validacao: {
                criterios: [
                  {
                    id: "crit_capacidade_producao",
                    descricao: "Capacidade de produção adequada",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["produtos_fornecimento", "capacidade_producao_mensal", "sazonalidade_producao"] },
                  },
                  {
                    id: "crit_seguranca_alimentar",
                    descricao: "Boas práticas e segurança alimentar",
                    peso: 0.4,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["possui_boas_praticas", "agua_tratada", "controle_qualidade"] },
                  },
                  {
                    id: "crit_logistica",
                    descricao: "Logística de entrega viável",
                    peso: 0.3,
                    verificador: "campos_preenchidos",
                    parametros: { campos: ["possui_transporte", "condicoes_transporte", "distancia_entrega"] },
                  },
                ],
                scoreMinimo: 75,
              },
            }),
          },
        ],
      },
    },
  });

  console.log("✅ Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
