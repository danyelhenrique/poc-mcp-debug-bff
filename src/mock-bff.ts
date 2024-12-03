import { createServer } from 'node:http';

// BFF fictício para o agente exercitar
export const mockBff = () => createServer((req, res) => {
  const routes: Record<string, [number, object]> = {
    '/health': [200, { status: 'ok' }],
    '/accounts': [200, { items: [{ id: 1, owner: 'joao@exemplo.com' }] }],
    '/statement': [502, { error: 'timeout no serviço de extrato' }],
  };
  const [code, body] = routes[req.url ?? ''] ?? [404, { error: 'rota inexistente' }];
  res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(body));
});

if (process.argv[1]?.endsWith('mock-bff.ts')) mockBff().listen(4000, '127.0.0.1', () => console.log('http://127.0.0.1:4000'));
