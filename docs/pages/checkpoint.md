# Página de Checkpoint

**Arquivo**: `/src/app/checkpoint/[id]/page.tsx`

## Descrição

Interface de chat conversacional onde o usuário interage com o Agrinho para completar um checkpoint específico, fornecendo informações necessárias de forma guiada.

## Parâmetros de Rota

```typescript
params: Promise<{ id: string }> // ID do checkpoint (ex: "checkpoint_cpf_valido")
```

## Autenticação

```tsx
useEffect(() => {
  const usuarioId = localStorage.getItem("usuarioId");
  if (!usuarioId) {
    router.push("/onboard");
    return;
  }
  initCheckpoint(usuarioId);
}, [params.id, router]);
```

## Layout

### 1. Header Fixo

**Elementos:**
- Botão "← Voltar"
- Nome do checkpoint
- Descrição breve
- XP de recompensa

```tsx
<div className="bg-white shadow-md p-4">
  <button onClick={() => router.back()}>← Voltar</button>
  <h1>{checkpoint.nome}</h1>
  <p>{checkpoint.descricao}</p>
  <div>+{checkpoint.xpRecompensa} XP</div>
</div>
```

### 2. Container de Chat

**Estrutura:**
- Área de mensagens (scroll automático)
- Mensagens do Agrinho (esquerda)
- Mensagens do usuário (direita)
- Input de texto fixo na base

```tsx
<div className="flex-1 overflow-y-auto p-6 space-y-4">
  {messages.map((message, index) => (
    <div className={message.role === "user" ? "justify-end" : "justify-start"}>
      <div className={
        message.role === "user"
          ? "bg-green-600 text-white"
          : "bg-gray-100 text-gray-900"
      }>
        {message.role === "assistant" && <div>🌾</div>}
        <div className="whitespace-pre-wrap">{message.content}</div>
      </div>
    </div>
  ))}
</div>
```

### 3. Loading Animation

Enquanto o Agrinho está "pensando":

```tsx
{loading && (
  <div className="flex justify-start">
    <div className="bg-gray-100 rounded-2xl p-4">
      <div className="flex space-x-2">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
             style={{ animationDelay: "0.1s" }}></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
             style={{ animationDelay: "0.2s" }}></div>
      </div>
    </div>
  </div>
)}
```

### 4. Input Area

```tsx
<form onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
  <input
    type="text"
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder="Digite sua resposta..."
    disabled={loading}
  />
  <button type="submit" disabled={loading || !input.trim()}>
    Enviar
  </button>
</form>
```

## Estado

```typescript
interface Message {
  role: "user" | "assistant";
  content: string;
}

const [messages, setMessages] = useState<Message[]>([]);
const [input, setInput] = useState("");
const [loading, setLoading] = useState(false);
const [checkpoint, setCheckpoint] = useState<any>(null);
const [sessaoId, setSessaoId] = useState<string>("");
const messagesEndRef = useRef<HTMLDivElement>(null);
```

## Inicialização

### Buscar Checkpoint

O checkpoint pertence a uma trilha, então precisa:
1. Buscar todas as trilhas do usuário
2. Iterar pelas trilhas
3. Encontrar qual contém o checkpoint com o ID desejado

```tsx
const initCheckpoint = async (usuarioId: string) => {
  const trilhasResponse = await fetch(`/api/trilhas?usuarioId=${usuarioId}`);
  const trilhas = await trilhasResponse.json();

  let foundCheckpoint: any = null;
  for (const trilha of trilhas) {
    const trilhaDetalhes = await fetch(`/api/trilhas/${trilha.id}?usuarioId=${usuarioId}`);
    const trilhaData = await trilhaDetalhes.json();
    const cp = trilhaData.checkpoints.find((c: any) => c.id === params.id);
    if (cp) {
      foundCheckpoint = cp;
      setCheckpoint(cp);
      break;
    }
  }

  // Mensagem inicial do Agrinho
  setMessages([{
    role: "assistant",
    content: `Olá! Sou o Agrinho 🌾\n\nVamos completar o checkpoint "${foundCheckpoint?.nome}".
    Estou aqui para te ajudar a preencher as informações necessárias de forma simples e rápida.\n\nPronto para começar?`
  }]);
};
```

### Gerenciar Sessão

```tsx
const existingSessao = localStorage.getItem("sessaoId");
const newSessaoId = existingSessao || `sessao-${Date.now()}`;
setSessaoId(newSessaoId);
if (!existingSessao) {
  localStorage.setItem("sessaoId", newSessaoId);
}
```

## Envio de Mensagens

### Fluxo

