"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function CheckpointPage() {
  const router = useRouter();
  const params = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkpoint, setCheckpoint] = useState<any>(null);
  const [sessaoId, setSessaoId] = useState<string>("");
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [audioLoading, setAudioLoading] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const usuarioId = localStorage.getItem("usuarioId");
    if (!usuarioId) {
      router.push("/onboard");
      return;
    }

    initCheckpoint(usuarioId);
  }, [params.id, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [isRecording]);

  const initCheckpoint = async (usuarioId: string) => {
    try {
      const trilhasResponse = await fetch(`/api/trilhas?usuarioId=${usuarioId}`);
      const trilhas = await trilhasResponse.json();

      let foundCheckpoint: any = null;
      for (const trilha of trilhas) {
        const trilhaDetalhes = await fetch(
          `/api/trilhas/${trilha.id}?usuarioId=${usuarioId}`
        );
        const trilhaData = await trilhaDetalhes.json();
        const cp = trilhaData.checkpoints.find((c: any) => c.id === params.id);
        if (cp) {
          foundCheckpoint = cp;
          setCheckpoint(cp);
          break;
        }
      }

      const existingSessao = localStorage.getItem("sessaoId");
      const newSessaoId = existingSessao || `sessao-${Date.now()}`;
      setSessaoId(newSessaoId);
      if (!existingSessao) {
        localStorage.setItem("sessaoId", newSessaoId);
      }

      await carregarMensagemInicial(usuarioId, newSessaoId);
    } catch (error) {
      console.error("Erro ao inicializar checkpoint:", error);
    }
  };

  const carregarMensagemInicial = async (usuarioId: string, sessaoId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/checkpoint/${params.id}/interagir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId,
          mensagem: "__iniciar__",
          sessaoId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages([
          {
            role: "assistant",
            content: data.mensagem,
          },
        ]);
      }
    } catch (error) {
      console.error("Error loading initial message:", error);
      setMessages([
        {
          role: "assistant",
          content: "Olá! Sou o Agrinho 🌾\n\nComo posso te ajudar hoje?",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const usuarioId = localStorage.getItem("usuarioId");
      const response = await fetch(`/api/checkpoint/${params.id}/interagir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId,
          mensagem: input,
          sessaoId: sessaoId || `temp-${Date.now()}`,
        }),
      });

      if (!response.ok) throw new Error("Erro na comunicação");

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.mensagem },
      ]);

      if (data.checkpointCompleto) {
        setTimeout(() => {
          alert(
            `🎉 Checkpoint completado!\n\n+${data.resultado.xpGanho} XP ganho!${
              data.resultado.novoNivel
                ? `\n\n🆙 Você subiu para o nível ${data.resultado.novoNivel.nivel}!`
                : ""
            }`
          );
          router.back();
        }, 1500);
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Desculpe, ocorreu um erro. Por favor, tente novamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach(track => track.stop());
        await transcribeAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Recording error:", error);
      alert("Erro ao acessar microfone. Verifique as permissões.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob);

      const response = await fetch("/api/stt", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Transcription failed");

      const data = await response.json();
      setInput(data.text);
    } catch (error) {
      console.error("Transcription error:", error);
      alert("Erro ao transcrever áudio. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setUploadResult(null);
    }
  };

  const uploadAndValidateDocument = async () => {
    if (!uploadedFile || !checkpoint) return;

    setUploadLoading(true);
    try {
      const usuarioId = localStorage.getItem("usuarioId");

      let tipoDocumentoId = "doc_generico";
      let tipoDocumentoNome = "Documento";
      let tipoDocumentoDescricao = "Documento para checkpoint";

      try {
        const config = JSON.parse(checkpoint.configJson);
        const documentosNecessarios = config.coleta?.documentosNecessarios || [];

        if (documentosNecessarios.length > 0) {
          tipoDocumentoId = documentosNecessarios[0];

          const tiposMap: Record<string, { nome: string; descricao: string }> = {
            "doc_cpf": { nome: "CPF", descricao: "Cadastro de Pessoa Física" },
            "doc_rg": { nome: "RG", descricao: "Registro Geral de Identidade" },
            "doc_comprovante_endereco": { nome: "Comprovante de Endereço", descricao: "Comprovante de residência" },
            "doc_ccir": { nome: "CCIR", descricao: "Certificado de Cadastro de Imóvel Rural" },
            "doc_car": { nome: "CAR", descricao: "Cadastro Ambiental Rural" },
            "doc_inscricao_estadual": { nome: "Inscrição Estadual", descricao: "Inscrição Estadual SEFAZ" },
            "doc_caf": { nome: "CAF/DAP", descricao: "Cadastro Nacional da Agricultura Familiar" },
          };

          if (tiposMap[tipoDocumentoId]) {
            tipoDocumentoNome = tiposMap[tipoDocumentoId].nome;
            tipoDocumentoDescricao = tiposMap[tipoDocumentoId].descricao;
          }
        }
      } catch (e) {
        console.warn("Error parsing checkpoint config:", e);
      }

      const uploadFormData = new FormData();
      uploadFormData.append("file", uploadedFile);
      uploadFormData.append("usuarioId", usuarioId || "");
      uploadFormData.append("tipoDocumentoId", tipoDocumentoId);
      uploadFormData.append("checkpointId", checkpoint.id);

      const uploadResponse = await fetch("/api/documentos/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (!uploadResponse.ok) throw new Error("Erro ao fazer upload");

      const uploadData = await uploadResponse.json();

      const validarResponse = await fetch("/api/documentos/validar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentoId: uploadData.documentoId,
          tipoDocumento: {
            nome: tipoDocumentoNome,
            descricao: tipoDocumentoDescricao,
            categoria: "checkpoint",
          },
        }),
      });

      if (!validarResponse.ok) throw new Error("Erro ao validar documento");

      const validarData = await validarResponse.json();
      setUploadResult(validarData);

      const mensagemResultado = validarData.validacao.valido
        ? `✅ Documento validado com sucesso! +${validarData.xpBonus} XP bônus\n\n${validarData.validacao.observacoes}`
        : `❌ Documento inválido: ${validarData.validacao.observacoes}`;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: mensagemResultado,
        },
      ]);

    } catch (error: any) {
      console.error("Document upload/validation error:", error);
      alert("Erro ao processar documento. Tente novamente.");
    } finally {
      setUploadLoading(false);
    }
  };

  const playAudio = async (text: string, index: number) => {
    if (playingIndex === index) {
      audioRef.current?.pause();
      setPlayingIndex(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    setAudioLoading(index);

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) throw new Error("TTS failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setPlayingIndex(null);
        URL.revokeObjectURL(url);
      };

      audio.onerror = () => {
        setPlayingIndex(null);
        setAudioLoading(null);
      };

      await audio.play();
      setPlayingIndex(index);
    } catch (error) {
      console.error("Audio playback error:", error);
    } finally {
      setAudioLoading(null);
    }
  };

  if (!checkpoint) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Carregando etapa...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-md p-4">
        <div className="container mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-green-600 hover:text-green-700 font-semibold"
          >
            ← Voltar
          </button>
          <div className="text-center flex-1">
            <h1 className="text-xl font-bold text-gray-900">
              {checkpoint.nome}
            </h1>
            <p className="text-sm text-gray-600">{checkpoint.descricao}</p>
          </div>
          <div className="text-sm font-semibold text-green-600">
            +{checkpoint.xpRecompensa} XP
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 container mx-auto p-4 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl h-full flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl p-4 ${
                    message.role === "user"
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-2xl">🌾</div>
                      <button
                        onClick={() => playAudio(message.content, index)}
                        disabled={audioLoading === index}
                        className="ml-2 p-2 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
                        title={playingIndex === index ? "Pausar" : "Ouvir mensagem"}
                      >
                        {audioLoading === index ? (
                          <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        ) : playingIndex === index ? (
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6 4h2v12H6V4zm6 0h2v12h-2V4z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6.3 3.3A1 1 0 005 4v12a1 1 0 001.3.94l10-6a1 1 0 000-1.88l-10-6z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap">{message.content}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 rounded-2xl p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4">
            {/* Document Upload Section */}
            {checkpoint && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="font-semibold text-blue-900">Upload de Documento (Opcional)</span>
                  <span className="text-xs text-blue-600 ml-auto">+15-25 XP bônus</span>
                </div>
                <p className="text-sm text-blue-700 mb-3">
                  Envie uma foto ou scan do documento para validação automática e ganhe XP extra!
                </p>
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Selecionar Arquivo
                  </button>
                  {uploadedFile && (
                    <>
                      <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-white rounded-lg border">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm truncate">{uploadedFile.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={uploadAndValidateDocument}
                        disabled={uploadLoading}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {uploadLoading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          "Validar"
                        )}
                      </button>
                    </>
                  )}
                </div>
                {uploadResult && (
                  <div className={`mt-3 p-3 rounded-lg ${uploadResult.validacao.valido ? "bg-green-100 border border-green-300" : "bg-red-100 border border-red-300"}`}>
                    <div className="flex items-center gap-2">
                      {uploadResult.validacao.valido ? (
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                      <span className={`text-sm font-semibold ${uploadResult.validacao.valido ? "text-green-800" : "text-red-800"}`}>
                        {uploadResult.validacao.valido ? `Documento Validado! +${uploadResult.xpBonus} XP` : "Documento Inválido"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {isRecording && (
              <div className="mb-3 flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg">
                <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" />
                <span className="font-semibold">Gravando... {recordingTime}s</span>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Digite ou grave sua resposta..."
                disabled={loading || isRecording}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100"
              />
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading}
                className={`px-4 py-3 rounded-xl font-semibold transition-colors ${
                  isRecording
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                } disabled:bg-gray-400 disabled:cursor-not-allowed`}
                title={isRecording ? "Parar gravação" : "Gravar áudio"}
              >
                {isRecording ? (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V4z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
              <button
                type="submit"
                disabled={loading || !input.trim() || isRecording}
                className="px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
