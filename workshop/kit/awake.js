/* For everything that opens the game in a browser to look at the pond: he is awake from the beginning, there is no title in front of it (js/main.js, window.awake).
   require('../kit/awake') before anything is launched, or, for a script that does not:   node -r ./workshop/kit/awake.js <script> ..
   The title itself has tools of its own: workshop/title/try.js and shot.js. */
const { chromium } = require('playwright');
// The paper edition takes longer to begin than the old look: whoever opens it goes on when there is a game (ten seconds at most), and not after a guess.
const ready = p => {
  for (const k of ['goto', 'reload']) {
    const go = p[k].bind(p);
    p[k] = async (...a) => {
      const r = await go(...a);
      for (let i = 0; i < 100 && !(await p.evaluate(() => !window.awake || !!(window.TE && TE.game && TE.scene && TE.scene.cv)).catch(() => true)); i++) await new Promise(f => setTimeout(f, 100));
      return r;
    };
  }
  return p;
};
for (const how of ['launch', 'connect']) {
  const start = chromium[how].bind(chromium);
  chromium[how] = async (...a) => {
    const b = await start(...a);
    for (const what of ['newContext', 'newPage']) {
      const make = b[what].bind(b);
      b[what] = async (...o) => {
        const it = await make(...o);
        await it.addInitScript(() => (window.awake = true));
        if (what === 'newPage') ready(it);
        else {
          const page = it.newPage.bind(it);
          it.newPage = async () => ready(await page());
        }
        return it;
      };
    }
    return b;
  };
}
