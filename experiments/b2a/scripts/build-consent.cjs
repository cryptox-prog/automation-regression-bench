const { copyFileSync, mkdirSync } = require('node:fs');
const { dirname, resolve } = require('node:path');

const cliRoot = process.env.B2A_FORGE_CLI_ROOT ??
  resolve(dirname(process.execPath), '../lib/node_modules/@forge/cli');
const webpack = require(resolve(cliRoot, 'node_modules/webpack'));
const source = resolve(__dirname, '../src/frontend');
const output = resolve(source, 'dist');
mkdirSync(output, { recursive: true });
copyFileSync(resolve(source, 'index.html'), resolve(output, 'index.html'));
webpack({
  mode: 'production',
  context: source,
  entry: './main.js',
  output: { path: output, filename: 'main.js', publicPath: 'auto' },
}, (error, stats) => {
  if (error || stats.hasErrors()) {
    console.error(error ?? stats.toString({ all: false, errors: true }));
    process.exitCode = 1;
    return;
  }
  console.log(stats.toString({ all: false, assets: true }));
});
