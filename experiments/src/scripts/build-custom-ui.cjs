const { copyFileSync, mkdirSync } = require('node:fs');
const { resolve } = require('node:path');

const webpack = require('webpack');
const resources = [
  ['bridge-probe', ['index.html']],
  ['bench', ['index.html', 'styles.css']],
];
const configurations = resources.map(([name, assets]) => {
  const source = resolve(__dirname, '../static', name);
  const output = resolve(source, 'dist');
  mkdirSync(output, { recursive: true });
  if (name === 'bridge-probe')
    copyFileSync(resolve(source, '../bench/styles.css'), resolve(output, 'styles.css'));
  for (const asset of assets) copyFileSync(resolve(source, asset), resolve(output, asset));
  return {
    name,
    mode: 'production',
    context: source,
    entry: './main.js',
    optimization: { minimize: false },
    output: {
      path: output,
      filename: 'main.js',
      chunkFilename: '[name].[contenthash].js',
      publicPath: 'auto',
    },
  };
});
webpack(configurations, (error, stats) => {
  if (error || stats.hasErrors()) {
    console.error(error ?? stats.toString({ all: false, errors: true }));
    process.exitCode = 1;
    return;
  }
  console.log(stats.toString({ all: false, assets: true }));
});
