"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ResilienciaClimatica } from "@/types/resiliencia";

interface ResilienciaCardProps {
  usuarioId: string;
  compact?: boolean;
}

export default function ResilienciaCard({ usuarioId, compact = false }: ResilienciaCardProps) {
  const [resiliencia, setResiliencia] = useState<ResilienciaClimatica | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResiliencia();

    // Reload quando a janela volta ao foco (usuário volta à página)
    const handleFocus = () => {
      setLoading(true);
      loadResiliencia();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [usuarioId]);

  const loadResiliencia = async () => {
    try {
      // Cache-busting: adiciona timestamp para evitar cache
      const timestamp = new Date().getTime();
      const response = await fetch(`/api/resiliencia?usuarioId=${usuarioId}&_t=${timestamp}`, {
        cache: 'no-store'
      });
      if (!response.ok) throw new Error("Erro ao carregar resiliência");
      const data = await response.json();
      setResiliencia(data);
    } catch (error) {
      console.error("Erro ao carregar resiliência:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-2xl shadow-lg ${compact ? 'p-6' : 'p-8'} mb-8`}>
        <div className="text-center text-gray-600">
          Calculando resiliência climática...
        </div>
      </div>
    );
  }

  if (!resiliencia || resiliencia.scoreGlobal === 0) {
    if (compact) {
      return (
        <Link href="/resiliencia" className="block">
          <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl shadow-lg p-6 mb-8 border-2 border-blue-300 hover:scale-105 transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-5xl">🌱</div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">
                    🌍 Resiliência Climática
                  </h3>
                  <p className="text-sm text-gray-600">
                    Complete trilhas de práticas agrícolas
                  </p>
                </div>
              </div>
              <div className="text-gray-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </Link>
      );
    }

    return (
      <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl shadow-lg p-8 mb-8 border-2 border-blue-200">
        <div className="text-center">
          <div className="text-5xl mb-4">🌱</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Resiliência Climática
          </h3>
          <p className="text-gray-600 mb-4">
            Complete trilhas de práticas agrícolas para calcular sua resiliência climática
          </p>
          <div className="bg-white rounded-lg p-4 mb-4 text-left">
            <p className="text-sm font-semibold text-gray-700 mb-2">
              📚 Trilhas que contribuem para a análise:
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 🌾 Trilha Embrapa Resiliente</li>
              <li>• 🌦️ Trilha ZARC (Zoneamento de Risco)</li>
              <li>• 🌳 Trilha de Legislação Ambiental</li>
              <li>• 🥬 Trilha de Certificação Orgânica</li>
              <li>• 🍎 Trilha PNAE</li>
            </ul>
          </div>
          <p className="text-xs text-gray-500">
            Trilhas de documentação (CPF, RG, CAR) não afetam a resiliência climática
          </p>
        </div>
      </div>
    );
  }

  // Compact version for dashboard
  if (compact) {
    const CLASSIFICACAO_CONFIG = {
      baixo: {
        label: "Baixo Risco",
        color: "text-green-700",
        bgColor: "bg-green-100",
        borderColor: "border-green-500",
        icon: "✅",
      },
      medio: {
        label: "Risco Médio",
        color: "text-yellow-700",
        bgColor: "bg-yellow-100",
        borderColor: "border-yellow-500",
        icon: "⚠️",
      },
      alto: {
        label: "Risco Alto",
        color: "text-orange-700",
        bgColor: "bg-orange-100",
        borderColor: "border-orange-500",
        icon: "🔶",
      },
      critico: {
        label: "Risco Crítico",
        color: "text-red-700",
        bgColor: "bg-red-100",
        borderColor: "border-red-500",
        icon: "⚡",
      },
    };

    const config = CLASSIFICACAO_CONFIG[resiliencia.classificacao];
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const progress = (resiliencia.scoreGlobal / 100) * circumference;

    return (
      <Link href="/resiliencia" className="block">
        <div className={`bg-white rounded-xl shadow-lg p-6 border-2 ${config.borderColor} hover:scale-105 transition-all cursor-pointer`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Circular Progress */}
              <div className="relative">
                <svg width="100" height="100" className="transform -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke={
                      resiliencia.scoreGlobal >= 80
                        ? "#10b981"
                        : resiliencia.scoreGlobal >= 60
                        ? "#f59e0b"
                        : resiliencia.scoreGlobal >= 40
                        ? "#f97316"
                        : "#ef4444"
                    }
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - progress}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-2xl font-bold text-gray-800">
                    {resiliencia.scoreGlobal}
                  </div>
                </div>
              </div>

              {/* Info */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  🌍 Resiliência Climática
                </h3>
                <div className={`inline-flex items-center gap-1 px-3 py-1 ${config.bgColor} rounded-full`}>
                  <span>{config.icon}</span>
                  <span className={`text-sm font-semibold ${config.color}`}>
                    {config.label}
                  </span>
                </div>
                {resiliencia.riscos.length > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    {resiliencia.riscos.length} risco(s) identificado(s)
                  </p>
                )}
              </div>
            </div>

            {/* Arrow */}
            <div className="text-gray-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  const CLASSIFICACAO_CONFIG = {
    baixo: {
      label: "Baixo Risco",
      color: "text-green-700",
      bgColor: "bg-green-100",
      borderColor: "border-green-500",
      icon: "✅",
    },
    medio: {
      label: "Risco Médio",
      color: "text-yellow-700",
      bgColor: "bg-yellow-100",
      borderColor: "border-yellow-500",
      icon: "⚠️",
    },
    alto: {
      label: "Risco Alto",
      color: "text-orange-700",
      bgColor: "bg-orange-100",
      borderColor: "border-orange-500",
      icon: "🔶",
    },
    critico: {
      label: "Risco Crítico",
      color: "text-red-700",
      bgColor: "bg-red-100",
      borderColor: "border-red-500",
      icon: "⚡",
    },
  };

  const config = CLASSIFICACAO_CONFIG[resiliencia.classificacao];

  const PRIORIDADE_CONFIG = {
    alta: { color: "text-red-600", icon: "🔴" },
    media: { color: "text-yellow-600", icon: "🟡" },
    baixa: { color: "text-blue-600", icon: "🔵" },
  };

  // Calculate circumference for circular progress
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const progress = (resiliencia.scoreGlobal / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
      {/* Header */}
      <div className={`${config.bgColor} border-b-4 ${config.borderColor} p-6`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-1">
              🌍 Resiliência Climática
            </h3>
            <p className="text-sm text-gray-600">
              Avaliação de risco baseada em suas práticas
            </p>
          </div>
          <div className={`px-4 py-2 ${config.bgColor} border-2 ${config.borderColor} rounded-full`}>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{config.icon}</span>
              <span className={`font-bold ${config.color}`}>
                {config.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Score Circular Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="relative">
            <svg width="180" height="180" className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="90"
                cy="90"
                r={radius}
                stroke="#e5e7eb"
                strokeWidth="12"
                fill="none"
              />
              {/* Progress circle */}
              <circle
                cx="90"
                cy="90"
                r={radius}
                stroke={
                  resiliencia.scoreGlobal >= 80
                    ? "#10b981"
                    : resiliencia.scoreGlobal >= 60
                    ? "#f59e0b"
                    : resiliencia.scoreGlobal >= 40
                    ? "#f97316"
                    : "#ef4444"
                }
                strokeWidth="12"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold text-gray-800">
                {resiliencia.scoreGlobal}
              </div>
              <div className="text-sm text-gray-500">Score Global</div>
            </div>
          </div>
        </div>

        {/* Categories Breakdown */}
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-800 mb-3">
            Categorias Avaliadas
          </h4>
          <div className="space-y-3">
            {Object.entries(resiliencia.categorias).map(([key, categoria]) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {categoria.descricao}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    {categoria.score}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      categoria.score >= 70
                        ? "bg-green-500"
                        : categoria.score >= 50
                        ? "bg-yellow-500"
                        : categoria.score >= 30
                        ? "bg-orange-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${categoria.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Riscos Identificados */}
        {resiliencia.riscos.length > 0 && (
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-3">
              ⚠️ Riscos Identificados
            </h4>
            <div className="space-y-2">
              {resiliencia.riscos.map((risco, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 ${
                    risco.nivel === "alto"
                      ? "bg-red-50 border-red-500"
                      : "bg-yellow-50 border-yellow-500"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg">
                      {risco.nivel === "alto" ? "🔴" : "🟡"}
                    </span>
                    <div>
                      <div className="font-semibold text-gray-800 text-sm">
                        {risco.categoria}
                      </div>
                      <div className="text-sm text-gray-600">
                        {risco.descricao}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recomendações */}
        {resiliencia.recomendacoes.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">
              💡 Recomendações
            </h4>
            <div className="space-y-3">
              {resiliencia.recomendacoes.map((rec, index) => {
                const prioConfig = PRIORIDADE_CONFIG[rec.prioridade];
                return (
                  <div
                    key={index}
                    className="p-4 bg-blue-50 rounded-lg border border-blue-200"
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <span className="text-lg">{prioConfig.icon}</span>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">
                          {rec.titulo}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {rec.descricao}
                        </div>
                      </div>
                    </div>
                    {rec.trilhaRelacionada && (
                      <Link
                        href={`/trilhas/${rec.trilhaRelacionada}`}
                        className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        Ver trilha relacionada →
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Última Atualização */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Última atualização:{" "}
            {new Date(resiliencia.ultimaAtualizacao).toLocaleDateString(
              "pt-BR",
              {
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
