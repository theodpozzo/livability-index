/* Starts the API (port 3000) and the map (port 5173) together.
   If either one stops, the other is stopped too. */

import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const root = fileURLToPath(new URL('..', import.meta.url));

const commands = [
  ['scripts/show_data.js'],
  /* The API only accepts requests from port 5173, so don't use another one */
  ['node_modules/vite/bin/vite.js', 'serve', '--port', '5173', '--strictPort'],
];

const children = commands.map((args) =>
  spawn(process.execPath, args, {cwd: root, stdio: 'inherit'})
);

function stop(code) {
  process.exitCode = process.exitCode || code;
  children.forEach((child) => child.kill());
}

children.forEach((child) => child.on('exit', (code) => stop(code || 0)));
['SIGINT', 'SIGTERM'].forEach((signal) => process.on(signal, () => stop(0)));
