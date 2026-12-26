const $ = (id) => document.getElementById(id);

let editing = false;

function describe({ enabled, latest, shown, error }, setup) {
  if (setup) return ['Connect your Discord', '', ''];
  if (!enabled) return ['Sharing is off', 'Nothing you watch appears on Discord.', ''];
  if (!latest) return ['Nothing to show', 'Play something on YouTube, YouTube Music or anisuge.tv, or open X or Instagram.', ''];
  const status = error ? `Not on Discord yet. ${error}` : shown ? 'Showing on your Discord profile' : 'Connecting to Discord';
  return [latest.title, latest.state ? `${latest.state} on ${latest.site}` : `On ${latest.site}`, status];
}

async function render() {
  const state = await chrome.runtime.sendMessage({});
  const setup = editing || !state.clientId;
  const [title, detail, status] = describe(state, setup);
  // Only touch the status when it changes, so screen readers do not repeat it.
  if ($('status').textContent !== status) $('status').textContent = status;
  $('status').classList.toggle('shown', state.shown);
  $('title').textContent = title;
  $('detail').textContent = detail;
  const { start, end } = state.latest ?? {};
  $('progress').hidden = setup || !state.enabled || !end;
  if (end) $('progress').value = Math.min(1, (Date.now() - start) / (end - start));
  $('enabled').checked = state.enabled;
  document.body.classList.toggle('off', !setup && !state.enabled);
  $('setup').hidden = !setup;
  $('change').hidden = $('share').hidden = setup;
}

$('enabled').addEventListener('change', async (e) => {
  await chrome.storage.local.set({ enabled: e.target.checked });
  render();
});
$('setup').addEventListener('submit', async (e) => {
  e.preventDefault();
  await chrome.storage.local.set({ clientId: $('clientId').value.trim() });
  editing = false;
  render();
});
$('change').addEventListener('click', async () => {
  $('clientId').value = (await chrome.storage.local.get('clientId')).clientId;
  editing = true;
  await render();
  $('clientId').select();
});
render();
setInterval(render, 1000);
