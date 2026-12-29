/**
 * @jest-environment node
 */
import http from 'http';
import api from '../api/middleware';

let server;
beforeAll(done => {
  server = http.createServer(api).listen(0, '127.0.0.1', done);
});
afterAll(done => {
  server.close(done);
});

const send = (method, body) =>
  new Promise((resolve, reject) => {
    const { port } = server.address();
    const headers = { 'content-type': 'application/json' };
    const request = http.request({ port, host: '127.0.0.1', path: '/api/cards', method, headers }, response => {
      let text = '';
      response.on('data', chunk => (text += chunk));
      response.on('end', () => resolve({ status: response.statusCode, text }));
    });
    request.on('error', reject);
    request.end(body);
  });

test('the API can be read but not written', async () => {
  const before = await send('GET');
  expect(before.status).toBe(200);

  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    expect((await send(method, '{"name":"x"}')).status).toBe(403);
  }
  expect((await send('GET')).text).toBe(before.text);
});
