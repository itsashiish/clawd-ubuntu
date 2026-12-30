Please make a costume for Clawd, the small pixel figure on my message box.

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

## Before you answer

Count the letters of every row: all rows of one picture are equally long. Look at it row by row: is it clear what it is? Are his eyes free? Is it in the middle?

(This guide is from busy-clawd by samyin999, MIT, a little shortened.)

## What I want

