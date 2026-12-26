const tabs = new Map(); // port of each active tab -> what it shows
let host;   // native helper; it exits when disconnected, which clears the Discord status
let latest; // what should be on Discord now
let shown = false; // Discord confirmed the status
let error;
let settings;

const loadSettings = async () => { settings = await chrome.storage.local.get({ enabled: true, clientId: '' }); };
let loaded = loadSettings();

function send() {
  if (!settings.enabled || !settings.clientId) return;
  if (!host) {
    const h = host = chrome.runtime.connectNative('tv.anisuge.discord');
    h.onMessage.addListener((m) => {
      if (host !== h) return;
      shown = Boolean(m.ok);
      error = m.error;
    });
    h.onDisconnect.addListener(() => {
      const reason = chrome.runtime.lastError?.message;
      if (host !== h) return;
      host = undefined;
      shown = false;
      error ??= /not found/.test(reason) ? 'Run install.bat from the extension download, then try again.' : reason;
      // Discord may be closed or restarting: try again while there is something to show.
      setTimeout(() => { if (latest && !host) send(); }, 15000);
    });
  }
  host.postMessage({ ...latest, clientId: settings.clientId });
}

function clear() {
  host?.disconnect();
  host = error = undefined;
  shown = false;
}

// Shows the newest video or song, or else the newest site being browsed.
function choose() {
  const all = [...tabs.values()].filter(Boolean);
  const next = all.findLast((a) => a.media) ?? all.at(-1);
  if (next === latest) return;
  latest = next;
  if (latest) send();
  else clear();
}

chrome.runtime.onConnect.addListener((port) => {
  tabs.set(port, undefined);
  port.onMessage.addListener(async (activity) => {
    // The anisuge.tv player is a frame inside the page that knows the title.
    const page = port.sender.frameId
      ? await chrome.tabs.sendMessage(port.sender.tab.id, {}, { frameId: 0 })
      : {};
    await loaded;
    if (!tabs.has(port)) return; // stopped while waiting
    const full = { ...activity, ...page };
    tabs.set(port, full.title ? full : undefined);
    choose();
  });
  port.onDisconnect.addListener(() => {
    tabs.delete(port);
    choose();
  });
});

chrome.storage.onChanged.addListener(async () => {
  await (loaded = loadSettings());
  clear();
  if (latest) send();
});

// The popup asks for the current state.
chrome.runtime.onMessage.addListener((_msg, _sender, reply) => {
  loaded.then(() => reply({ ...settings, latest, shown, error }));
  return true;
});
