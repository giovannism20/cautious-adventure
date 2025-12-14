"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import type { TrilhaCompleta } from "@/types/trilha";

export default function TrilhaPage() {
  const router = useRouter();
  const params = useParams();
  const [trilha, setTrilha] = useState<TrilhaCompleta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usuarioId = localStorage.getItem("usuarioId");
    if (!usuarioId) {
      router.push("/onboard");
      return;
    }

    loadTrilha(usuarioId);
  }, [params.id, router]);

  const loadTrilha = async (usuarioId: string) => {
    try {
      const response = await fetch(
        `/api/trilhas/${params.id}?usuarioId=${usuarioId}`
      );
      if (!response.ok) throw new Error("Erro ao carregar trilha");
      const data = await response.json();
      setTrilha(data);
    } catch (error) {
      console.error("Erro:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !trilha) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Carregando trilha...</div>
      </div>
    );
  }

  const STATUS_COLORS = {
    bloqueado: "bg-gray-300 border-gray-400",
    desbloqueado: "bg-blue-100 border-blue-400 hover:scale-105 cursor-pointer",
    em_progresso:
      "bg-yellow-100 border-yellow-500 hover:scale-105 cursor-pointer",
    concluido: "bg-green-100 border-green-500",
  };

  const STATUS_ICONS = {
    bloqueado: "🔒",
    desbloqueado: "✨",
    em_progresso: "⏳",
    concluido: "✅",
  };

  return (
    <div className="bg-gradient-to-br from-green-50 via-blue-50 to-green-100 py-16">
      <div className="container mx-auto px-4 pb-8">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="inline-block mb-6 text-green-600 hover:text-green-700 font-semibold"
        >
          ← Voltar ao Dashboard
        </Link>

        {/* Header da Trilha */}
        <div className="text-center mb-12">
          <div className="text-8xl mb-4">{trilha.icone}</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {trilha.nome}
          </h1>
          <p className="text-xl text-gray-600 mb-6">{trilha.descricao}</p>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progresso</span>
              <span>
                {trilha.progresso.checkpointsCompletos}/
                {trilha.progresso.checkpointsTotal}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${trilha.progresso.percentual}%` }}
              />
            </div>
            <div className="mt-2 text-sm text-gray-500">
              {trilha.progresso.xpGanho} / {trilha.xpTotal} XP
            </div>
          </div>
        </div>

        <div
          className="max-w-2xl mx-auto relative pb-20"
          style={{ minHeight: `${trilha.checkpoints.length * 350 + 200}px` }}
        >
          <svg
            className="absolute left-1/2 top-0 -translate-x-1/2 pointer-events-none"
            width="600"
            height={`${trilha.checkpoints.length * 350 + 100}px`}
            preserveAspectRatio="xMidYMin meet"
            style={{
              zIndex: 0
            }}
          >
            <defs>
              <linearGradient id="pathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>

            <path
              d={(() => {
                let path = "";
                trilha.checkpoints.forEach((_, index) => {
                  const y = index * 350 + 120;
                  const isLeft = index % 2 === 0;
                  const x = isLeft ? 150 : 450;

                  if (index === 0) {
                    path = `M ${x} ${y}`;
                  } else {
                    const prevIsLeft = (index - 1) % 2 === 0;
                    const prevX = prevIsLeft ? 150 : 450;
                    const prevY = (index - 1) * 350 + 120;
                    const controlX1 = prevX;
                    const controlY1 = prevY + 120;
                    const controlX2 = x;
                    const controlY2 = y - 120;

                    path += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${x} ${y}`;
                  }
                });
                return path;
              })()}
              fill="none"
              stroke="#d1d5db"
              strokeWidth="12"
              strokeLinecap="round"
            />

            <path
              d={(() => {
                let path = "";
                const completedCount = trilha.checkpoints.filter(
                  (c) => c.status === "concluido"
                ).length;

                trilha.checkpoints.forEach((_, index) => {
                  if (index > completedCount) return;

                  const y = index * 350 + 120;
                  const isLeft = index % 2 === 0;
                  const x = isLeft ? 150 : 450;

                  if (index === 0) {
                    path = `M ${x} ${y}`;
                  } else {
                    const prevIsLeft = (index - 1) % 2 === 0;
                    const prevX = prevIsLeft ? 150 : 450;
                    const prevY = (index - 1) * 350 + 120;
                    const controlX1 = prevX;
                    const controlY1 = prevY + 120;
                    const controlX2 = x;
                    const controlY2 = y - 120;

                    path += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${x} ${y}`;
                  }
                });
                return path;
              })()}
              fill="none"
              stroke="url(#pathGradient)"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {trilha.checkpoints.map((checkpoint, index) => {
              const isLeft = index % 2 === 0;
              const x = isLeft ? 150 : 450;
              const y = index * 350 + 120;
              const isCompleted = checkpoint.status === "concluido";
              const isActive = checkpoint.status === "em_progresso";

              return (
                <g key={`marker-${index}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r="20"
                    fill={isCompleted ? "#10b981" : isActive ? "#fbbf24" : "#e5e7eb"}
                    stroke={isCompleted ? "#059669" : isActive ? "#f59e0b" : "#d1d5db"}
                    strokeWidth="4"
                  />
                  {isCompleted && (
                    <path
                      d={`M ${x - 8} ${y} L ${x - 3} ${y + 5} L ${x + 8} ${y - 6}`}
                      stroke="#fff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div style={{ position: 'relative', zIndex: 1 }}>
            {trilha.checkpoints.map((checkpoint, index) => {
              const isLeft = index % 2 === 0;
              const isInteractive = ["desbloqueado", "em_progresso"].includes(
                checkpoint.status
              );

              return (
                <div
                  key={checkpoint.id}
                  className={`flex items-center ${
                    isLeft ? "justify-start" : "justify-end"
                  }`}
                  style={{
                    height: '350px',
                    alignItems: 'center'
                  }}
                >
                  <div
                    onClick={
                      isInteractive
                        ? () =>
                            router.push(`/checkpoint/${checkpoint.id}`)
                        : undefined
                    }
                    className={`
                      relative
                      ${STATUS_COLORS[checkpoint.status as keyof typeof STATUS_COLORS]}
                      border-4
                      rounded-2xl
                      p-6
                      shadow-lg
                      transition-all
                      duration-300
                      max-w-xs
                      ${isLeft ? "mr-8" : "ml-8"}
                    `}
                  >
                    {/* Ícone de Status */}
                    <div className="absolute -top-4 -right-4 text-3xl">
                      {STATUS_ICONS[checkpoint.status as keyof typeof STATUS_ICONS]}
                    </div>

                    {/* Conteúdo */}
                    <div className="text-gray-800">
                      <div className="text-sm font-semibold uppercase tracking-wide opacity-75">
                        {checkpoint.tipo}
                      </div>
                      <h3 className="text-lg font-bold mt-1">
                        {checkpoint.nome}
                      </h3>
                      <p className="text-sm mt-2 opacity-90">
                        {checkpoint.descricao}
                      </p>

                      {/* XP */}
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          +{checkpoint.xpRecompensa} XP
                        </span>

                        {checkpoint.status === "em_progresso" &&
                          checkpoint.progresso && (
                            <span className="text-xs bg-white px-2 py-1 rounded-full">
                              {checkpoint.progresso.tentativas} tentativas
                            </span>
                          )}

                        {checkpoint.status === "concluido" &&
                          checkpoint.progresso && (
                            <span className="text-xs bg-white px-2 py-1 rounded-full">
                              +{checkpoint.progresso.xpGanho} XP ganho
                            </span>
                          )}
                      </div>

                      {isInteractive && (
                        <button className="mt-4 w-full py-2 bg-white text-green-600 rounded-lg font-semibold hover:bg-green-50 transition-colors">
                          {checkpoint.status === "em_progresso"
                            ? "Continuar"
                            : "Iniciar"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status da Trilha */}
        {trilha.status === "concluido" && (
          <div className="mt-12 text-center bg-green-100 border-2 border-green-500 rounded-xl p-8 max-w-2xl mx-auto">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-green-800 mb-2">
              Trilha Completa!
            </h2>
            <p className="text-lg text-green-700">
              Parabéns! Você completou a trilha "{trilha.nome}" e ganhou{" "}
              {trilha.progresso.xpGanho} XP!
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Voltar ao Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
