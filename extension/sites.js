// Runs on YouTube, YouTube Music, X and Instagram.
const since = Date.now();

function youtube() {
  const id = /^\/(?:shorts|live)\/([\w-]+)/.exec(location.pathname)?.[1]
    ?? (location.pathname === '/watch' && new URLSearchParams(location.search).get('v'));
  // During an advert the player reports the advert.
  const times = id && !document.querySelector('.ad-showing') && playing('#movie_player video, #shorts-player video');
  if (!times) return;
  const meta = navigator.mediaSession.metadata; // missing on Shorts
  return {
    ...times,
    site: 'YouTube',
    title: meta?.title || document.title.replace(/^\(\d+\) /, '').replace(/ - YouTube$/, ''),
    state: meta?.artist,
    cover: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

function youtubeMusic() {
  const times = !document.querySelector('.ad-showing') && playing('#movie_player video');
  const meta = navigator.mediaSession.metadata;
  if (!times || !meta?.title) return;
  return {
    ...times,
    site: 'YouTube Music',
    listening: true,
    title: meta.title,
    state: meta.artist,
    album: meta.album,
    cover: meta.artwork.at(-1)?.src,
  };
}

// Names on profiles and stories, and anything in messages, are left out on purpose.
function describeX(path) {
  const [first, second] = path.split('/').filter(Boolean);
  if (second === 'status' && first !== 'i') return `Reading a post by @${first}`;
  if (first === 'home') return 'Scrolling the feed';
  if (first === 'explore' || first === 'search') return 'Exploring';
  return 'Browsing';
}

function describeInstagram(path) {
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return 'Scrolling the feed';
  if (parts[0] === 'reels' || parts.includes('reel')) return 'Watching Reels';
  if (parts[0] === 'stories') return 'Watching stories';
  if (parts[0] === 'explore') return 'Exploring';
  if (parts[1] === 'p') return `Looking at a post by @${parts[0]}`;
  if (parts[0] === 'p') return 'Looking at a post';
  return 'Browsing';
}

const browsing = (site, describe, cover) => () => (document.visibilityState === 'visible'
  ? { site, title: describe(location.pathname), cover, start: since }
  : undefined);

const read = {
  'www.youtube.com': youtube,
  'music.youtube.com': youtubeMusic,
  'x.com': browsing('X', describeX, 'https://abs.twimg.com/responsive-web/client-web/icon-ios.77d25eba.png'),
  'www.instagram.com': browsing('Instagram', describeInstagram, 'https://static.cdninstagram.com/rsrc.php/yr/r/rzWiSjZRxk5.webp'),
}[location.hostname];
if (read) share(read);
