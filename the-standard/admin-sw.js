// Service worker da Estação Admin.
// Não usa cache: nenhum arquivo, resposta autenticada ou dado de aluno é guardado.
// A única função é mostrar um aviso quando a página abre sem internet.

const OFFLINE_PAGE = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sem conexão | Admin</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
      background: #061020; color: #fff; font: 16px/1.5 -apple-system, "Segoe UI", sans-serif; text-align: center; }
    button { margin-top: 12px; min-height: 44px; padding: 0 20px; border: 0; border-radius: 8px;
      font: inherit; font-weight: 700; }
  </style>
</head>
<body>
  <main>
    <h1>Sem conexão</h1>
    <p>A Estação Admin precisa de internet.</p>
    <button onclick="location.reload()">Tentar de novo</button>
  </main>
</body>
</html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

// Só a abertura da página passa por aqui. Todo o resto (Supabase, scripts, CRM) segue direto.
self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(() => new Response(OFFLINE_PAGE, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    }))
  );
});
