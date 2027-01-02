Please make an animation for Clawd, the small pixel figure on my message box: something he does by himself while he waits for me, or once your answer is done.

It is one JSON file, and only data. Make it up yourself, and ask only if you can't tell what I want. Answer with the whole of it in one code block, and nothing else in that block, so that I can copy it. I add it in Clawd's wardrobe under Moves, with Paste. If the wardrobe says that something is wrong with it, I'll tell you what.

## Him

He is a box 24 wide and 16 high with two eyes, two stubby arms and four short legs. One letter is one of his pixels, and `.` is nothing. **He is tiny on the screen, about 50
pixels wide.** So: few big shapes, two to four flat colors, no outlines, no shading, no text, no logos of companies. A thing is known by its outline and one detail.
Lines are at least 2 thick, or a mini at half his size loses them.

```
row  0  xxxxxxxxxxxxxxxxxxxxxxxx   the top of his head; a hat stands on this
row  4  xxxxiixxxxxxxxxxxxiixxxx   his eyes, rows 4 to 7, columns 4-5 and 18-19. They move 3 to either side
row 10  xxxxxxxxxxxxxxxxxxxxxxxx   his collar; clothes begin here
row 15  xxxxxxxxxxxxxxxxxxxxxxxx   the last row of him. Below it are his legs
```

Colors: `r` red `R` dark red `e` light red `a` orange `A` dark orange `o` gold `O` dark gold `Y` yellow `h` straw `t` tan `T` brown `d` dark brown `g` green `G` light green
`L` lime `m` mint `q` teal `b` light blue `f` sky blue `u` blue `n` navy `N` light navy `v` purple `V` dark purple `c` pink `C` dark pink `w` white `p` pale gray `l` light gray
`y` gray `K` dark gray `k` near black `x` his skin `i` ink. For black use `k`: `i` is gone on a dark screen. Any others go in `colors`, a letter or digit each.
White gets a gray edge by itself, so it shows on a light screen. A pale color of your own doesn't: give it a darker edge.

## An animation

```json
{
  "name": "Juggles",
  "when": "waiting",
  "things": { "ball": { "picture": ["rrr", "rrr", "rrr"] } },
  "steps": [
    { "takes": 6, "arms": [2, 2], "eyes": [2, -1], "move": { "ball": [25, 14] } },
    { "repeat": 3, "steps": [
      { "takes": 7, "eyes": [-2, -2], "arms": [3, 1], "move": { "ball": [-4, 14, 14] } },
      { "takes": 7, "eyes": [2, -2], "arms": [1, 3], "move": { "ball": [25, 14, 14] } }
    ] },
    { "takes": 5, "look": "happy", "eyes": [0, 0], "arms": [0, 7], "move": { "ball": "away" } }
  ]
}
```

- `when`: `waiting` (now and then while he has nothing to do, at most 104 tenths of a second in all) or `finished` (once an answer is done, at most 26).
- **A step says how things are at its end.** All of it moves there smoothly in `takes` tenths of a second, and what a step leaves out stays as it was. He goes back to standing by himself at the end.
- His pose: `look` (`open`, `shut`, `happy`), `eyes` [right, down] -3 to 3, `arms` [left, right] how far up, 0 to 9, `feet` four numbers 0 to 3 for how far up each is, `lean` -3 to 3,
  `dip` how much he crouches, -3 (stretched) to 4, `walk` how far he has gone to the side, -12 to 12, `mouth` how far open, 0 to 5, and `jump`: a hop so high (up to 12) that is over at the end of the step.
  His body never bends or changes in any other way.
- `move` puts a thing at `[x, y]`: its lower left corner, from his left foot. x: his body is 0 to 24, his hands are at -4 and 28; things may be from -24 to 50. y: 0 is the ground, his hands are at 8 to 12,
  the top of his head is 20. A third number is how high it flies on the way, for throwing. `"away"` has it go.
- The first step that moves a thing somewhere has it come there: up from behind the message box, or as `"comes"` says: `"above"`, over the top, or `"grows"`, out of its own lowest row, which is for plants and for small things such as
  drops and sparks. It goes the same way. `"behind": true` puts it behind him. With `"onHead": true` y counts from the top of his head, or of the hat he has on: 0 rests on it.
- `pace`: `smooth`, or `even`, `faster` (falling), `slower` (thrown up).

What makes it good: one small idea, told slowly. A little wind-up, quick in the middle, a moment to look at it. His eyes go first, and then the rest of him. 5 to 9 seconds, and calm: this
is there all day. Whatever he holds moves in the same step as his arm. Nothing goes through him or hangs in the air.

Things are drawn in letters as above, and all rows of one picture are as long as each other. There can be up to 8 things, and the whole file has at most 20 000 characters.

## Before you answer

Go through it step by step: where is each thing at the end of the step, and is it away at the last one? Add up `takes`, with every `repeat` counted: at most 104 for `waiting` and 26 for `finished`. Count the letters of every row.

(This guide is from busy-clawd by samyin999, MIT, a little shortened.)

## What I want

