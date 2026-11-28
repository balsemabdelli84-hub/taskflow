const express = require('express');
const client = require('prom-client');
const { pool } = require('./db');

const app = express();
app.use(express.json());

// Métriques pour Prometheus
client.collectDefaultMetrics();
const requests = new client.Counter({
  name: 'http_requests_total',
  help: 'Nombre de requetes HTTP',
  labelNames: ['method', 'status'],
});
app.use((req, res, next) => {
  res.on('finish', () => {
    requests.inc({ method: req.method, status: res.statusCode });
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`);
  });
  next();
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.param('id', (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) return res.status(400).json({ error: 'id invalide' });
  next();
});

const validTitle = (t) => typeof t === 'string' && t.trim() !== '' && t.length <= 200;

// Read
app.get('/api/tasks', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM tasks ORDER BY id');
  res.json(rows);
});

// Create
app.post('/api/tasks', async (req, res) => {
  const { title } = req.body ?? {};
  if (!validTitle(title)) return res.status(400).json({ error: 'titre invalide' });
  const { rows } = await pool.query(
    'INSERT INTO tasks (title) VALUES ($1) RETURNING *', [title.trim()]);
  res.status(201).json(rows[0]);
});

// Update
app.put('/api/tasks/:id', async (req, res) => {
  const { title, done } = req.body ?? {};
  if (!validTitle(title) || typeof done !== 'boolean')
    return res.status(400).json({ error: 'donnees invalides' });
  const { rows } = await pool.query(
    'UPDATE tasks SET title=$1, done=$2 WHERE id=$3 RETURNING *',
    [title.trim(), done, req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'tache introuvable' });
  res.json(rows[0]);
});

// Delete
app.delete('/api/tasks/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM tasks WHERE id=$1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'tache introuvable' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: 'erreur serveur ou requete invalide' });
});
module.exports = app;
