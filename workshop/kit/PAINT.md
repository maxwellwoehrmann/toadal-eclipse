# Toadal Eclipse: the pond as a painting

The owner's words, in order: "all of the art options are kind of lackluster, maybe we need to rethink the art engine." Then, shown the same sculpted toad as natural, clay and painted: "i like painted the
most. but the whole thing should be like a painting. the individual frogs shouldnt feel too standout. it should feel like one big canvas. and it cant be laggy, thats critical." Before that: real
references, sensible proportions, a mouth the tongue really comes out of, cool and fun, one style, nothing ridiculous, "no rush, i want quality over urgency", "keep me updated with small lookbooks".

## What that means
1. **One canvas.** Frogs, water, sky, leaves, flies, hats and the shop's small pictures are laid down with the same few brushes, the same grounds and pigments, the same evening light. Edges are soft: a stroke
   may run over the edge of a frog into the water. No outlines, no glow, no gloss that shouts. Values stay close together; the hero is found by warmth and a little more detail, not by contrast.
2. **Nothing is painted during a frame.** A frame only puts finished pictures on top of one another. Painting happens before: on our machine (pictures that are shipped), or on the player's machine in a
   worker or in slices of at most 3 ms (rare frogs, whose colours nobody can know in advance). The old late pond costs about 2,080 canvas calls and 21 ms on a slowed-down processor. The new one must
   cost a good deal less, and that is measured, on a phone-sized screen with the processor slowed 4 and 6 times, before anything goes live. If something is beautiful and slow it does not go in.
3. **Form comes from sculpture.** Everything is modelled first (studio/clay.py, from photographs), lit by one light, and then painted from that. So it is right from every side, and the mouth is a mouth.

## The pieces
- studio/clay.py, frogs3d.py, pond3d.py: sculptures and the light (Blender). grade.py: the evening's colours.
- studio/paint/brush.js: brushes (bristles, dabs), tinted stamps, one stroke = one drawImage. studio/paint/auto.js: turns a picture into strokes, broad to fine, along the forms, knowing what each part is.
- A frog in the game is a **list of strokes** for each pose (place, direction, length, width, brush, which part of the animal, how light, where on the body). Its colours are decided when it is painted, so a blue, spotted,
  mossy rare is the same strokes with other paint, and spots follow the form.
- Everything else is a finished picture (webp), loaded when it is needed.
- Old drawings nobody has sculpted yet go through auto.js once, on first use, and are kept: so from the first day everything is in one hand.
