/* Toadal Eclipse: whatever hangs in the sky where the Moon used to be (data.js, X.MEALS). Out of paper it comes from the sheets of workshop/paper/things/planets.js,
   and as long as there is no sheet it is painted here.
     now()                          what is up there: 'moon', 'venus' .. or '' if there is nothing
     draw(c, id, x, y, r, o)        all of it, with its face. r: the Moon's radius there, so that they can be compared; each of them has a size of its own
                                    o: { dpr, look: [[across, down], [across, down]] from -1 to 1, one for each eye, lid: 'half', 'low' or 'shut', mouth: 0 or 1 (an oh), act } */
(function (root) {
  'use strict';
  const TE = root.TE,
    { oval } = TE.draw,
    LOOK = {
      moon: { size: 1, col: '#f3e4b2', sea: '#e2cd95' },
      venus: { size: 1, col: '#ecc98f', sea: '#dcae6c' },
      mars: { size: 0.8, col: '#c9603a', sea: '#a84a2c' },
      mercury: { size: 0.62, col: '#b3a797', sea: '#958a7c' },
      jupiter: { size: 1.3, col: '#dcb88e', sea: '#b98258' },
      saturn: { size: 0.95, col: '#e3cb92', sea: '#cdb074' },
      uranus: { size: 0.95, col: '#a9d6d3', sea: '#8fc3c2' },
      neptune: { size: 0.92, col: '#4a78b0', sea: '#3a6299' },
      sun: { size: 1.4, col: '#f2b53a', sea: '#e59a24' },
      earth: { size: 1.1, col: '#4f93a6', sea: '#6f9a55' }
    };
  const now = () => {
    const q = TE.game && TE.game.meal();
    return q ? q.id : '';
  };
  function draw(c, id, x, y, r, o = {}) {
    const q = LOOK[id];
    if (!q) return false;
    r *= q.size;
    oval(c, x, y, r, r);
    c.fillStyle = q.col;
    c.fill();
    [-1, 1].forEach((d, i) => {
      const [a, b] = (o.look && o.look[i]) || [-0.6, 0.5];
      oval(c, x + d * r * 0.3, y - r * 0.2, r * 0.15, o.lid === 'shut' ? r * 0.02 : r * 0.12);
      c.fillStyle = '#fbf3d6';
      c.fill();
      if (o.lid === 'shut') return;
      oval(c, x + d * r * 0.3 + a * r * 0.06, y - r * 0.19 + b * r * 0.04, r * 0.06, r * 0.06);
      c.fillStyle = '#1c1a14';
      c.fill();
    });
    return true;
  }
  TE.planets = { LOOK, now, draw };
})(window);
