// Service worker mínimo dos avisos da Agenda da Poli (assets/js/agenda-avisos.js). Existe só porque o Chrome
// do Android exige um para mostrar avisos. Não guarda nada em cache e não intercepta nenhuma requisição:
// quando o aluno toca no aviso, abre a agenda.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url;
  if (url) e.waitUntil(self.clients.openWindow(url));
});
