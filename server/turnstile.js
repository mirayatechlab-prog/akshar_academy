export function createTurnstileVerifier(env = process.env, fetchImpl = fetch) {
  const secret = env.TURNSTILE_SECRET_KEY?.trim() || '';
  const enabled = Boolean(secret);

  return {
    enabled,
    async verify(token, remoteIp) {
      if (!enabled) return {ok: true};
      if (typeof token !== 'string' || !token.trim() || token.length > 4096) {
        return {ok: false, error: 'Please complete the Cloudflare security check.'};
      }
      const params = new URLSearchParams({secret, response: token.trim()});
      if (remoteIp) params.set('remoteip', remoteIp);

      const response = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: params.toString(),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        return {ok: false, error: 'Unable to verify security check. Please try again.'};
      }
      const result = await response.json();
      if (!result?.success) {
        return {ok: false, error: 'Security verification failed or expired. Please try again.'};
      }
      return {ok: true};
    },
  };
}
