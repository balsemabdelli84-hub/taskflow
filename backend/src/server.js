const app = require('./app');
const { initDb } = require('./db');
const port = process.env.PORT || 3000;

async function start() {
  for (let i = 1; i <= 10; i++) {
    try {
      await initDb();
      return app.listen(port, (err) => { if (err) { console.error(err.message); process.exit(1); } console.log(`API sur le port ${port}`); });
    } catch (e) {
      console.log(`Base indisponible (essai ${i}) : ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  process.exit(1);
}
start();
