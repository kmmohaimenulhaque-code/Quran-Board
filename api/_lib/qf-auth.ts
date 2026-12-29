export interface QfUpstreamAuth {
  baseUrl: string;
  headers: Record<string, string>;
  mode: 'qf_oauth' | 'public_v4';
}

let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Server-only Quran Foundation OAuth2 client credentials flow.
 * QF_CLIENT_ID and QF_CLIENT_SECRET live strictly in Vercel env vars.
 * When keys are not yet configured, gracefully falls back to Quran.com public v4 API
 * so the app and test suite load cleanly until MHA pastes QF keys.
 */
export async function resolveQfUpstreamAuth(): Promise<QfUpstreamAuth> {
  const clientId = process.env.QF_CLIENT_ID?.trim();
  const clientSecret = process.env.QF_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return {
      baseUrl: 'https://api.quran.com/api/v4',
      headers: { Accept: 'application/json' },
      mode: 'public_v4'
    };
  }

  const oauthUrl = process.env.QF_OAUTH_TOKEN_URL?.trim() || 'https://oauth2.quran.foundation/oauth2/token';
  const apiBase = process.env.QF_API_BASE_URL?.trim() || 'https://apis.quran.foundation/content/api/v4';

  const now = Date.now();
  if (!cachedToken || cachedToken.expiresAt <= now + 60_000) {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenRes = await fetch(oauthUrl, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials&scope=content'
    });

    if (!tokenRes.ok) {
      throw new Error(`QF OAuth token request failed with HTTP ${tokenRes.status}`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
    if (!tokenJson.access_token) {
      throw new Error('QF OAuth response missing access_token');
    }

    const ttlMs = (tokenJson.expires_in ?? 3600) * 1000;
    cachedToken = {
      value: tokenJson.access_token,
      expiresAt: now + ttlMs
    };
  }

  return {
    baseUrl: apiBase.replace(/\/$/, ''),
    headers: {
      Accept: 'application/json',
      'x-auth-token': cachedToken.value,
      'x-client-id': clientId
    },
    mode: 'qf_oauth'
  };
}

export function setCorsHeaders(res: { setHeader: (k: string, v: string) => void }): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}
