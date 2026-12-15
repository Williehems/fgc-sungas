// Offline fallback shown by the service worker (public/sw.js) when a page
// cannot be reached. Standalone on purpose: no Next bundle, no locale routing,
// so it works from the cache with nothing else installed.
const SHELL = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>You are offline - FGC Sungas</title>
<style>
  :root { color-scheme: light; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    background: #F7F7F7; color: #1C2B3A; padding: 1.5rem;
  }
  main { max-width: 28rem; text-align: center; }
  h1 { font-size: 1.5rem; margin: 0 0 .5rem; }
  p { line-height: 1.6; margin: 0 0 1.5rem; color: #1C2B3A; opacity: .75; }
  a {
    display: inline-block; border-radius: 9999px; background: #1C2B3A; color: #fff;
    padding: .75rem 1.5rem; font-weight: 600; text-decoration: none;
  }
</style>
</head>
<body>
  <main>
    <h1>You are offline</h1>
    <p>The page could not be loaded right now. Pages you have already opened may still work, and everything is back as soon as you reconnect.</p>
    <a href="/">Try again</a>
  </main>
</body>
</html>
`;

export function GET() {
  return new Response(SHELL, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
