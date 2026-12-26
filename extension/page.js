// Runs on anisuge.tv: tells the background script which episode is open.
chrome.runtime.onMessage.addListener((_msg, _sender, reply) => {
  const episode = document.querySelector('a[data-slug].active');
  const name = episode?.title.trim();
  const number = episode && `Episode ${episode.dataset.slug}`;
  reply({
    site: 'Anisuge',
    title: document.querySelector('h1.title')?.textContent.trim(),
    state: name && !/^episode\s*\d/i.test(name) ? `${number}: ${name}` : number,
    cover: document.querySelector('meta[property="og:image"]')?.content,
  });
});
