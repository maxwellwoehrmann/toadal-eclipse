## done
All five pictures in /tmp/claude-0/s/994539699558/scratchpad/art/paper/ are rebuilt in the old sizes: screen.png, close.png, phone.png, strike.png, cast.png. My colleague had already done 3, 5, 6, 7, 10, 11 and most of 8 and 9. I checked those at double size and left them as they were. New from me: 1, 2, 4, the rest of 8 and 9, and the remains of the fly in step 5.

1. End of the tongue: done again. The fold round the fly is gone. The strip swells into one flat lobe (about 220 x 137 px) with a shallow dent. The fly lies whole on the front, two hands and two feet pressed into the pink, and the tip shows beside it. Step 2 has the same lobe, bare.
2. Caught fly: done. Same body and red domes. The dark caps have flown up as free brows. The straps and the dashes under the mouth ("tears or buttons") are gone. Compared at 390 px with the old eyes, the new face is as funny, so the new eyes stay.
3. Right eye: done. It now has 31 px of green instead of 11. The tongue lost 16 to 20 px at eye height and 11 to 13 px at the ends of the stretch. The nostrils sit over the middle of the mouth, shut and open.
4. Step 4: done again. The tongue is short, broad and visibly a tongue, with the fly on the front of it. The fly is a third smaller, and the upper lip lies over its brows.
5. Patches: done. One is gone from the right arm and the other has moved down.
6. Dart frog: done. The black wedge is blue.
7. Tree frogs: done. The reed misses both eyes, the arm starts at the shoulder, and the flank panels are blue.
8. Far shore: done. The box, the two rhombs and the cloud patches are gone. I moved the Moon's ring a little further left, because its edge ran into the fly's brow.
9. Hands: done. Four fingers everywhere. The bullfrog also got his own paw on our left, which was still the brown toad's.
10. Small flies: done. Two new drawings, and one of the green pair is now another fly.
11. The young one on the Surinam toad: done. It waves and has no smile.

Step 5: the white wings read as a petal or a tissue. Now the striped end of the fly looks out of the mouth, slightly askew, with a wing on each side and two kicking feet.

Checks:
- A difference map against the -3 pictures lights up only listed places and the tongue itself.
- I looked at every mouth large and at 400 and 90 px, and at the picture upside down.

## different
- **The pale crescent is 17 px, not 25, and a softer pink.** I tried eight cuts. Broad and pale, it turned the tip into a finger with a nail, a hoof or a cut sausage. It appears only when something has been caught. On the bare end it looked like a highlight on a knob, so it is left out there.
- **The end slants upwards instead of lying level.** A level lobe with a deeper dent made a long neck with a goose or dinosaur head.
- **The fly is thrown back about 13 degrees with its limbs spread.** Upright with dangling legs, it sat there by choice. I tried slits and rings under the hands and dropped them, because they became little smiles and octopus suckers. A darker pink under each hand and foot is enough.
- **In step 2 the tongue comes in three bends with a narrow neck.** Fewer bends stood stiff.
- **Step 4 is the same tongue as in step 3, only short.** The cushion with the fly behind it is gone, so nobody has to work out what the pink thing is.
- **The crease along the tongue was not in the order.** It is my colleague's addition. I kept it because it does most to make the pink a tongue.
- **One repair behind the scenes.** In step 4 his forehead had a different paper grain and would have flickered in the game. It now has the same grain as before.

## weak
- No fresh eyes have seen the new end. I cropped it away from the mouth and judged it myself, but I know what it is meant to be.
- At phone size, with its arms up on a slanting pink strip, the fly could still be "whee, a slide" for a blink. The face and the spread limbs speak against it.
- The bare tongue in step 2 is still pink and points upwards. Flat, creased and bent three times, it reads as a tongue to me, but I cannot promise nobody will grin.
- In the close-up there is little room above his head, so the lobe lies flatter than I like. The fly hides that; without it the shape would come close to a head on a neck.
- In step 4 the fly is a third smaller but the tongue is not, so there is more pink around it than in step 3.
- The open mouth is untouched, as ordered. The "slice of watermelon that laughs" is still there.
- The strangers' other remarks that are not on the list also remain: the honeycomb back of the Surinam toad, the flies' black snouts as gas masks, the tangle of limbs on the reed.
- Nothing has been seen moving. The drawings between steps 2, 3 and 4 do not exist, and every path of the tongue is still set by hand.

## how
All code is plain JavaScript on Canvas 2D in /tmp/claude-0/s/994539699558/scratchpad/art/paper/code/

**Commands**
- All five pictures, about 25 s: `sh /tmp/claude-0/s/994539699558/scratchpad/art/paper/code/make.sh`
- The same plus day, night, study sheets and 37 transparent sprites in out/, about 50 s: `sh /tmp/claude-0/s/994539699558/scratchpad/art/paper/code/make.sh more`
- One picture: `NODE_PATH=/opt/node-tools/node_modules node /tmp/claude-0/s/994539699558/scratchpad/art/paper/code/run.js <screen|close|strike|cast|mouth|tips|flies> out.png '{"S":4,"half":1}'`

**What I changed, and where**
- tongue.js: the tongue. END holds the lobe, dent, turned-up rim, crease and the fly's place. HOME is the short tongue in the mouth. TONGUE.straight(o) measures ruled-looking edges: at most 30 of his units in all four pictures, and his hand is 33.
- fly.js: `caught` (pose, brows, chest; `caught.stuck` lists where hands and feet sink in) and `leftover` (the striped end in the shut mouth).
- scene.js: CATCH and NEAR, the paths of the tongue in the screen and the close-up.
- strips.js: STEPS 2, 3 and 4.
- you.js: the tongue in the mouth is painted by its own hand, so the head stays the same paper.
- pond.js: the Moon's second ring.
- bullfrog.js: his paw on our left.
- pics.js: the study sheets for tongue and directions.

**What my colleague changed for this list**
- you.js (patches, nostrils), dart.js, redeye.js, common.js, limbs.js, surinam.js, trees.js, pond.js, and the new small flies in fly.js.

**Kept for comparison**
- The -3 pictures and v3/ are untouched.
- before-eyes-3/ holds the state I took over, pictures and code.