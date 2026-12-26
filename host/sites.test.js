const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const site = vm.createContext({ location: { hostname: 'test' } });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../extension/sites.js'), 'utf8'), site);

test('X pages', () => {
  assert.equal(site.describeX('/home'), 'Scrolling the feed');
  assert.equal(site.describeX('/jack/status/20'), 'Reading a post by @jack');
  for (const p of ['/', '/jack', '/messages/1-2', '/i/chat/1', '/i/status/20', '/settings/account']) assert.equal(site.describeX(p), 'Browsing', p);
});

test('Instagram pages', () => {
  assert.equal(site.describeInstagram('/'), 'Scrolling the feed');
  assert.equal(site.describeInstagram('/reels/abc/'), 'Watching Reels');
  assert.equal(site.describeInstagram('/nasa/p/abc/'), 'Looking at a post by @nasa');
  assert.equal(site.describeInstagram('/stories/nasa/123/'), 'Watching stories');
  for (const p of ['/nasa/', '/direct/t/123/', '/accounts/edit/']) assert.equal(site.describeInstagram(p), 'Browsing', p);
});
