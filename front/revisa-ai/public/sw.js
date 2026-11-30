// Usado apenas para exibir as notificações (obrigatório no Chrome para Android).
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(janelas => janelas.length ? janelas[0].focus() : self.clients.openWindow('/inicio'))
  );
});
