Please make a costume or a character for Clawd, the small pixel figure on my message box.

It is one JSON file, and only data. Make it up yourself, and ask only if you can't tell what I want. Answer with the whole of it in one code block, and nothing else in that block, so that I can copy it. I add it in Clawd's wardrobe under Yours, with Paste. If the wardrobe says that something is wrong with it, I'll tell you what.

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

## A costume

```json
{
  "name": "Gardener",
  "colors": { "s": "#7aa35a" },
  "hat": {
    "down": 1,
    "picture": [
      ".......hhhhhhhhhhhh.......",
      "......hhhhhhhhhhhhhh......",
      "......hhhhhhhhhhhhhh......",
      "......ssssssssssssss......",
      "......ssssssssssssss......",
      "hhhhhhhhhhhhhhhhhhhhhhhhhh",
      ".tttttttttttttttttttttttt."
    ]
  },
  "clothes": {
    "sleeves": "w",
    "picture": [
      "wwwwssswwwwwwwwwwssswwww",
      "wwwwssswwwwwwwwwwssswwww",
      "wwwwssssssssssssssssswww",
      "wwwwssssssooooosssssswww",
      "ssssssssssooooosssssssss",
      "ssssssssssssssssssssssss"
    ]
  },
  "accessory": {
    "on": "hand",
    "picture": ["cc.cc", "ccocc", "cc.cc", "..g..", "..g..", "..g.."]
  }
}
```

`name`, and one, two or all three of the parts. All rows of a picture are as long as each other: count them. Pictures are put in the middle of him.

- **hat**: up to 36 wide. `down` says how many of its last rows come down over his head (1 if left out); the others stand above it, at most 10. For a hood, a helmet or a veil have
  more come down and leave a hole of dots for his eyes: at least columns 2 to 21, rows 3 to 8. A fringe may hang down between his eyes, if columns 3 to 6 and 17 to 20 are free from row 3 on. Should they
  still end up in the wrong place, `"eyes": [2, 21, 3, 8]` says where they may be: from which column to which, and from which row to which.
- **clothes**: 24 wide, or up to 30 if they reach out at his sides. The first row is at his collar. He shows 6 rows, and the last goes on downward. `sleeves` is a letter, or `""` for none;
  left out, it is the letter at the left end of the first row. For something with a hood `up` starts it that many rows higher: 10 is the top of his head.
- **accessory**: `on` is `eyes` (glasses, with a hole for each eye), `nose` (below his eyes: a beard, a snout), `neck` (a tie, a scarf), `hand` (it stands on his hand, up to 10 wide and 16 high) or
  `back` (one wing, the left one; the other is its mirror). `down` moves it lower, or higher with a minus.
- `back` in a hat or in clothes is a picture of the same size, from behind. Leave it out unless something would look wrong there, such as a face.

## A team

Him and his minis, dressed at once. It is added after the costumes it names:

```json
{ "name": "Garden party", "team": { "him": "gardener", "minis": ["beekeeper", { "hat": "Straw hat", "clothes": "Dungarees", "accessory": "gardener" }] } }
```

Each is the name of a costume file without `.json`, which is its `name` in small letters with `-` for each space, or of single things as the wardrobe calls them. One to five minis; fewer than five take turns.

## A character

A costume goes on a mini, which then types and hops in it as minis do. **A character is somebody else in its place, or in Clawd's own**: nothing of the mini or of him is left, and it owns all of its animations. Make one if somebody
is to *be* there (“a dog instead of a mini”), and a costume if a mini is to look like it.

```json
{
  "name": "Snail",
  "character": {
    "pictures": {
      "stand": [
        "................LL...LL.",
        "................LL...LL.",
        ".....TTTTTT......LL.LL..",
        "...TTttttttTT....LLLLLL.",
        "..TTttTTTTttTT...LkLLkL.",
        "..TttTTttTTttT...LLLLLL.",
        "..TttTTttttttT...LLLLL..",
        "..TTttTTTTTTTTLLLLLLLL..",
        "LLLTTttttttttLLLLLLLL...",
        "LLLLLLLLLLLLLLLLLLLL...."
      ],
      "hide": [
        ".....TTTTTT.............",
        "...TTttttttTT...........",
        "..TTttTTTTttTT..........",
        "..TttTTttTTttT..........",
        "..TttTTttttttT..........",
        "..TTttTTTTTTTT..........",
        "...TTttttttttT.........."
      ]
    },
    "animations": {
      "working": [{ "repeat": 3, "steps": [{ "show": "stand", "takes": 4, "at": [2, 0] }, { "show": "stand", "takes": 4, "at": [0, 0] }] }, { "show": "stand", "takes": 12 }],
      "done": [{ "show": "stand", "takes": 6, "jump": 6 }, { "show": "stand", "takes": 4 }],
      "failed": [{ "show": "stand", "takes": 4 }, { "show": "hide", "takes": 17 }]
    }
  }
}
```

