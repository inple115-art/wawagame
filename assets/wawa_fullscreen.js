/* WawaGames direct-open fullscreen + orientation helper
 * - When launched inside the WawaGames hub iframe, the hub already handles fullscreen & orientation lock.
 * - When a game URL is opened directly, attempts fullscreen + orientation lock on the first user gesture.
 */
(function () {
  if (window.__WAWA_FS_INIT__) return;
  window.__WAWA_FS_INIT__ = true;

  var script = document.currentScript;
  var orientation = (script && script.dataset && script.dataset.orientation) || 'portrait';

  // Inside hub iframe: hub manages fullscreen/orientation
  if (window.self !== window.top) return;

  function lockOrient() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        var p = screen.orientation.lock(orientation);
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (e) {}
  }

  function tryFullscreen() {
    try {
      var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fsEl) {
        var el = document.documentElement;
        var req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req) {
          var res = req.call(el);
          if (res && typeof res.then === 'function') {
            res.then(lockOrient).catch(lockOrient);
            return;
          }
        }
      }
      lockOrient();
    } catch (e) {}
  }

  function onFirstGesture() {
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('click', onFirstGesture, true);
    tryFullscreen();
  }

  window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
  window.addEventListener('click', onFirstGesture, { capture: true, passive: true });
})();
