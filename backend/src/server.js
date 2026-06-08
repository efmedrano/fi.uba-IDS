const express = require('express');
const cors    = require('cors');
const { Pool } = require('pg');

const app  = express();
const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  user:     process.env.DB_USER     || 'idsuser',
  password: process.env.DB_PASSWORD || 'idspassword',
  database: process.env.DB_NAME     || 'idsdb',
});

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/roulette/spin', async (req, res) => {
  const { playerId, result, bet, payout } = req.body;
  try {
    await pool.query(
      'INSERT INTO roulette_spins (player_id, result, bet, payout) VALUES ($1,$2,$3,$4)',
      [playerId ?? 1, result, bet, payout]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/characters', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM characters ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/characters', async (req, res) => {
  const { name, race, class: cls, level, attributes } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO characters (name, race, class, level, attributes) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, race, cls, level, JSON.stringify(attributes)]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend listening on port ${PORT}`));