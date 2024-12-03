import { assertEnv, mask, type LogEntry } from './core.js';
import { apimHeaders } from './llm.js';

// Só rotas GET desta lista: o agente não escolhe URL livre
export const SCENARIOS = { saude: '/health', contas: '/accounts', extrato: '/statement' } as const;
export type Scenario = keyof typeof SCENARIOS;

export async function runScenario(env: string, name: Scenario) {
  const e = assertEnv(env);
  const base = process.env[`BFF_${e.toUpperCase()}_URL`] ?? 'http://127.0.0.1:4000';
  const start = Date.now();
  try {
    const res = await fetch(base + SCENARIOS[name], { redirect: 'error', headers: apimHeaders(), signal: AbortSignal.timeout(5000) });
    return { cenario: name, status: res.status, ok: res.ok, ms: Date.now() - start, corpo: mask(await res.text()).slice(0, 500) };
  } catch (err) {
    return { cenario: name, status: 0, ok: false, ms: Date.now() - start, corpo: String(err) };
  }
}

export function stats(logs: LogEntry[]) {
  const porStatus: Record<number, number> = {};
  for (const l of logs) porStatus[l.status] = (porStatus[l.status] ?? 0) + 1;
  return { total: logs.length, porStatus };
}

export function rateLimit(max: number, windowMs = 60_000) {
  let calls: number[] = [];
  return (now = Date.now()) => {
    calls = calls.filter((t) => now - t < windowMs);
    if (calls.length >= max) throw new Error('limite de chamadas atingido');
    calls.push(now);
  };
}
