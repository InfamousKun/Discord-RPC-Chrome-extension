// Run: node --test. Drives host.bat the way Chrome does, against a fake Discord pipe.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { toActivity, readFrames } = require('./host.js');

const episode = { site: 'Anisuge', media: true, title: 'One Piece', state: 'Episode 1', cover: 'https://x/y.jpg', start: 1000, end: 2000 };

test('activity text', () => {
  assert.equal(toActivity(episode).type, 3);
  assert.equal(toActivity({ ...episode, listening: true }).type, 2);
  assert.equal(toActivity({ site: 'X', title: 'K' }).name.length, 2);
  assert.equal(toActivity({ site: 'X', title: 'K' }).details.length, 2);
  assert.equal(toActivity({ site: 'X', title: 'a'.repeat(200) }).details.length, 128);
});

test('forwards the episode, then disconnects when Chrome closes stdin', { timeout: 15000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'anisuge test '));
  for (const f of ['host.js', 'host.bat']) fs.copyFileSync(path.join(__dirname, f), path.join(dir, f));
  const pipe = `\\\\?\\pipe\\anisuge-test-${process.pid}-`;
  const frame = (op, data) => {
    const body = Buffer.from(JSON.stringify(data));
    const head = Buffer.alloc(8);
    head.writeUInt32LE(op, 0);
    head.writeUInt32LE(body.length, 4);
    return Buffer.concat([head, body]);
  };
  const got = [];
  let child;
  await new Promise((resolve) => {
    const server = net.createServer((s) => {
      s.on('error', () => {});
      s.on('close', () => server.close(resolve));
      readFrames(s, 8, (_header, msg) => {
        got.push(msg);
        if (msg.v) s.write(frame(1, { evt: 'READY' }));
        else child.stdin.end();
      });
    }).listen(pipe + '0', () => {
      child = spawn(`"${path.join(dir, 'host.bat')}"`, { shell: true, env: { ...process.env, ANISUGE_PIPE: pipe } });
      child.stdin.write(frame(0, { ...episode, clientId: '123' }).subarray(4));
    });
  });
  fs.rmSync(dir, { recursive: true, maxRetries: 5 });
  assert.equal(got[0].client_id, '123');
  assert.equal(got[1].cmd, 'SET_ACTIVITY');
  assert.equal(got[1].args.activity.details, 'One Piece');
  assert.deepEqual(got[1].args.activity.timestamps, { start: 1000, end: 2000 });
});
