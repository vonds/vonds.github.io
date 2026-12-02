// Writes the book as a play (who says what, who does what) for review. Usage: node tests/afterlift/stage_dump.js assets/js > /tmp/stage.txt
var path = require('path'), dir = process.argv[2] || 'assets/js'; global.window = {};
['meridian-book.js', 'meridian-stage.js', 'meridian-story.js'].forEach(function (f) { require(path.resolve(dir, f)); });
var ST = window.AfterliftStory, SG = window.AfterliftStage, how = {}, acts = {}, nar = 0, says = 0, unknown = 0;
var only = process.argv[3];
ST.order.forEach(function (pid) {
  if (only && pid.indexOf(only) !== 0) return;
  var S = ST.fresh(); global.CTX = /^(c\d+-|end|fw)/.test(pid) && global.CTX && global.LASTP && pid.split('-')[0] === global.LASTP.split('-')[0] ? global.CTX : SG.newCtx(); global.LASTP = pid; var beats = SG.stage(ST.resolve(pid, S), global.CTX, pid);
  console.log('\n## ' + pid);
  beats.forEach(function (b) {
    if (b.say) { says++; how[b.how] = (how[b.how] || 0) + 1; if (b.show === '???') unknown++; console.log('  ' + (b.show + ':').padEnd(14) + b.text.slice(0, 110) + '   [' + b.how + (b.remote ? ',remote' : '') + ']'); }
    else if (b.act) { acts[b.act] = (acts[b.act] || 0) + 1; console.log('    <' + b.act + ' ' + b.show + (b.arg ? ' ' + b.arg : '') + '>  ' + b.text.slice(0, 80)); }
    else if (b.nar) { nar++; console.log('  ~ ' + b.nar.slice(0, 120)); }
    else if (b.term) console.log('  $ ' + b.term.join(' / ').slice(0, 100));
    else if (b.card) console.log('  [card] ' + b.card);
    else if (b.letter) console.log('  [letter] ' + b.letter.slice(0, 80));
    else if (b.br) console.log('  ---');
  });
});
console.error('lines', says, JSON.stringify(how), 'unknown', unknown, '| narration', nar, '| acts', JSON.stringify(acts));
