const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');
let server, url;

before(() => new Promise((r) => {
  server = app.listen(0, () => { url = `http://localhost:${server.address().port}`; r(); });
}));
after(() => server.close());

test('health repond 200', async () => {
  assert.strictEqual((await fetch(`${url}/api/health`)).status, 200);
});
test('titre vide refuse', async () => {
  const res = await fetch(`${url}/api/tasks`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: '{"title":""}' });
  assert.strictEqual(res.status, 400);
});
test('id invalide refuse', async () => {
  const res = await fetch(`${url}/api/tasks/abc`, { method: 'DELETE' });
  assert.strictEqual(res.status, 400);
});
