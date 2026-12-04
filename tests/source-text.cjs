/* The text of a script as it reads without its types (Typed 7.128), for the tests that read drawing code as text (the
   drawing runs only in the page, so they check its lines instead). A script built from TypeScript has spaces where its
   types were: build-ts.cjs blanks each type so that every line and column stays the source's, and
   `function oneResolve(S)` reads `function oneResolve(S     )`. This gives the text without them. Each stretch of
   spaces in the built file that stands where the .ts has a type is taken out, from the type's first character to its
   last, keeping the whitespace round it (`a: any = 1` reads `a = 1`), but not a space before `as` or after the `,` or
   `;` that ends a note (`(x as any)` reads `(x)`, `function(this: any, a)` reads `function(a)`). The brackets a lone
   arrow parameter gained for its type stay (`(u)=>`). A script still in JavaScript, or a build that is not its .ts's
   (stale), comes back as it is, the banner aside.
     const W = require('./source-text.cjs')(path.join(dir, 'gl-world.js'));          */
'use strict';
const fs = require('node:fs'), path = require('node:path');
module.exports = function sourceText(file) {
  const js = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = /^\/\* GENERATED from (src\/[^ ]+\.ts) by scripts\/build-ts\.cjs[^*]*\*\/ /.exec(js);
  if (!m) return js;
  /* src/ is at the project's top: beside game/ in the project, beside the script itself in a flat copy */
  const built = js.slice(m[0].length), dir = path.dirname(file), tsFile = [path.join(dir, '..', m[1]), path.join(dir, m[1])].find((f) => fs.existsSync(f));
  if (!tsFile) return built;
  const ts = fs.readFileSync(tsFile, 'utf8').replace(/\r\n/g, '\n');
  if (ts.length !== built.length) return built;
  const out = [];
  for (let i = 0; i < built.length;) {
    if (built[i] !== ' ') { out.push(built[i]); i++; continue; }
    let e = i; while (e < built.length && built[e] === ' ') e++;
    const run = ts.slice(i, e), a = run.search(/\S/);
    if (a < 0) { out.push(run); i = e; continue; }        // spaces in the source too: kept
    const b = run.length - run.slice(a).split('').reverse().join('').search(/\S/);
    const span = run.slice(a, b);
    out.push(/^(as|satisfies)\s/.test(span) ? '' : run.slice(0, a), /[,;]$/.test(span) ? '' : run.slice(b));
    i = e;
  }
  return out.join('');
};
