/* For everything that opens the game in a browser to look at the pond: he is awake from the beginning, there is no title in front of it (js/main.js, window.awake).
   require('../kit/awake') before anything is launched, or, for a script that does not:   node -r ./workshop/kit/awake.js <script> ..
   The title itself has tools of its own: workshop/title/try.js and shot.js. */
const { chromium } = require('playwright');
for (const how of ['launch', 'connect']) {
  const start = chromium[how].bind(chromium);
  chromium[how] = async (...a) => {
    const b = await start(...a);
    for (const what of ['newContext', 'newPage']) {
      const make = b[what].bind(b);
      b[what] = async (...o) => {
        const it = await make(...o);
        await it.addInitScript(() => (window.awake = true));
        return it;
      };
    }
    return b;
  };
}
