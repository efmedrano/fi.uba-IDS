CREATE TABLE IF NOT EXISTS players (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(64) UNIQUE NOT NULL,
  balance    NUMERIC(10,2) DEFAULT 1000.00,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roulette_spins (
  id         SERIAL PRIMARY KEY,
  player_id  INTEGER REFERENCES players(id),
  result     SMALLINT NOT NULL,
  bet        JSONB,
  payout     NUMERIC(10,2),
  spun_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS characters (
  id         SERIAL PRIMARY KEY,
  player_id  INTEGER REFERENCES players(id),
  name       VARCHAR(64) NOT NULL,
  race       VARCHAR(32),
  class      VARCHAR(32),
  level      SMALLINT DEFAULT 1,
  attributes JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS combat_logs (
  id         SERIAL PRIMARY KEY,
  attacker   VARCHAR(64),
  defender   VARCHAR(64),
  rounds     JSONB,
  winner     VARCHAR(64),
  played_at  TIMESTAMP DEFAULT NOW()
);

INSERT INTO players (username, balance)
VALUES ('guest', 1000.00)
ON CONFLICT DO NOTHING;