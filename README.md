# Servidor MCP para depurar um BFF


Dá a um agente ferramentas controladas para investigar erros em stage e QA.

```mermaid
flowchart LR
  A[Agente] -- MCP stdio --> S[Servidor]
  S --> G[Limite e auditoria]
  G --> L[(Elasticsearch ou logs fictícios)]
  G --> B[BFF: cenários pré-aprovados]
  G --> LLM[Diagnóstico por LLM]
```

## Funcionalidades

- 5 ferramentas: buscar erros, estatísticas, rastrear, executar cenário e diagnosticar
- Prompt MCP de investigação
- Produção bloqueada e rotas em lista fixa
- Mascaramento de CPF, e-mail e token
- Limite de chamadas e auditoria em arquivo
- BFF fictício e teste ponta a ponta por um cliente MCP

## Como rodar

Variáveis em [.env.example](.env.example). A IA usa qualquer API compatível com OpenAI (Ollama: `LLM_BASE_URL=http://localhost:11434/v1`).

```bash
npm install
npm test
npm run mock    # BFF fictício na porta 4000
claude mcp add bff-debug -- npx tsx "$PWD/src/server.ts"
```

## Tela (React)

```bash
npm run mock & npm run gateway
cd web && npm install && npm run dev   # http://localhost:5173
```

## Plataformas conectadas

- **Tool calling**: o LLM escolhe as ferramentas em `POST /chat`
- **Azure API Management**: chave de assinatura e [política somente leitura](apim/policy.xml)
- **Azure AI Foundry ou APIM para o LLM**: basta ajustar `LLM_BASE_URL` e `APIM_SUBSCRIPTION_KEY`

Os conectores de Azure, Microsoft Graph e Databricks estão prontos para receber credenciais e **não foram testados contra os serviços reais**.

## Limites

O mascaramento cobre só alguns formatos. A autenticação fica por conta de quem executa o processo local.
