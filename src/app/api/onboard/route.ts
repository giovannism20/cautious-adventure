// API de Onboarding - Criar novo usuário

import { prisma } from "@/lib/db/client";
import { inicializarProgressoUsuario } from "@/lib/gamification/progression";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nome, cpf, email, telefone, tipoProdutor } = body;

    if (!nome || !cpf || !email) {
      return NextResponse.json(
        { error: "Nome, CPF e email são obrigatórios" },
        { status: 400 }
      );
    }

    const usuarioExistente = await prisma.usuario.findFirst({
      where: {
        OR: [{ cpf }, { email }],
      },
    });

    if (usuarioExistente) {
      return NextResponse.json(
        { error: "CPF ou email já cadastrado" },
        { status: 400 }
      );
    }

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        cpf,
        email,
        telefone,
        tipoProdutor: tipoProdutor || "PF",
      },
    });

    await inicializarProgressoUsuario(usuario.id);

    const sessao = await prisma.sessao.create({
      data: {
        usuarioId: usuario.id,
      },
    });

    return NextResponse.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        nivel: usuario.nivel,
        titulo: usuario.tituloAtual,
        xp: usuario.xpTotal,
      },
      sessaoId: sessao.id,
    });
  } catch (error: any) {
    console.error("Erro no onboarding:", error);
    return NextResponse.json(
      { error: "Erro ao criar usuário: " + error.message },
      { status: 500 }
    );
  }
}