```tsx
const sendMessage = async () => {
  if (!input.trim() || loading) return;

  // 1. Adiciona mensagem do usuário
  const userMessage: Message = { role: "user", content: input };
  setMessages((prev) => [...prev, userMessage]);
  setInput("");
  setLoading(true);

  try {
    // 2. Envia para API
    const response = await fetch(`/api/checkpoint/${params.id}/interagir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuarioId,
        mensagem: input,
        sessaoId: sessaoId || `temp-${Date.now()}`,
      }),
    });

    const data = await response.json();

    // 3. Adiciona resposta do Agrinho
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.mensagem },
    ]);

    // 4. Verifica se checkpoint foi completado
    if (data.checkpointCompleto) {
      setTimeout(() => {
        alert(`🎉 Checkpoint completado!\n\n+${data.resultado.xpGanho} XP ganho!${
          data.resultado.novoNivel
            ? `\n\n🆙 Você subiu para o nível ${data.resultado.novoNivel.nivel}!`
            : ""
        }`);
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
```

## Auto-scroll

Sempre rola para a última mensagem:

```tsx
const messagesEndRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);

// No JSX
<div ref={messagesEndRef} />
```

## API Integration

### POST /api/checkpoint/[id]/interagir

**Request:**
```json
{
  "usuarioId": "uuid",
  "mensagem": "Meu CPF é 123.456.789-00",
  "sessaoId": "sessao-1234567890"
}
```

**Response:**
```json
{
  "mensagem": "Ótimo! CPF validado. Agora preciso saber...",
  "checkpointCompleto": false,
  "dadosColetados": {
    "cpf": "123.456.789-00"
  },
  "tokensUsados": 450
}
```

**Response (Checkpoint Completo):**
```json
{
  "mensagem": "Perfeito! Você completou o checkpoint!",
  "checkpointCompleto": true,
  "resultado": {
    "xpGanho": 10,
    "novoNivel": {
      "nivel": 2,
      "titulo": "Aprendiz"
    }
  },
  "dadosColetados": {
    "cpf": "123.456.789-00",
    "nome": "João Silva"
  }
}
```

## Notificações

### Checkpoint Completado

```tsx
alert(`
🎉 Checkpoint completado!

+${xpGanho} XP ganho!

🆙 Você subiu para o nível ${novoNivel}!
`);

// Volta para trilha após 1.5s
setTimeout(() => router.back(), 1500);
```

## Estilo Visual

### Mensagens do Usuário
```css
bg-green-600        /* Fundo verde */
text-white          /* Texto branco */
rounded-2xl         /* Bordas arredondadas */
max-w-[70%]         /* Máximo 70% da largura */
justify-end         /* Alinhado à direita */
```

### Mensagens do Agrinho
```css
bg-gray-100         /* Fundo cinza claro */
text-gray-900       /* Texto escuro */
rounded-2xl         /* Bordas arredondadas */
max-w-[70%]         /* Máximo 70% da largura */
justify-start       /* Alinhado à esquerda */
```

### Input
```css
focus:ring-2 focus:ring-green-500  /* Anel verde ao focar */
disabled:bg-gray-100                /* Cinza quando desabilitado */
```

## Acessibilidade

- Form submit com Enter
- Botão desabilitado durante loading
- Input desabilitado durante loading
- Mensagens com whitespace preservado
- Feedback visual de loading

## Performance

### Otimizações
- Ref para auto-scroll (não re-renderiza desnecessariamente)
- Loading state previne múltiplos envios
- Mensagens adicionadas de forma imutável

## Exemplo de Conversação

```
Agrinho: Olá! Sou o Agrinho 🌾
         Vamos completar o checkpoint "Validar CPF/CNPJ".
         Pronto para começar?

Usuário: Sim, vamos lá!

Agrinho: Ótimo! Por favor, me informe seu CPF.

Usuário: Meu CPF é 123.456.789-00

Agrinho: Perfeito! CPF validado com sucesso.
         Agora preciso do seu nome completo.

Usuário: João Silva

Agrinho: 🎉 Excelente! Checkpoint completado!

         [Alert aparece]
         🎉 Checkpoint completado!
         +10 XP ganho!

         [Redireciona para trilha]
```

## Tratamento de Erros

### Erro na API
```tsx
catch (error: any) {
  setMessages((prev) => [...prev, {
    role: "assistant",
    content: "Desculpe, ocorreu um erro. Por favor, tente novamente.",
  }]);
}
```

### Checkpoint Bloqueado
API retorna 403 e frontend não deveria permitir acesso.

## Melhorias Futuras

- [ ] Adicionar suporte a upload de arquivos
- [ ] Mensagens com formatação Markdown
- [ ] Histórico de conversas anterior
- [ ] Botões de resposta rápida
- [ ] Indicador de "digitando..."
- [ ] Áudio (speech-to-text)
- [ ] Sugestões de resposta
- [ ] Revisão antes de finalizar
- [ ] Editar resposta anterior
- [ ] Salvamento automático de progresso
