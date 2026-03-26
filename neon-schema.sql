-- Ejecutar una vez en Neon: SQL Editor → pegar → Run.
-- Los datos aparecen en Table editor → public → game_state (tras el primer guardado exitoso).
CREATE TABLE IF NOT EXISTS game_state (
  id text PRIMARY KEY,
  plan text,
  first_curiosity text,
  second_curiosity text,
  updated_at timestamptz
);
