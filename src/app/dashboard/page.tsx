"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { DashboardData } from "@/types/gamificacao";
import type { TrilhaResumo } from "@/types/trilha";
import ResilienciaCard from "@/components/ResilienciaCard";

export default function DashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [trilhas, setTrilhas] = useState<TrilhaResumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem("usuarioId");
    if (!id) {
      router.push("/onboard");
      return;
    }
    setUsuarioId(id);
    loadDashboard(id);
    loadTrilhas(id);
  }, [router]);

  const loadDashboard = async (id: string) => {
    try {
      const response = await fetch(`/api/dashboard?usuarioId=${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          localStorage.removeItem("usuarioId");
          router.push("/onboard");
          return;
        }
        throw new Error("Erro ao carregar dashboard");
      }
      const data = await response.json();
      setDashboard(data);
    } catch (error) {
      console.error("Erro:", error);
      localStorage.removeItem("usuarioId");
      router.push("/onboard");
    }
  };

  const loadTrilhas = async (id: string) => {
    try {
      const response = await fetch(`/api/trilhas?usuarioId=${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          localStorage.removeItem("usuarioId");
          router.push("/onboard");
          return;
        }
        throw new Error("Erro ao carregar trilhas");
      }
      const data = await response.json();
      setTrilhas(data);
    } catch (error) {
      console.error("Erro:", error);
      localStorage.removeItem("usuarioId");
      router.push("/onboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header do Usuário */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                Olá, {dashboard.usuario.nome}! 👋
              </h1>
              <div className="mt-2 flex items-center gap-4">
                <span className="text-2xl font-semibold text-green-600">
                  Nível {dashboard.usuario.nivel}
                </span>
                <span className="text-lg text-gray-600">
                  {dashboard.usuario.titulo}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-5xl font-bold text-green-600">
                {dashboard.usuario.xpTotal}
              </div>
              <div className="text-sm text-gray-500">Total XP</div>
            </div>
          </div>

          {/* Progress para próximo nível */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Próximo Nível</span>
              <span>{dashboard.usuario.proximoNivel.xpFaltam} XP faltam</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all"
                style={{
                  width: `${dashboard.usuario.proximoNivel.percentual}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Resiliência Climática - Compact Card */}
        {usuarioId && <ResilienciaCard usuarioId={usuarioId} compact={true} />}

        {/* Grid de Cards de Progresso */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Etapas */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Etapas
            </h3>
            <div className="text-center">
              <div className="text-5xl font-bold text-blue-600">
                {dashboard.progresso.checkpoints.completos}
                <span className="text-2xl text-gray-400">
                  /{dashboard.progresso.checkpoints.total}
                </span>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{
                      width: `${dashboard.progresso.checkpoints.percentual}%`,
                    }}
                  />
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {dashboard.progresso.checkpoints.percentual.toFixed(0)}%
                  completo
                </div>
              </div>
            </div>
          </div>

          {/* Trilhas */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Trilhas
            </h3>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-600">
                {dashboard.progresso.trilhas.completas}
                <span className="text-2xl text-gray-400">
                  /{dashboard.progresso.trilhas.total}
                </span>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-purple-500 h-3 rounded-full"
                    style={{
                      width: `${dashboard.progresso.trilhas.percentual}%`,
                    }}
                  />
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {dashboard.progresso.trilhas.percentual.toFixed(0)}% completo
                </div>
              </div>
            </div>
          </div>

          {/* Conformidade */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Conformidade
            </h3>
            <div className="text-center">
              <div className="relative inline-block">
                <svg className="w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="12"
                    strokeDasharray={`${
                      (dashboard.conformidade.scoreGlobal / 100) * 351.68
                    } 351.68`}
                    strokeLinecap="round"
                    transform="rotate(-90 64 64)"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-green-600">
                    {dashboard.conformidade.scoreGlobal}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trilhas Disponíveis */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">
            Suas Trilhas 🗺️
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trilhas.map((trilha) => (
              <Link
                key={trilha.id}
                href={`/trilhas/${trilha.id}`}
                className={`p-6 rounded-xl border-2 transition-all ${
                  trilha.status === "bloqueado"
                    ? "border-gray-300 bg-gray-100 cursor-not-allowed opacity-50"
                    : "border-green-300 bg-gradient-to-br from-green-50 to-blue-50 hover:border-green-500 hover:scale-105 cursor-pointer"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{trilha.icone}</div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">
                        {trilha.nome}
                      </h4>
                      <p className="text-sm text-gray-600">{trilha.descricao}</p>
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      trilha.status === "concluido"
                        ? "bg-green-200 text-green-800"
                        : trilha.status === "em_progresso"
                        ? "bg-yellow-200 text-yellow-800"
                        : trilha.status === "desbloqueado"
                        ? "bg-blue-200 text-blue-800"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {trilha.status === "concluido"
                      ? "✓ Completo"
                      : trilha.status === "em_progresso"
                      ? "Em Progresso"
                      : trilha.status === "desbloqueado"
                      ? "Disponível"
                      : "🔒 Bloqueado"}
                  </div>
                </div>

                {trilha.status !== "bloqueado" && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progresso</span>
                      <span>
                        {trilha.xpGanho} / {trilha.xpTotal} XP
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${trilha.percentualCompleto}%` }}
                      />
                    </div>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Conquistas Recentes */}
        {dashboard.conquistas.recentes.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">
              Conquistas Recentes 🏆
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {dashboard.conquistas.recentes.map((conquista, index) => (
                <div
                  key={index}
                  className="text-center p-4 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300"
                >
                  <div className="text-5xl mb-2">{conquista.icone}</div>
                  <div className="text-sm font-semibold text-gray-900">
                    {conquista.nome}
                  </div>
                  <div
                    className={`text-xs mt-1 uppercase ${
                      conquista.raridade === "lendaria"
                        ? "text-purple-600"
                        : conquista.raridade === "epica"
                        ? "text-orange-600"
                        : conquista.raridade === "rara"
                        ? "text-blue-600"
                        : "text-gray-600"
                    }`}
                  >
                    {conquista.raridade}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <span className="text-gray-600">
                Total de conquistas: {dashboard.conquistas.total}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
