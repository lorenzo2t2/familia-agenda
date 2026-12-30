// Recibe las notificaciones push de la web (Android, ordenador e iPhone).
//
// Enseña SIEMPRE el aviso, con la web abierta o cerrada. Firebase, por su
// cuenta, no lo enseña si la web está abierta, y entonces se perdía. Además,
// el iPhone quita el permiso de avisos a la web que recibe un push sin enseñar
// notificación. Por eso el aviso se muestra aquí a mano y no se usa la parte
// de mensajes de Firebase en este archivo (la web sigue sacando su token con
// Firebase como siempre).

const WEB = 'https://lorenzo2t2.github.io/familia-agenda/';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let p = {};
  try {
    p = event.data ? event.data.json() : {};
  } catch (_) {
    p = { notification: { body: event.data ? event.data.text() : '' } };
  }
  const n = p.notification || {};
  const d = p.data || {};
  const titulo = n.title || d.titulo || 'Agenda Familiar';
  const enlace = (p.fcmOptions && p.fcmOptions.link) ||
    (d.destino ? `${WEB}?ir=${d.destino}` : WEB);
  const opciones = {
    body: n.body || d.cuerpo || '',
    icon: new URL('../icons/Icon-192.png', self.location).href,
    badge: new URL('../icons/Icon-maskable-192.png', self.location).href,
    data: { enlace },
  };
  // Misma etiqueta: el aviso nuevo de una tanda sustituye al anterior.
  const etiqueta = n.tag || d.grupo;
  if (etiqueta) {
    opciones.tag = etiqueta;
    opciones.renotify = true;
  }
  event.waitUntil(self.registration.showNotification(titulo, opciones));
});

// Al tocar el aviso: si la web ya está abierta, se va allí; si no, se abre.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const enlace = (event.notification.data && event.notification.data.enlace) || WEB;
  event.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const v of ventanas) {
      if (v.url.startsWith(WEB) && 'focus' in v) {
        try {
          await v.navigate(enlace);
        } catch (_) {}
        return v.focus();
      }
    }
    return self.clients.openWindow(enlace);
  })());
});
