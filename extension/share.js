// Shared by every site: keeps a port to the background open while read() returns an activity.
// Closing the port clears the status.
function share(read) {
  let port, last, timer;

  function sync() {
    if (!chrome.runtime?.id) return clearInterval(poll); // the extension was reloaded or removed
    const now = read();
    if (!now) {
      port?.disconnect();
      port = last = undefined;
      return;
    }
    if (!port) {
      port = chrome.runtime.connect();
      port.onDisconnect.addListener(() => { port = last = undefined; });
    }
    // The start time drifts slightly during playback; a jump means the user seeked.
    const same = last && Math.abs(now.start - last.start) < 3000
      && JSON.stringify({ ...now, start: 0, end: 0 }) === JSON.stringify({ ...last, start: 0, end: 0 })
      && Math.abs((now.end ?? 0) - (last.end ?? 0)) < 5000;
    if (!same) port.postMessage(last = now);
  }

  const soon = () => { clearTimeout(timer); timer = setTimeout(sync, 1000); };
  for (const type of ['playing', 'pause', 'ended', 'seeked', 'visibilitychange']) {
    // Media events do not bubble, so listen in the capture phase.
    document.addEventListener(type, soon, true);
  }
  // Catches songs and pages that change without a media event. Discord allows 5 updates per 20 seconds.
  const poll = setInterval(sync, 5000);
  soon();
}

// Start and end times of the playing video, or undefined when nothing plays.
function playing(selector) {
  const video = [...document.querySelectorAll(selector)].find((v) => !v.paused && !v.ended && v.readyState > 2);
  if (!video) return;
  const start = Math.round(Date.now() - video.currentTime * 1000);
  // Live streams report an endless or absurdly long duration.
  const end = video.duration < 1e6 ? Math.round(start + video.duration * 1000) : undefined;
  return { media: true, start, end };
}
