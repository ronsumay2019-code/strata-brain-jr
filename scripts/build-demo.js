// Packs ui/index.html + gate/gate.js + both libraries into one local file:
// dist/strata-brain-jr-demo.html (DEMO — NOT LIVE). Packaging only, no new logic.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const libs = { student: JSON.parse(read('libraries/student.json')), family: JSON.parse(read('libraries/family.json')) };
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const html = read('ui/index.html').replace(
  '<script src="../gate/gate.js"></script>',
  () => '<script>window.SBJR_LIBS = ' + safe(JSON.stringify(libs)) + ';</script>\n<script>\n' + safe(read('gate/gate.js')) + '\n</script>'
);
if (html === read('ui/index.html')) throw new Error('gate.js script tag not found');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'strata-brain-jr-demo.html'), html);
console.log('wrote dist/strata-brain-jr-demo.html (' + html.length + ' bytes)');
