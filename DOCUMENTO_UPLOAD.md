# Sistema de Upload e Validação de Documentos

## Visão Geral

O sistema permite que usuários façam upload de documentos (fotos, scans, PDFs) durante checkpoints que requerem documentação. A IA valida automaticamente os documentos e concede XP bônus.

## Arquitetura

### 1. Banco de Dados

Campos adicionados ao modelo `Documento`:
- `arquivoPath`: Caminho do arquivo no servidor
- `arquivoNome`: Nome original do arquivo
- `arquivoTipo`: MIME type
- `validacaoIAJson`: Resultado da validação em JSON
- `xpBonus`: XP ganho pela validação

### 2. APIs

#### `/api/documentos/upload` (POST)
Upload de arquivo para o servidor.

**FormData**:
- `file`: Arquivo (imagem/PDF)
- `usuarioId`: ID do usuário
- `tipoDocumentoId`: Tipo de documento (ex: "doc_cpf")
- `checkpointId`: ID do checkpoint atual

**Response**:
```json
{
  "success": true,
  "documentoId": "uuid",
  "fileName": "documento.jpg"
}
```

#### `/api/documentos/validar` (POST)
Valida documento usando GPT-4 Vision.

**Body**:
```json
{
  "documentoId": "uuid",
  "tipoDocumento": {
    "nome": "CPF",
    "descricao": "Cadastro de Pessoa Física",
    "categoria": "pessoal"
  }
}
```

**Response**:
```json
{
  "success": true,
  "validacao": {
    "valido": true,
    "legivel": true,
    "tipoCorreto": true,
    "qualidade": "alta",
    "informacoesExtraidas": {
      "numero": "123.456.789-00",
      "orgaoEmissor": "SSP/SP",
      "dataEmissao": "2020-01-15",
      "dataValidade": null,
      "titular": "João da Silva"
    },
    "observacoes": "Documento em bom estado, todas as informações legíveis",
    "recomendacoes": [],
    "scoreConformidade": 95
  },
  "xpBonus": 25,
  "status": "validado"
}
```

### 3. Sistema de XP Bônus

| Score | XP Bônus | Status |
|-------|----------|--------|
| 80-100 | 25 XP | `validado` |
| 50-79 | 15 XP | `validado` |
| 0-49 | 0 XP | `invalido` |

### 4. UI do Checkpoint

A UI de upload aparece **apenas** em checkpoints que possuem `documentosNecessarios` no `configJson`:

```json
{
  "tipo": "coleta",
  "coleta": {
    "campos": [...],
    "documentosNecessarios": ["doc_cpf", "doc_rg"]
  }
}
```

**Componentes**:
- Botão "Selecionar Arquivo"
- Preview do arquivo selecionado
- Botão "Validar" (inicia upload + validação)
- Feedback visual com resultado

## Validação com IA

A IA (GPT-4 Vision) verifica:
1. ✅ Se é o tipo de documento correto
2. ✅ Se está legível
3. ✅ Extrai informações (número, emissor, datas)
4. ✅ Avalia qualidade (alta/média/baixa)
5. ✅ Calcula score de conformidade (0-100)

## Fluxo de Uso

1. **Usuário entra no checkpoint** que requer documentos
2. **Vê a seção de upload** (opcional, em destaque azul)
3. **Clica "Selecionar Arquivo"** e escolhe foto/scan
4. **Clica "Validar"** - sistema faz upload e valida
5. **IA analisa** o documento em segundos
6. **Usuário recebe feedback**:
   - ✅ **Válido**: Ganha XP bônus + informações extraídas
   - ❌ **Inválido**: Recomendações para reenviar

## Arquivos Aceitos

- **Imagens**: JPG, PNG, WEBP, etc.
- **PDFs**: Documentos digitalizados

## Armazenamento

Arquivos são salvos em:
```
/uploads/{uuid}.{extensao}
```

**Nota**: Pasta `/uploads` está no `.gitignore`

## Segurança

- ✅ Validação de MIME type
- ✅ Geração de nome único (UUID)
- ✅ Associação com usuário e checkpoint
- ✅ Validação de campos obrigatórios

## Exemplo de Uso no Código

```typescript
// Checkpoint com documentos
const checkpoint = {
  id: "checkpoint_cpf_valido",
  nome: "Validar CPF/CNPJ",
  tipo: "coleta",
  configJson: JSON.stringify({
    tipo: "coleta",
    coleta: {
      campos: [
        { id: "cpf", label: "CPF", tipo: "text", obrigatorio: true }
      ],
      documentosNecessarios: ["doc_cpf"]
    }
  })
};
```

## Próximas Melhorias

- [ ] Suporte para múltiplos documentos por checkpoint
- [ ] Visualização de documentos enviados
- [ ] OCR mais avançado para campos específicos
- [ ] Compressão automática de imagens grandes
- [ ] Histórico de validações do usuário
