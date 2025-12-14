"use client";

import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <div className="mb-6 flex justify-center">
            <Image
              src="/agrinho.webp"
              alt="Agrinho - Mascote"
              width={200}
              height={200}
              priority
            />
          </div>
          <h1 className="text-6xl font-bold text-green-800 mb-4">
            Agrinho
          </h1>
          <p className="text-2xl text-gray-700 mb-8">
            uma plataforma de jornada gamificada, acessível e inclusiva, que utiliza inteligência artificial
          </p>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-12">
            Complete trilhas interativas, ganhe XP e badges enquanto regulariza
            sua documentação para programas como SICAN, PAA e PRONAF
          </p>

          <div className="flex gap-4 justify-center">
            <Link
              href="/onboard"
              className="px-8 py-4 bg-green-600 text-white rounded-xl font-semibold text-lg hover:bg-green-700 transition-all hover:scale-105 shadow-lg"
            >
              Começar Jornada 🚀
            </Link>
            <Link
              href="/dashboard"
              className="px-8 py-4 bg-white text-green-600 border-2 border-green-600 rounded-xl font-semibold text-lg hover:bg-green-50 transition-all hover:scale-105 shadow-lg"
            >
              Já tenho conta
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
            <div className="text-5xl mb-4">🎮</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Gamificação Completa
            </h3>
            <p className="text-gray-600">
              Ganhe XP, suba de nível e desbloqueie badges conforme progride
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
            <div className="text-5xl mb-4">🗺️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Trilhas Interativas
            </h3>
            <p className="text-gray-600">
              Navegue por etapas tipo Duolingo para completar sua documentação
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
            <div className="text-5xl mb-4">🤖</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              IA Assistente
            </h3>
            <p className="text-gray-600">
              Conversa natural com validação inteligente de conformidade
            </p>
          </div>
        </div>

        {/* Como Funciona */}
        <div className="mt-20">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
            Como Funciona
          </h2>
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                1
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Cadastre-se e Comece
                </h3>
                <p className="text-gray-600">
                  Crie sua conta e inicie sua primeira trilha de conformidade
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                2
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Complete Etapas
                </h3>
                <p className="text-gray-600">
                  Preencha informações conversando com o Agrinho, etapa por etapa
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                3
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Valide sua Conformidade
                </h3>
                <p className="text-gray-600">
                  Receba análise inteligente e recomendações personalizadas
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                4
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Torne-se Elegível
                </h3>
                <p className="text-gray-600">
                  Alcance 100% de conformidade e acesse programas CONAB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Final */}
        <div className="mt-20 text-center bg-green-600 text-white rounded-2xl p-12 shadow-2xl">
          <h2 className="text-3xl font-bold mb-4">
            Pronto para começar sua jornada?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Junte-se a centenas de produtores que já estão regularizando sua situação
          </p>
          <Link
            href="/onboard"
            className="inline-block px-10 py-4 bg-white text-green-600 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all hover:scale-105 shadow-lg"
          >
            Criar Conta Grátis
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            Agrinho - Assistente Gamificado de Conformidade CONAB
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Facilitando o acesso de produtores rurais aos programas governamentais
          </p>
        </div>
      </footer>
    </div>
  );
}
