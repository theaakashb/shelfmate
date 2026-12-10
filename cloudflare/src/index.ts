import { Container, getContainer } from '@cloudflare/containers';
import { allowedIps } from './allow';

// Worker secrets/vars forwarded to Django as environment variables.
const PASSTHROUGH = ['SECRET_KEY', 'ALLOWED_HOSTS', 'CSRF_TRUSTED_ORIGINS', 'AI_SEARCH_OWNER_ONLY',
  'FIREWORKS_API_KEY', 'GEMINI_API_KEY', 'OPENROUTER_API_KEY', 'FIREWORKS_MODEL', 'FIREWORKS_SEARCH_MODEL',
  'GEMINI_MODEL', 'OPENROUTER_MODEL', 'AI_PROVIDER_TIMEOUT', 'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'];

export class Shelfmate extends Container<Env> {
  defaultPort = 8000;
  sleepAfter = '5m'; // memory and disk bill per awake second; 5m keeps a visit cheap
  envVars = Object.fromEntries(PASSTHROUGH.filter((k) => this.env[k]).map((k) => [k, this.env[k]]));
}

export default {
  async fetch(request: Request, env: Env) {
    if (!(await allowedIps(env.ALLOWED_CLIENTS ?? '')).includes(request.headers.get('CF-Connecting-IP') ?? '')) {
      return new Response('Forbidden', { status: 403 });
    }
    const req = new Request(request);
    req.headers.set('X-Forwarded-Proto', 'https');
    // One SQLite file: every request goes to the same single instance.
    return getContainer(env.SHELFMATE, 'main').fetch(req);
  },
};

interface Env { SHELFMATE: DurableObjectNamespace<Shelfmate>; ALLOWED_CLIENTS?: string; [k: string]: any }
