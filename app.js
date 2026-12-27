/* Shared by every page: no page zoom (3D pinch still works), installable and offline. */
for (const type of ['gesturestart', 'gesturechange']) document.addEventListener(type, e => e.preventDefault());
addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
