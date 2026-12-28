/* Only for choosing (workshop/title/preview.js): which menu, and a pond that has been played or a new one. It is remembered in this tab. */
(function (root) {
  'use strict';
  const T = root.TE.title,
    names = Object.keys(T.looks),
    asked = (root.location.search.match(/[?&]look=([\w-]+)/) || [])[1];
  let was = '';
  try {
    was = sessionStorage.getItem('look') || '';
  } catch (e) {}
  T.look = [asked, was, names[0]].find(n => names.includes(n)) || '';
})(typeof window !== 'undefined' ? window : globalThis);
