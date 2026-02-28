-- Bootstrap para Postgres LOCAL (executar como superuser, ex: postgres)
-- Cria usuário e banco usados pelo backend por padrão.

DO
$$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'farmacia') THEN
    CREATE ROLE farmacia WITH LOGIN PASSWORD 'farmacia';
  ELSE
    ALTER ROLE farmacia WITH LOGIN PASSWORD 'farmacia';
  END IF;
END
$$;

DO
$$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'farmacia') THEN
    CREATE DATABASE farmacia OWNER farmacia;
  END IF;
END
$$;

GRANT ALL PRIVILEGES ON DATABASE farmacia TO farmacia;
