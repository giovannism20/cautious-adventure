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
      trilhaPreRequisitoId: "trilha_cadastro_sican",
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
