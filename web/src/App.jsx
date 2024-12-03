import { useState } from 'react';

const post = async (path, body) =>
  (await fetch('/api' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json();

export default function App() {
  const [env, setEnv] = useState('qa');
  const [question, setQuestion] = useState('Por que o extrato está falhando?');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn) {
    setBusy(true);
    try { setOut(JSON.stringify(await fn(), null, 2)); }
    catch { setOut('gateway indisponível'); }
    setBusy(false);
  }
  const tool = (name, extra = {}) => run(() => post('/tool', { name, args: { env, ...extra } }));

  return (
    <main>
      <h1>Depuração do BFF</h1>
      <select value={env} onChange={(e) => setEnv(e.target.value)} aria-label="Ambiente"><option>qa</option><option>stage</option></select>
      <button onClick={() => tool('buscar_erros')}>Erros</button>
      <button onClick={() => tool('estatisticas')}>Estatísticas</button>
      {['saude', 'contas', 'extrato'].map((c) => <button key={c} onClick={() => tool('executar_cenario', { cenario: c })}>Testar {c}</button>)}
      <form onSubmit={(e) => { e.preventDefault(); run(() => post('/chat', { question: `${question} (ambiente ${env})` })); }}>
        <input className="wide" value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Pergunta ao agente" />
        <button disabled={busy}>{busy ? 'Investigando...' : 'Perguntar ao agente'}</button>
      </form>
      <pre>{out}</pre>
    </main>
  );
}
