// Pure configuration reader shared by Admin and explicit maintenance commands.
// Does not load dotenv, initialize clients or create databases/tables.
export function readAnalyticsConnectionOptions(defaultDatabase: string) {
  const env=process.env;
  const integer=(key:string,fallback:number)=>{const n=Number.parseInt(env[key] || "",10);return Number.isFinite(n)?n:fallback;};
  const host=env.ANALYTICS_PG_HOST ?? env.PGHOST ?? env.POSTGRES_HOST;
  const user=env.ANALYTICS_PG_USER ?? env.PGUSER ?? env.POSTGRES_USER;
  const password=env.ANALYTICS_PG_PASSWORD ?? env.PGPASSWORD ?? env.POSTGRES_PASSWORD;
  if(!host||!user||!password)throw new Error("Missing PostgreSQL analytics configuration. Set ANALYTICS_PG_HOST, ANALYTICS_PG_USER, and ANALYTICS_PG_PASSWORD.");
  const sslValue=env.ANALYTICS_PG_SSL ?? env.PGSSLMODE;
  const sslEnabled=["1","true","yes","on","require"].includes((sslValue||"").trim().toLowerCase());
  const parsedPort=Number.parseInt(env.ANALYTICS_PG_PORT ?? env.PGPORT ?? "",10);
  return {host,user,password,database:env.ANALYTICS_PG_DATABASE ?? env.PGDATABASE ?? env.POSTGRES_DATABASE ?? defaultDatabase,
    port:Number.isFinite(parsedPort)?parsedPort:5432,connectionTimeoutMillis:integer("ANALYTICS_PG_CONNECT_TIMEOUT_MS",15000),max:integer("ANALYTICS_PG_POOL_MAX",8),idleTimeoutMillis:integer("ANALYTICS_PG_IDLE_TIMEOUT_MS",30000),ssl:sslEnabled?{rejectUnauthorized:false}:undefined};
}
export function readAnalyticsPoolOptions(defaultDatabase: string) {
  const integer=(key:string,fallback:number)=>{const n=Number.parseInt(process.env[key]||"",10);return Number.isFinite(n)?n:fallback;};
  return {...readAnalyticsConnectionOptions(defaultDatabase),query_timeout:integer("ANALYTICS_PG_QUERY_TIMEOUT_MS",60000),statement_timeout:integer("ANALYTICS_PG_STATEMENT_TIMEOUT_MS",60000),keepAlive:true};
}
