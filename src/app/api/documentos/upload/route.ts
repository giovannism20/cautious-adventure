import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";
import { prisma } from "@/lib/db/client";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const usuarioId = formData.get("usuarioId") as string;
    const tipoDocumentoId = formData.get("tipoDocumentoId") as string;
    const checkpointId = formData.get("checkpointId") as string;

    if (!file || !usuarioId || !tipoDocumentoId) {
      return NextResponse.json(
        { error: "file, usuarioId, and tipoDocumentoId are required" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileExtension = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const filePath = join(process.cwd(), "uploads", fileName);

    await writeFile(filePath, buffer);

    const documento = await prisma.documento.create({
      data: {
        usuarioId,
        tipoDocumentoId,
        arquivoPath: filePath,
        arquivoNome: file.name,
        arquivoTipo: file.type,
        status: "informado",
      },
    });

    return NextResponse.json({
      success: true,
      documentoId: documento.id,
      fileName: file.name,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file: " + error.message },
      { status: 500 }
    );
  }
}
