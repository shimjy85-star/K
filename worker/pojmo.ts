// Preserve the public request URL for origin checks and obituary share links.
export default {
  fetch(request: Request, env: { SITE: Fetcher }) {
    return env.SITE.fetch(request);
  },
};
