// The browser version reads photos with Tesseract. Its files are copied out of node_modules,
// so the app serves them itself and no photo or request goes to another server.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const target = path.join(root, 'public', 'ocr');
const packageFolder = (name, from = root) => path.dirname(require.resolve(`${name}/package.json`, { paths: [from] }));

const tesseract = packageFolder('tesseract.js');
const core = packageFolder('tesseract.js-core', tesseract);

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });
fs.copyFileSync(path.join(tesseract, 'dist', 'worker.min.js'), path.join(target, 'worker.min.js'));
for (const file of fs.readdirSync(core).filter((name) => /lstm\.wasm\.js$/.test(name))) {
  fs.copyFileSync(path.join(core, file), path.join(target, file));
}
// Without ".gz" in the name: download managers catch such files, and the reader would get nothing.
// It sees by itself that the content is packed.
fs.copyFileSync(
  path.join(packageFolder('@tesseract.js-data/eng'), '4.0.0_best_int', 'eng.traineddata.gz'),
  path.join(target, 'eng.traineddata'),
);
