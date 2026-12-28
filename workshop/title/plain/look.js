/* Only something to press, for as long as there is no menu (js/title.js). */
(function (root) {
  'use strict';
  const T = root.TE.title;
  T.looks.plain = {
    dress(box, o) {
      const p = document.createElement('p');
      p.style.cssText = 'position:absolute;left:0;right:0;bottom:4%;display:flex;gap:14px;justify-content:center;margin:0;transition:opacity .4s';
      for (const i of o.items) {
        const b = document.createElement('button');
        b.textContent = i.text;
        b.dataset.id = i.id;
        b.className = 'big';
        b.onclick = () => o.pick(i.id);
        p.append(b);
      }
      box.append(p);
      this.p = p;
    },
    leave() {
      this.p.style.opacity = 0;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
