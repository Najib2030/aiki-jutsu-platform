// public/firebase-messaging-sw.js

// 1. Import Firebase compat scripts
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

// 2. Initialize Firebase
firebase.initializeApp({
  apiKey: "AIzaSyBKrTt6LmWpe4elP3921JZYeN-wzgsq7ik",
  authDomain: "aiki-jutsu-platform.firebaseapp.com",
  projectId: "aiki-jutsu-platform",
  storageBucket: "aiki-jutsu-platform.firebasestorage.app",
  messagingSenderId: "334031350390",
  appId: "1:334031350390:web:ec1e463ac4f9b55ba20d57"
});

const messaging = firebase.messaging();

// 3. Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);
  
  // Now everything is inside payload.data
  const notificationTitle = payload.data?.title || 'New Message';
  const notificationOptions = {
    body: payload.data?.body || 'You have a new message.',
    icon: '/web-app-manifest-192x192.png',
    badge: '/favicon-96x96.png',
    data: payload.data // This passes the url to the click event
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// 4. Handle notification click
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  
  // Get the URL from the data we passed above
  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        // If the app is already open, just focus it
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      // If not, open a new window to the correct URL
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});