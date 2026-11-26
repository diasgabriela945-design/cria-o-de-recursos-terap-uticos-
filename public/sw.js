// Service worker mínimo: permite instalar o app (PWA).
// Não guarda seus dados financeiros em cache, por segurança e para
// sempre mostrar informações atualizadas.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
