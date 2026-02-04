import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/**
 * PWA Service Worker Registration
 * 
 * To resolve origin mismatch errors where relative paths might resolve to a 
 * different origin (e.g., the parent frame's origin), we explicitly construct 
 * the script URL using the current window's location.
 */
if ('serviceWorker' in navigator && window.location.hostname !== 'localhost' && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    try {
      // Build an absolute URL relative to the current origin and path
      // this bypasses any <base> tags that might be pointing to a different origin.
      const origin = window.location.origin;
      const pathname = window.location.pathname;
      const directory = pathname.substring(0, pathname.lastIndexOf('/') + 1);
      const swUrl = origin + directory + 'sw.js';

      navigator.serviceWorker.register(swUrl)
        .then((registration) => {
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  console.log('New Malik Finance update available.');
                }
              };
            }
          };
        })
        .catch((error) => {
          // Fallback to a simple relative path if the absolute construction fails
          console.warn('Attempted registration with absolute URL failed, trying relative path...', swUrl);
          navigator.serviceWorker.register('sw.js').catch((e) => {
            console.error('PWA Registration Failed completely:', e);
          });
        });
    } catch (e) {
      // Basic fallback
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  });
}