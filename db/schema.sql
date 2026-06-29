-- =============================================================
--  Esquema de base de datos - API Mundial de Futbol
--  Motor: SQLite
--  Entregable: "Script SQL / migraciones"
-- =============================================================

PRAGMA foreign_keys = ON;

-- -------------------------------------------------------------
--  Tabla: usuarios
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre      TEXT    NOT NULL,
  email       TEXT    NOT NULL UNIQUE,           -- validacion: email unico
  password    TEXT    NOT NULL,                  -- hash bcrypt (nunca texto plano)
  rol         TEXT    NOT NULL DEFAULT 'CONSULTA'
              CHECK (rol IN ('ADMIN', 'CONSULTA')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- -------------------------------------------------------------
--  Tabla: selecciones
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS selecciones (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre       TEXT    NOT NULL UNIQUE,          -- validacion: nombre unico
  continente   TEXT    NOT NULL,
  grupo        TEXT    NOT NULL,
  ranking_fifa INTEGER NOT NULL,                 -- validacion: ranking numerico
  entrenador   TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- -------------------------------------------------------------
--  Tabla: partidos
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partidos (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  seleccion_local_id     INTEGER NOT NULL,
  seleccion_visitante_id INTEGER NOT NULL,
  fecha                  TEXT    NOT NULL,
  estadio                TEXT,
  fase                   TEXT    NOT NULL
                         CHECK (fase IN ('GRUPOS','OCTAVOS','CUARTOS','SEMIFINAL','FINAL')),
  goles_local            INTEGER CHECK (goles_local    IS NULL OR goles_local    >= 0),
  goles_visitante        INTEGER CHECK (goles_visitante IS NULL OR goles_visitante >= 0),
  estado                 TEXT    NOT NULL DEFAULT 'PROGRAMADO'
                         CHECK (estado IN ('PROGRAMADO','EN_JUEGO','FINALIZADO')),
  created_at             TEXT    NOT NULL DEFAULT (datetime('now')),

  -- Regla de negocio: una seleccion no puede jugar contra si misma
  CHECK (seleccion_local_id <> seleccion_visitante_id),

  -- Integridad referencial: las selecciones deben existir
  FOREIGN KEY (seleccion_local_id)     REFERENCES selecciones(id) ON DELETE RESTRICT,
  FOREIGN KEY (seleccion_visitante_id) REFERENCES selecciones(id) ON DELETE RESTRICT
);

-- -------------------------------------------------------------
--  Tabla: token_denylist
--  Permite un /logout real e invalida tokens JWT por su 'jti'.
--  'exp' es el timestamp UNIX de expiracion (para limpieza).
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS token_denylist (
  jti  TEXT    PRIMARY KEY,
  exp  INTEGER NOT NULL
);

-- -------------------------------------------------------------
--  Indices de apoyo para consultas frecuentes
-- -------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_selecciones_grupo  ON selecciones (grupo);
CREATE INDEX IF NOT EXISTS idx_partidos_fase       ON partidos (fase);
CREATE INDEX IF NOT EXISTS idx_partidos_estado     ON partidos (estado);
CREATE INDEX IF NOT EXISTS idx_partidos_local      ON partidos (seleccion_local_id);
CREATE INDEX IF NOT EXISTS idx_partidos_visitante  ON partidos (seleccion_visitante_id);
