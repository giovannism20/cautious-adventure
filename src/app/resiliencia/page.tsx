"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ResilienciaClimatica } from "@/types/resiliencia";

export default function ResilienciaPage() {
  const router = useRouter();
  const [resiliencia, setResiliencia] = useState<ResilienciaClimatica | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usuarioId = localStorage.getItem("usuarioId");
    if (!usuarioId) {
      router.push("/onboard");
      return;
    }
    loadResiliencia(usuarioId);
  }, [router]);

  const loadResiliencia = async (usuarioId: string) => {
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
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!resiliencia || resiliencia.scoreGlobal === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 p-8">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/dashboard"
            className="inline-block mb-6 text-green-600 hover:text-green-700 font-semibold"
          >
            ← Voltar ao Dashboard
          </Link>
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🌱</div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Resiliência Climática
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Complete trilhas de <strong>práticas agrícolas</strong> para calcular sua resiliência climática e receber recomendações personalizadas.
            </p>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8 text-left max-w-2xl mx-auto">
              <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
                📚 Trilhas que Contribuem para a Análise
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <div className="text-2xl mb-2">🌾</div>
                  <p className="font-semibold text-gray-800">Trilha Embrapa Resiliente</p>
                  <p className="text-sm text-gray-600">Consórcio, rotação, solo, água</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-2xl mb-2">🌦️</div>
                  <p className="font-semibold text-gray-800">Trilha ZARC</p>
                  <p className="text-sm text-gray-600">Zoneamento de risco climático</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-2xl mb-2">🌳</div>
                  <p className="font-semibold text-gray-800">Legislação Ambiental</p>
                  <p className="text-sm text-gray-600">Reserva Legal, APP, licenças</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-2xl mb-2">🥬</div>
                  <p className="font-semibold text-gray-800">Certificação Orgânica</p>
                  <p className="text-sm text-gray-600">Práticas orgânicas</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-4 text-center">
                💡 Trilhas de documentação (CPF, RG, CAR) não afetam a resiliência climática
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-block px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Ver Trilhas Disponíveis
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const CLASSIFICACAO_CONFIG = {
    baixo: {
      label: "Baixo Risco",
      color: "text-green-700",
      bgColor: "bg-green-100",
      borderColor: "border-green-500",
      icon: "✅",
      description: "Suas práticas demonstram excelente resiliência climática!",
    },
    medio: {
      label: "Risco Médio",
      color: "text-yellow-700",
      bgColor: "bg-yellow-100",
      borderColor: "border-yellow-500",
      icon: "⚠️",
      description: "Boas práticas, mas há espaço para melhorias.",
    },
    alto: {
      label: "Risco Alto",
      color: "text-orange-700",
      bgColor: "bg-orange-100",
      borderColor: "border-orange-500",
      icon: "🔶",
      description: "Atenção! Sua propriedade está vulnerável a eventos climáticos.",
    },
    critico: {
      label: "Risco Crítico",
      color: "text-red-700",
      bgColor: "bg-red-100",
      borderColor: "border-red-500",
      icon: "⚡",
      description: "Urgente! Medidas imediatas são necessárias.",
    },
  };

  const config = CLASSIFICACAO_CONFIG[resiliencia.classificacao];

  const PRIORIDADE_CONFIG = {
    alta: { color: "text-red-600", bgColor: "bg-red-50", borderColor: "border-red-300", icon: "🔴" },
    media: { color: "text-yellow-600", bgColor: "bg-yellow-50", borderColor: "border-yellow-300", icon: "🟡" },
    baixa: { color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-300", icon: "🔵" },
  };

  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const progress = (resiliencia.scoreGlobal / 100) * circumference;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="inline-block mb-6 text-green-600 hover:text-green-700 font-semibold"
        >
          ← Voltar ao Dashboard
        </Link>

        {/* Header */}
        <div className={`${config.bgColor} border-4 ${config.borderColor} rounded-2xl p-8 mb-8 shadow-xl`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                🌍 Resiliência Climática
              </h1>
              <p className="text-lg text-gray-700 mb-4">
                {config.description}
              </p>
              <div className={`inline-flex items-center gap-2 px-6 py-3 ${config.bgColor} border-2 ${config.borderColor} rounded-full`}>
                <span className="text-3xl">{config.icon}</span>
                <span className={`text-xl font-bold ${config.color}`}>
                  {config.label}
                </span>
              </div>
            </div>

            {/* Circular Score */}
            <div className="relative">
              <svg width="200" height="200" className="transform -rotate-90">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  stroke="#e5e7eb"
                  strokeWidth="14"
                  fill="none"
                />
                <circle
                  cx="100"
                  cy="100"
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
                  strokeWidth="14"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - progress}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-6xl font-bold text-gray-800">
                  {resiliencia.scoreGlobal}
                </div>
                <div className="text-sm text-gray-500 font-semibold">Score Global</div>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {Object.entries(resiliencia.categorias).map(([key, categoria]) => (
            <div key={key} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">
                  {categoria.descricao}
                </h3>
                <div className="text-2xl font-bold text-gray-800">
                  {categoria.score}/100
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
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

              {/* Items Avaliados */}
              {categoria.itensAvaliados.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                    ✓ Pontos Positivos
                  </p>
                  <ul className="space-y-1">
                    {categoria.itensAvaliados.map((item, idx) => (
                      <li key={idx} className="text-sm text-green-700 flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Items Ausentes */}
              {categoria.itensAusentes.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                    ⚠ Áreas de Melhoria
                  </p>
                  <ul className="space-y-1">
                    {categoria.itensAusentes.map((item, idx) => (
                      <li key={idx} className="text-sm text-orange-700 flex items-start gap-2">
                        <span className="text-orange-500 mt-0.5">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Riscos Identificados */}
        {resiliencia.riscos.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              ⚠️ Riscos Identificados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resiliencia.riscos.map((risco, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    risco.nivel === "alto"
                      ? "bg-red-50 border-red-500"
                      : "bg-yellow-50 border-yellow-500"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">
                      {risco.nivel === "alto" ? "🔴" : "🟡"}
                    </span>
                    <div>
                      <div className="font-bold text-gray-800 mb-1">
                        {risco.categoria}
                      </div>
                      <div className="text-sm text-gray-700">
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
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              💡 Recomendações Personalizadas
            </h2>
            <div className="space-y-4">
              {resiliencia.recomendacoes.map((rec, index) => {
                const prioConfig = PRIORIDADE_CONFIG[rec.prioridade];
                return (
                  <div
                    key={index}
                    className={`p-6 ${prioConfig.bgColor} rounded-xl border-2 ${prioConfig.borderColor}`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="text-2xl">{prioConfig.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {rec.titulo}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${prioConfig.bgColor} ${prioConfig.color} font-semibold uppercase`}>
                            {rec.prioridade}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-4">
                          {rec.descricao}
                        </p>
                        {rec.trilhaRelacionada && (
                          <Link
                            href={`/trilhas/${rec.trilhaRelacionada}`}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                          >
                            Ver Trilha Relacionada
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <p className="text-sm text-gray-500">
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
          <p className="text-xs text-gray-400 mt-2">
            Suas práticas são avaliadas automaticamente conforme você completa trilhas e etapas
          </p>
        </div>
      </div>
    </div>
  );
}
