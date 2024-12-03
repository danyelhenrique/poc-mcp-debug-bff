import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { mockBff } from './mock-bff.js';
import { rateLimit } from './scenarios.js';

test('servidor MCP ponta a ponta com o BFF fictício', async () => {
  const bff = mockBff();
  await new Promise<void>((ok) => bff.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${(bff.address() as any).port}`;
  const client = new Client({ name: 'teste', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['--import', 'tsx', 'src/server.ts'], env: { BFF_QA_URL: url, PATH: process.env.PATH! } }));
  const call = async (name: string, args: object) => ((await client.callTool({ name, arguments: args as any })) as any).content[0].text;

  assert.equal((await client.listTools()).tools.length, 5);
  assert.match(await call('estatisticas', { env: 'qa' }), /502/);
  assert.match(await call('executar_cenario', { env: 'qa', cenario: 'extrato' }), /"status":502/);
  assert.doesNotMatch(await call('executar_cenario', { env: 'qa', cenario: 'contas' }), /joao@/);
  assert.match(await call('diagnosticar', { env: 'qa' }), /evidências/);
  await client.close();
  bff.close();
});

test('limite de chamadas', () => {
  const hit = rateLimit(2);
  hit(0); hit(1);
  assert.throws(() => hit(2), /limite/);
  hit(70_000);
});
