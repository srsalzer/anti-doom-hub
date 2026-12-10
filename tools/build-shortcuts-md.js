// Builds SHORTCUTS.md from shortcuts.js, so the in-app guide and the doc never drift apart.
// Run: node tools/build-shortcuts-md.js
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..'), win = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'shortcuts.js'), 'utf8'), { window:win });
var SC = win.HUB_SHORTCUTS;
function fill(s){ return s.replace(/\{HUB\}/g, 'https://YOUR-HUB-ADDRESS/').replace(/\{WINDDOWN\}/g, '11:00 PM').replace(/\{RISK\}/g, 'see Data › When you scroll'); }
function section(type){
  return SC.list.filter(function(x){ return x.type === type; }).map(function(x){
    return '### ' + x.name + (x.core ? ' (needed)' : '') + '\n\n' + x.what + '\n\n' + (x.input ? '**Input:** ' + x.input + '\n\n' : '') +
      x.steps.map(function(s, i){ return (i + 1) + '. ' + fill(s); }).join('\n') + '\n';
  }).join('\n');
}
var md = [
  '# iPhone shortcuts for the Anti-Doom Hub',
  '',
  '<!-- Generated from shortcuts.js by tools/build-shortcuts-md.js. Edit shortcuts.js, then rerun. -->',
  '',
  'The same guide is inside the Hub, under **Data › iPhone setup**. There, `https://YOUR-HUB-ADDRESS/` is already filled in with your Hub\'s real address, and a green dot shows each shortcut once it has worked.',
  '',
  '## How the pieces fit',
  '',
  '- **Hub Gate** runs when Instagram or YouTube opens. During a pass it lets the app open. Otherwise it sends you to the Hub.',
  '- **Hub Pass** runs when you take a pass in the Hub. It saves when the pass ends, starts a timer and opens the app.',
  '- **Hub Log** writes one line per event to `iCloud Drive/Shortcuts/Hub/pending.csv`, in the form `time,event,app,value`.',
  '- **Hub Gate** and **Hub Sync** send those lines to the Hub and move them to `Hub/hub-log.csv`, which is your permanent log in Files.',
  '- The **Close automation** logs when you leave an app, so the Hub counts real minutes instead of estimates.',
  '- **Hub Honcho** is Head Honcho\'s on-device brain: the Hub sends it a question plus a short summary of your data, and Apple\'s on-device model answers.',
  '- Everything stays on your devices: Safari storage, Apple\'s on-device model, and your own iCloud Drive.',
  '',
  '## The fast way: ready-made files',
  '',
  'The `shortcuts/unsigned` folder has every shortcut below as a file, built by `python3 tools/build-shortcuts.py`. Apple only imports signed shortcuts, so sign them on your Mac:',
  '',
  (SC.files || []).map(function(s, i){ return (i + 1) + '. ' + fill(s); }).join('\n'),
  '',
  'Automations can\'t be shared as files, so make those on the iPhone (bottom of this page). The steps below build the same shortcuts by hand, if you\'d rather.',
  '',
  '## First, once',
  '',
  SC.setup.map(function(s, i){ return (i + 1) + '. ' + fill(s); }).join('\n'),
  '',
  '## Shortcuts',
  '',
  section('shortcut'),
  '## Automations',
  '',
  section('automation'),
  '## Log events',
  '',
  '| event | app column | value | written by |',
  '|---|---|---|---|',
  '| `open` | app id | `gate` or `pass` | Hub Gate |',
  '| `close` | app id | | Close automation |',
  '| `pass` | app id | minutes | Hub Pass |',
  '| `timer` | label | minutes | Hub Timer |',
  '| `move` | app name | `open` | Hub Open |',
  '| `winddown` | | | Wind-down automation |',
  '| `nudge` | | | Risk-hour nudge automation |',
  '',
  'Hub Gate and Hub Pass write their own `open` and `pass` lines, so they work even before Hub Log exists.',
  '',
  'You can also import `Hub/hub-log.csv`, a Hub CSV export, or any CSV with a time column and an app column from **Data › Files and backups › Import file**. A CSV with app and minutes columns but no event column counts each row as time spent in that app.',
  ''
].join('\n');
fs.writeFileSync(path.join(root, 'SHORTCUTS.md'), md);
console.log('Wrote SHORTCUTS.md (' + md.split('\n').length + ' lines)');