- A picture is up to 36 wide and 44 high, in letters as above, and one letter is half as large as one of his pixels, or one screen pixel. **A mini is 24 wide and 22 high with its legs, and begins 2 from the left.** Its laptop is to the right,
  with the keys from column 28 on, so somebody who types looks to the right and reaches 2 or 3 columns over that. All pictures stand on the ground by their last row, and begin at the same column on the left.
- Here an outline, 1 thick, is fine: nothing is made any smaller. A light body with an outline in `k` shows on a light screen and on a dark one. If somebody is known for real black, as all of Undertale is, make that
  your own (`"k": "#000000"` in `colors`): on a dark screen the outline is gone then, and the light body still stands out. For white use a color of your own, such as `"s": "#f4f1ea"`, as `w` brings an edge.
- After a known sprite, look at that first, and keep its outline: how many legs there are, where its eyes and its tail go. Something that is lifted to type is one of its own legs or arms, and is gone from where it was.
- **The first picture is how the wardrobe shows it**, so let it just stand there, on all its legs and with nothing going on.
- **`animations`** has what it does at each of its moments. Only `working` has to be there. The most each may take is in tenths of a second:
  `arrives` (20) as it comes, `working` (300, over and over), `message` (14) when Claude writes to it, `clicked` (30), `done` (30) and `failed` (21) as its work ends, `walks` (20, over and over) as it moves up a place, and `leaves` (15).
  Without `arrives` and `leaves` it only comes up from behind the message box and goes down again.
- A step is a picture to `show` for so long as it `takes`. `at` is where it gets to by then, so far to the right and up: 0, 0 is its place, and with -22 up it is down behind the message box. It glides there, and `jump` is a hop on the way.
  What a step leaves out of that stays as it was. `repeat` is as in an animation.
- It says how its work went: `done` and `failed` have to be told apart at a glance. `working` is there for minutes, so let it be calm, and longer than a few seconds before it begins again.

### In Clawd's own place

`"clawd"` beside `"animations"` has what it does in his place. One file may have either or both, with the same pictures: there they are drawn twice as large, as he is, and his keys begin at column 28 as well.
**`idle`, `working` and `finish` have to be there. Everything else is optional:** without it, it goes on with the one of those three that is most like it, so it never stands there frozen or is gone.

```json
"clawd": {
  "idle": [{ "show": "stand", "takes": 40 }, { "show": "hide", "takes": 8 }],
  "working": [{ "show": "stand", "takes": 4, "at": [2, 0] }, { "show": "stand", "takes": 4, "at": [0, 0] }],
  "finish": [{ "show": "stand", "takes": 8, "jump": 6 }, { "show": "stand", "takes": 6 }]
}
```

- Over and over, up to 300 each: `idle` with nothing to do, `working` at his computer, `thinking` (else `idle`), `compacting` (else `thinking`, or `idle`), `stuck` while Claude can't get through (else `working`), and `sleeps`, also out of usage (else `idle`).
- Once: `finish` (30) as an answer is done, `arrives` (40) at the start, `message` (30) as he writes to a mini or gets a letter, and `clicked` (30).
- His computer, his thought bubble and his clock stay, as they say what Claude is doing. His own idle animations, celebrations and the note on his forehead don't play. So give `idle` something small now and then: it is there all day.

In a team it goes by its name, as a costume does: as `him` if it has `clawd`, and among the `minis` if it has `animations`. The whole file has at most 20 000 characters.

## Before you answer

Count the letters of every row: all rows of one picture are equally long. Look at it row by row: is it clear what it is? Are his eyes free? Is it in the middle?

(This guide is from busy-clawd by samyin999, MIT, a little shortened.)

## What I want

