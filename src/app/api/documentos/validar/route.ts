import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { prisma } from "@/lib/db/client";
import OpenAI from "openai";
import { adicionarXP } from "@/lib/gamification/xp-manager";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const XP_BONUS_DOCUMENTO_VALIDO = 15;
const XP_BONUS_DOCUMENTO_COMPLETO = 25;

export async function POST(request: NextRequest) {
  try {
    const { documentoId, tipoDocumento } = await request.json();

    if (!documentoId || !tipoDocumento) {
      return NextResponse.json(
        { error: "documentoId and tipoDocumento are required" },
        { status: 400 }
      );
    }

    const documento = await prisma.documento.findUnique({
      where: { id: documentoId },
      include: { tipoDocumento: true },
    });

    if (!documento || !documento.arquivoPath) {
      return NextResponse.json(
        { error: "Document not found or no file attached" },
        { status: 404 }
      );
    }

    const fileBuffer = await readFile(documento.arquivoPath);
    const base64Image = fileBuffer.toString("base64");
    const mimeType = documento.arquivoTipo || "image/jpeg";

    const prompt = `Você é um assistente especializado em validação de documentos brasileiros para programas agrícolas da CONAB.

Analise a imagem do documento fornecido e verifique:

TIPO DE DOCUMENTO ESPERADO: ${tipoDocumento.nome}
DESCRIÇÃO: ${tipoDocumento.descricao}
CATEGORIA: ${tipoDocumento.categoria}

Tarefas:
1. Identifique se a imagem contém o documento esperado
2. Verifique se o documento está legível
3. Extraia informações relevantes (números, datas, órgão emissor, etc.)
4. Avalie a qualidade e completude do documento
5. Indique se o documento é válido para os requisitos da CONAB

IMPORTANTE: Responda APENAS com o JSON puro, sem markdown, sem explicações, sem \`\`\`json. Apenas o objeto JSON.

Formato esperado:
{
  "valido": boolean,
  "legivel": boolean,
  "tipoCorreto": boolean,
  "qualidade": "alta" | "media" | "baixa",
  "informacoesExtraidas": {
    "numero": string | null,
    "orgaoEmissor": string | null,
    "dataEmissao": string | null,
    "dataValidade": string | null,
    "titular": string | null
  },
  "observacoes": string,
  "recomendacoes": string[],
  "scoreConformidade": number (0-100)
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
    });

    let resultText = response.choices[0].message.content || "{}";

    // Remove markdown code blocks if present
    resultText = resultText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    let validacao;
    try {
      validacao = JSON.parse(resultText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("Result text:", resultText);

      // Fallback: return default invalid document response
      validacao = {
        valido: false,
        legivel: false,
        tipoCorreto: false,
        qualidade: "baixa",
        informacoesExtraidas: {},
        observacoes: "Erro ao processar a resposta da IA. Tente novamente.",
        recomendacoes: ["Tente fazer upload novamente"],
        scoreConformidade: 0,
      };
    }

    console.log("Validação recebida:", JSON.stringify(validacao, null, 2));

    let xpBonus = 0;
    let novoStatus = "informado";

    // Check validation criteria
    const isValid = validacao.valido === true;
    const isLegivel = validacao.legivel === true;
    const isTipoCorreto = validacao.tipoCorreto === true;
    const score = validacao.scoreConformidade || 0;

    console.log("Critérios de validação:", {
      isValid,
      isLegivel,
      isTipoCorreto,
      score,
    });

    // Very flexible validation: any legible document with decent score gets XP
    if (isLegivel && score >= 50) {
      // High quality document
      if (score >= 80 && (isValid || isTipoCorreto)) {
        xpBonus = XP_BONUS_DOCUMENTO_COMPLETO;
        novoStatus = "validado";
        console.log(`Documento completo: +${xpBonus} XP`);
      } else {
        // Good enough document: legible with score >= 50
        xpBonus = XP_BONUS_DOCUMENTO_VALIDO;
        novoStatus = "validado";
        console.log(`Documento legível: +${xpBonus} XP (score: ${score})`);
      }
    } else if (isLegivel && score >= 30) {
      // Acceptable document: at least legible
      xpBonus = Math.floor(XP_BONUS_DOCUMENTO_VALIDO * 0.5); // 7 XP
      novoStatus = "validado";
      console.log(`Documento aceitável: +${xpBonus} XP (score: ${score})`);
    } else {
      novoStatus = "invalido";
      console.log("Documento inválido:", { isValid, isLegivel, isTipoCorreto, score });
    }

    // Helper function to parse dates safely
    const parseDate = (dateString: string | null | undefined): Date | null => {
      if (!dateString) return null;

      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        // Try parsing DD MM YYYY format
        const parts = dateString.replace(/\s+/g, ' ').trim().split(' ');
        if (parts.length === 3) {
          const [day, month, year] = parts;
          const parsedDate = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
          if (!isNaN(parsedDate.getTime())) {
            return parsedDate;
          }
        }
        return null;
      }
      return date;
    };

    const documentoAtualizado = await prisma.documento.update({
      where: { id: documentoId },
      data: {
        validacaoIAJson: JSON.stringify(validacao),
        xpBonus,
        status: novoStatus,
        numero: validacao.informacoesExtraidas?.numero || documento.numero,
        orgaoEmissor: validacao.informacoesExtraidas?.orgaoEmissor || documento.orgaoEmissor,
        dataEmissao: validacao.informacoesExtraidas?.dataEmissao
          ? parseDate(validacao.informacoesExtraidas.dataEmissao)
          : documento.dataEmissao,
        dataValidade: validacao.informacoesExtraidas?.dataValidade
          ? parseDate(validacao.informacoesExtraidas.dataValidade)
          : documento.dataValidade,
      },
    });

    if (xpBonus > 0) {
      await adicionarXP(
        documento.usuarioId,
        xpBonus,
        "documento_validado",
        {
          documentoId,
          descricao: `Documento validado: ${tipoDocumento.nome} (+${xpBonus} XP bônus)`,
        }
      );
    }

    return NextResponse.json({
      success: true,
      validacao,
      xpBonus,
      status: novoStatus,
      documento: {
        id: documentoAtualizado.id,
        status: documentoAtualizado.status,
        xpBonus: documentoAtualizado.xpBonus,
      },
    });
  } catch (error: any) {
    console.error("Validation error:", error);
    return NextResponse.json(
      { error: "Failed to validate document: " + error.message },
      { status: 500 }
    );
  }
}
