export type Env = 'stage' | 'qa';
export interface LogEntry { env: Env; traceId: string; status: number; message: string }

// Dados fictícios no lugar de um ELK real
export const LOGS: LogEntry[] = [
  { env: 'qa', traceId: 't-1', status: 200, message: 'GET /accounts ok' },
  { env: 'qa', traceId: 't-2', status: 502, message: 'timeout no serviço de extrato para CPF 123.456.789-09' },
  { env: 'stage', traceId: 't-3', status: 401, message: 'token expirado para joao@exemplo.com' },
];

export function assertEnv(env: string): Env {
  if (env !== 'stage' && env !== 'qa') throw new Error(`ambiente bloqueado: ${env}`);
  return env;
}

export function mask(text: string): string {
  return text
    .replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, '***CPF***')
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '***EMAIL***')
    .replace(/Bearer\s+[\w.-]+/g, 'Bearer ***');
}

export function searchErrors(env: string): LogEntry[] {
  const e = assertEnv(env);
  return LOGS.filter((l) => l.env === e && l.status >= 400).map((l) => ({ ...l, message: mask(l.message) }));
}

// Usa o Elasticsearch quando ELK_URL existe; senão, os dados fictícios
export async function fetchErrors(env: string): Promise<LogEntry[]> {
  const e = assertEnv(env);
  const url = process.env.ELK_URL;
  if (!url) return searchErrors(e);
  const res = await fetch(`${url}/bff-${e}-*/_search`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(process.env.ELK_API_KEY && { authorization: `ApiKey ${process.env.ELK_API_KEY}` }) },
    body: JSON.stringify({ size: 20, query: { range: { status: { gte: 400 } } } }),
  });
  if (!res.ok) throw new Error(`Elasticsearch ${res.status}`);
  const data: any = await res.json();
  return data.hits.hits.map((h: any) => ({ env: e, traceId: String(h._source.traceId), status: h._source.status, message: mask(String(h._source.message)) }));
}
