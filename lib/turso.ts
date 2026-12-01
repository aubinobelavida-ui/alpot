import { createClient, type Client } from '@libsql/client';

let cachedClient: Client | null = null;
let checkedEnv = false;

export function getTursoClient(): Client | null {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (!url) {
    if (!checkedEnv) {
      checkedEnv = true;
      console.log('Aucune URL Turso détectée. Utilisation de SQLite local par défaut.');
    }
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient({
      url,
      authToken: authToken || undefined,
    });
  }

  return cachedClient;
}
