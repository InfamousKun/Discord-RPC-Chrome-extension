// Chrome native messaging host: forwards the current activity to the Discord desktop app.
const net = require('net');

const PIPE = process.env.ANISUGE_PIPE ?? '\\\\?\\pipe\\discord-ipc-';

function toActivity({ site, title, state, album, cover, start, end, media, listening }) {
  // Discord rejects text outside 2-128 characters.
  const text = (s) => s.slice(0, 128).padEnd(2, '\u200b');
  return {
    name: text(site),
    type: listening ? 2 : 3, // Listening or Watching
    status_display_type: media ? 2 : 0, // member list shows the title for media, else the site
    details: text(title),
    state: state ? text(state) : undefined,
    timestamps: { start, end },
    assets: cover ? { large_image: cover, large_text: text(album || title) } : undefined,
  };
}

// Calls onFrame(header, json) for each frame; the last 4 header bytes hold the body length.
function readFrames(stream, headerSize, onFrame) {
  let buf = Buffer.alloc(0);
  stream.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= headerSize) {
      const end = headerSize + buf.readUInt32LE(headerSize - 4);
      if (buf.length < end) return;
      const header = buf.subarray(0, headerSize);
      const body = JSON.parse(buf.toString('utf8', headerSize, end));
      buf = buf.subarray(end);
      onFrame(header, body);
    }
  });
}

function reply(msg, done) {
  const body = Buffer.from(JSON.stringify(msg));
  const len = Buffer.alloc(4);
  len.writeUInt32LE(body.length);
  process.stdout.write(Buffer.concat([len, body]), done);
}

let failed = false;
function fail(error) {
  if (failed) return; // the first error is the cause, later ones follow from it
  failed = true;
  reply({ error }, () => process.exit(1));
}

function main() {
  let socket, latest, ready = false;
  const write = (op, data) => {
    const body = Buffer.from(JSON.stringify(data));
    const head = Buffer.alloc(8);
    head.writeUInt32LE(op, 0);
    head.writeUInt32LE(body.length, 4);
    socket.write(Buffer.concat([head, body]));
  };
  const update = () => {
    if (!ready || !latest) return;
    write(1, {
      cmd: 'SET_ACTIVITY',
      args: { pid: process.pid, activity: toActivity(latest) },
      nonce: String(Date.now()),
    });
  };

  readFrames(process.stdin, 4, (_header, msg) => {
    const first = !latest;
    latest = msg;
    if (first) connect(0);
    else update();
  });
  // Chrome closes stdin when playback stops; exiting makes Discord clear the status.
  process.stdin.on('end', () => process.exit(0));

  const connect = (n) => {
    if (n > 9) return fail('Open the Discord desktop app.');
    const s = net.connect(PIPE + n);
    s.once('error', () => { if (!socket) connect(n + 1); });
    s.once('connect', () => {
      socket = s;
      s.on('close', () => fail('Discord closed the connection.'));
      readFrames(s, 8, (header, msg) => {
        const op = header.readUInt32LE(0);
        if (op === 3) write(4, msg); // ping -> pong
        else if (op === 2) fail(`Discord refused: ${msg.message}`);
        else if (msg.evt === 'READY') { ready = true; update(); }
        else if (msg.evt === 'ERROR') fail(`Discord error: ${msg.data.message}`);
        else if (msg.cmd === 'SET_ACTIVITY') reply({ ok: true });
      });
      write(0, { v: 1, client_id: latest.clientId });
    });
  };
}

if (require.main === module) main();
module.exports = { toActivity, readFrames };
