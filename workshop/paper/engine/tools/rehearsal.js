/* A rehearsal, and not a part of the game: you out of paper in the running game, with nothing but the calls that are there and the artist's castpose.js.
   After js/toads.js. */
(() => {
  const S = TE.sheets,
    old = TE.toads.drawToad,
    at = TE.toads.at,
    him = {};
  S.want('cast-L-you', 'body');
  S.want('cast');
  // what castpose.js wants to be given: one part of him, cut to size, in the light of the hour
  const sheet = (u, z) => ({
    u,
    canvas: (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
    get: (part, frame) => {
      const s = S.cut('you.L.' + part, u * 100, frame, 100);
      if (!s) return null;
      const cv = part.startsWith('eye') ? s.cv : TE.light.lit(s.key, s.cv, z, 1, 1, { paper: 1 });
      return [cv, 0, 0, cv.width, cv.height, -s.x, -s.y];
    }
  });
  TE.toads.drawToad = (c, id, x, y, size, pose = {}, dpr = 2, z, side) => {
    if (id !== 'you' || !TE.toads.cutOut('you')) return old(c, id, x, y, size, pose, dpr, z, side);
    const u = +((size * dpr) / 100).toFixed(3),
      H = him[u + z] || (him[u + z] = CASTPOSE(sheet(u, z), TE.sheetTable.casts.you)),
      V = TE.scene,
      g = z === 'hero' && V && V.hero && (V.tongues.find(g => g.q === V.hero && !g.over) || V.whip);
    const l = pose.look || { x: 0, y: 0 },
      L = q => [q.x || 0, q.y || 0],
      a = c.globalAlpha;
    if (pose.fade !== undefined) c.globalAlpha = a * pose.fade;
    H.draw(c, x, y, size, {
      open: g ? Math.max(0.7, pose.open || 0) : pose.open,
      breath: 0.5 + 0.5 * Math.sin((pose.t || 0) * 1.9),
      puff: pose.puff,
      stomach: pose.full,
      squash: pose.squash,
      lean: pose.lean,
      warts: pose.warts,
      look: pose.looks ? pose.looks.map(L) : L(l),
      sink: pose.gulp ? (pose.side < 0 ? [1, 0] : pose.side > 0 ? [0, 1] : [pose.gulp, pose.gulp]) : [0, 0],
      lids: pose.blink > 0.7 ? 'shut' : pose.blink > 0.25 ? 'drop' : pose.wide ? 'wide' : 'bored',
      legs: pose.dangle ? Math.sin((pose.t || 0) * 9) : undefined,
      tongue:
        g &&
        ((k, unit, mouth, lip) => {
          const d = V.dpr,
            P = V.place(V.hero),
            X = P.x + (V.hero.dx || 0),
            Y = P.y + (V.hero.dip || 0) + V.hero.dropY - V.hero.hop,
            load = g.load || g.on || [],
            fly = load[0];
          const p = TE.tongue.path({ x: 0, y: 0 }, { x: (g.x - X) * d, y: (g.y - Y) * d }, 100 * unit, { bare: !fly, fly: fly && fly.size * d });
          TE.tongue.draw(k, p, 1, {
            rim: mouth.rim,
            roof: mouth.roof,
            lip: (from, to) => {
              k.save();
              k.beginPath();
              k.rect(from, -200, to - from, 400);
              k.clip();
              k.scale(1 / unit, 1 / unit); // his lip is laid in dots, the tongue is painted in units
              lip();
              k.restore();
            },
            ...(fly
              ? {
                  fly: (k, fx, fy, fk, turn) =>
                    S.draw(k, 'fly.grey.caught', fx, fy, 100 * fk, { units: 100, turn }) || TE.flies.drawFly(k, fly.id, fx, fy, 100 * fk, 0, 0)
                }
              : { lag: 0.3 })
          });
        }),
      hat: (k, unit) => {
        let hy = at(id, 'hat').y;
        for (const h of TE.toads.stackOf(pose.hats || [])) {
          k.save();
          k.scale(unit, unit);
          k.translate(at(id, 'hat').x, hy);
          TE.toads.HATS[h](k, pose.t || 0);
          k.restore();
          hy -= TE.toads.HAT_TALL[h] || 24;
        }
      }
    });
    c.globalAlpha = a;
  };
  // his own tongue is painted with him, so nobody paints it again
  document.addEventListener('DOMContentLoaded', () => {
    const V = TE.scene,
      strip = TE.tongue.strip;
    TE.tongue.strip = (c, line, w, ink) => {
      const m = V.partOf(V.hero, 'mouth');
      if (Math.hypot(line[0][0] - m.x, line[0][1] - m.y) > 2 || c !== V.c) strip(c, line, w, ink);
    };
  });
})();
