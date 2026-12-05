\if :{?db_name}
  \echo "Using database: :db_name"
\else
  \set db_name 'eneba'
\endif

\set owner_role 'eneba_owner'
\set rw_role 'eneba_rw'
\set ro_role 'eneba_ro'
\set db_password 'passVVord'


SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'owner_role', :'db_password')
WHERE NOT EXISTS (
  SELECT 1 FROM pg_roles WHERE rolname = :'owner_role'
)
\gexec

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'rw_role', :'db_password')
WHERE NOT EXISTS (
  SELECT 1 FROM pg_roles WHERE rolname = :'rw_role'
)
\gexec

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'ro_role', :'db_password')
WHERE NOT EXISTS (
  SELECT 1 FROM pg_roles WHERE rolname = :'ro_role'
)
\gexec


SELECT format(
         'CREATE DATABASE %I OWNER %I',
         :'db_name',
         :'owner_role'
       )
WHERE NOT EXISTS (
  SELECT 1 FROM pg_database WHERE datname = :'db_name'
)
\gexec


\connect :db_name

ALTER SCHEMA public OWNER TO :"owner_role";

GRANT CONNECT ON DATABASE :"db_name"
  TO :"ro_role", :"rw_role";

REVOKE ALL ON SCHEMA public FROM PUBLIC;

GRANT USAGE ON SCHEMA public
  TO :"ro_role", :"rw_role";

GRANT CREATE ON SCHEMA public
  TO :"rw_role";


GRANT SELECT ON ALL TABLES IN SCHEMA public
  TO :"ro_role";

GRANT SELECT, INSERT, UPDATE, DELETE
  ON ALL TABLES IN SCHEMA public
  TO :"rw_role";

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public
  TO :"ro_role";

GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public
  TO :"rw_role";

GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public
  TO :"ro_role", :"rw_role";

ALTER DEFAULT PRIVILEGES FOR ROLE :"owner_role"
  IN SCHEMA public
  GRANT SELECT ON TABLES TO :"ro_role";

ALTER DEFAULT PRIVILEGES FOR ROLE :"owner_role"
  IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO :"rw_role";

ALTER DEFAULT PRIVILEGES FOR ROLE :"owner_role"
  IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO :"ro_role";

ALTER DEFAULT PRIVILEGES FOR ROLE :"owner_role"
  IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO :"rw_role";

ALTER DEFAULT PRIVILEGES FOR ROLE :"owner_role"
  IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO :"ro_role", :"rw_role";
