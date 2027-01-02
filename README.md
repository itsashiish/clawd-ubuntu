# Clawd for Ubuntu

A small Clawd who stands on the message box of the Claude desktop app on Ubuntu, and acts out what Claude is doing. In **Chat** and in **Duet**.

![Clawd thinks, searches the web, works beside three minis, writes the answer and celebrates](docs/response.gif)

> **He is [samyin999](https://github.com/samyin999)'s Clawd.** His looks, movement, idles, arrivals and outfits come from **[busy-clawd](https://github.com/samyin999/busy-clawd)**, unchanged, under the MIT licence. The original is a plugin for the app's Code tab. This one brings him to Chat and Duet on Ubuntu. If he makes you smile, [star the original](https://github.com/samyin999/busy-clawd).
>
> Fan-made. Not made, endorsed or supported by Anthropic. Clawd and the Claude logo belong to Anthropic.

## Install

You need **Ubuntu 26.04** (GNOME 50) or **26.10** (GNOME 51), and the Claude desktop app in English.

### The easy way

<img align="right" src="docs/app.png" width="230" alt="The Clawd app: Clawd stands on a little stage under the curtain, with buttons to open his wardrobe and to take him off">

1. Download **[clawd-ubuntu.deb](https://github.com/itsashiish/clawd-ubuntu/releases/latest/download/clawd-ubuntu.deb)**.
2. Open your Downloads folder and double-click it. The App Center opens.
3. Click **Install** and type your password. Ubuntu may warn that it doesn't know who made it. That's normal for anything from outside its store.
4. Open **Clawd** from your apps and click **Put Clawd on**.
5. Click **Restart**. Then open Claude, and there he is.

**To update him:** do steps 1 to 3 again, open **Clawd** and click **Update Clawd**. No restart.

**To remove him:** open **Clawd** and click **Take Clawd off** first. Then uninstall Clawd like any other app.

<details>
<summary><b>Double-clicking does nothing, or says no app is installed for it?</b></summary>
<br>

Right-click the file, choose **Open With** and pick **App Center**. If that isn't there either, open the Terminal app, paste this line and press Enter:

```
sudo apt install ~/Downloads/clawd-ubuntu.deb
```

It asks for your password and shows nothing while you type it. Then go on with step 4.

</details>

### From a terminal

```
git clone https://github.com/itsashiish/clawd-ubuntu.git && cd clawd-ubuntu && bash install.sh
```

Then **restart the laptop once**, because logging out isn't enough. No sudo and no downloads.

**To update him:** `git pull && bash install.sh`, with no restart

**To remove him:** `bash uninstall.sh`

## While Claude works

<table>
<tr>
<td align="center" width="33%"><img src="docs/thinking.gif" alt="Clawd stands under a thought bubble"><br><b>Your message arrives</b><br>He thinks on his feet</td>
<td align="center" width="33%"><img src="docs/web.gif" alt="Clawd hops on a keyboard while a web page loads"><br><b>Searching the web</b><br>Pages loading</td>
<td align="center" width="33%"><img src="docs/read.gif" alt="A highlighted line moves down a page"><br><b>Reading a file</b><br>A highlighted line</td>
</tr>
<tr>
<td align="center"><img src="docs/code.gif" alt="Clawd at a screen full of code"><br><b>Writing code</b><br>Red line out, green line in</td>
<td align="center"><img src="docs/command.gif" alt="Clawd behind a laptop with a terminal"><br><b>Running a command</b><br>A terminal</td>
<td align="center"><img src="docs/reply.gif" alt="Clawd types and a page fills with lines"><br><b>Writing the answer</b><br>A page filling up</td>
</tr>
<tr>
<td align="center"><img src="docs/done.gif" alt="Clawd leaves his desk, hops and smiles"><br><b>Finished</b><br>Two small hops</td>
<td align="center"><img src="docs/offline.gif" alt="A signal on the screen never gets through"><br><b>No connection</b><br>He keeps trying</td>
<td align="center"><img src="docs/limit.gif" alt="Clawd is asleep on his keyboard, which fills the screen with the letter z, beside a clock"><br><b>Out of messages</b><br>He dozes off, beside a clock that says when they're back</td>
</tr>
<tr>
<td align="center"><img src="docs/waiting.gif" alt="Clawd puts his laptop away, turns to you and waves"><br><b>Claude needs your answer</b><br>He puts the computer away and waves at you</td>
<td align="center"><img src="docs/mouse.gif" alt="Clawd stands on a keyboard while a large pointer clicks through windows"><br><b>Using your computer</b><br>A pointer, clicking through windows</td>
<td align="center"><img src="docs/wince.gif" alt="A line on the screen turns red and Clawd shuts his eyes"><br><b>A step fails</b><br>A red line, and he winces</td>
</tr>
<tr>
<td align="center"><img src="docs/queued.gif" alt="A page comes up beside Clawd while he works"><br><b>You queue a message</b><br>A page comes up beside him, and he looks</td>
<td colspan="2"></td>
</tr>
</table>

Each answer gets one of five computers at random, and he keeps it until the work is over. 
## When Claude thinks for long

He finds something to do. There are **132 thinking moves**, one after another in every long think, and now and then he gets silly and juggles the three dots of his thought.

<table>
<tr>
<td align="center" width="33%"><img src="docs/think-baking.gif" alt="A loaf rises in an oven beside Clawd"><br>Watches a loaf rise</td>
<td align="center" width="33%"><img src="docs/think-onioning.gif" alt="Clawd peels an onion and a tear comes"><br>Peels an onion</td>
<td align="center" width="33%"><img src="docs/think-herding.gif" alt="Clawd with a crook and a sheep"><br>Minds a wandering sheep</td>
</tr>
<tr>
<td align="center"><img src="docs/think-concocting.gif" alt="Clawd pours red and blue into a flask"><br>Mixes red and blue</td>
<td align="center"><img src="docs/think-computing.gif" alt="Clawd feeds a card to a blue mainframe"><br>Feeds a card to a mainframe</td>
<td align="center"><img src="docs/think-boogieing.gif" alt="Clawd dances under a disco ball"><br>Dances under a disco ball</td>
</tr>
</table>

All 132 are by **[Clintyroo](https://github.com/Clintyroo)**, who drew them for the original. There each goes with a word that Claude Code shows. Chat and Duet don't show those words, so here he picks for himself, and rather one that suits the chat: he bakes when you ask about bread. In a serious chat he only thinks.

## The minis

Chat puts several steps on one line, like *Reading a file, running 2 commands*. He takes that line apart and brings a mini for each step.

<table>
<tr>
<td align="center" width="50%"><img src="docs/minis.gif" alt="Three minis with laptops pop up, work, hop and leave"><br><b>Several steps at once</b><br>A mini for each one, up to five</td>
<td align="center" width="50%"><img src="docs/failed.gif" alt="A mini's laptop shows a red cross and it ducks away"><br><b>A step fails</b><br>A red cross, a shrug, and it's gone</td>
</tr>
<tr>
<td align="center"><img src="docs/research.gif" alt="All five minis work while Clawd watches a bar for each"><br><b>Research</b><br>All five, with a bar for each on his screen</td>
<td align="center"><img src="docs/company.gif" alt="Five minis beside Clawd while he waits"><br><b>Keeping him company</b><br>They can stay while he waits. It's a switch</td>
</tr>
</table>

Opening old steps, folding them or scrolling past them changes nothing. Only the line Claude is on now counts.

## In Duet

Duet shows one short status line while it works, and he plays the part.

<table>
<tr>
<td align="center" width="50%"><img src="docs/duet-think.gif" alt="Thinking it through: Clawd under a thought bubble"></td>
<td align="center" width="50%"><img src="docs/duet-memory.gif" alt="Reading your memory: Clawd reads a page"></td>
</tr>
<tr>
<td align="center"><img src="docs/duet-tasks.gif" alt="Working on your tasks: Clawd and three minis"></td>
<td align="center"><img src="docs/duet-it.gif" alt="Working on it: Clawd at a terminal"></td>
</tr>
<tr>
<td align="center"><img src="docs/duet-file.gif" alt="Reading a file: Clawd with a page"></td>
<td align="center"><img src="docs/duet-follow.gif" alt="Following up: Clawd types a page"></td>
</tr>
</table>

With the sidebar open there are two message boxes. He stands on the one you type in.

## He dresses for the subject

![Clawd and his minis become a cricket match, programmers and cooks](docs/topics.gif)

Ask for the cricket score and the match is on, with him as the umpire. Ask about a biryani and the kitchen crew turns up. He knows **29 subjects** by more than 1,800 words, and goes by the line Claude is on. When that line gives nothing away, he goes by the chat's title.

These seven teams are new, put together from samyin999's own hats and clothes:

![The seven new teams: cricket match, gym, the band, programmers, on holiday, exam week and festival](docs/teams.png)

Two switches in his settings decide how far it goes:

| Dress for the subject | Even over what you picked | What he wears |
| --- | --- | --- |
| on | off | What is scheduled or picked. With neither, he dresses for the subject. This is how he starts |
| on | **on** | The same, until a subject comes up. 90 seconds after the answer he is back in your outfit |
| off | | Only what is scheduled or picked |

## Costumes by the clock

Suits from nine to six, pyjamas at night, and party hats on 31 December. Say what they wear and when, and he changes by himself.

<p align="center"><img src="docs/schedule.png" width="520" alt="The schedule: Serious Business on weekdays, Sleepover at night, New Year on 31 December to 1 January, and the order in which it all counts"></p>

When several things apply, he goes down this list and puts on the first one:

1. **The subject of the chat**, but only while *Even over what you picked* is on
2. **What you put on him by hand during a scheduled time**, until that time is over
3. **What is scheduled.** Dates come before times of day, and one higher up in the list before one below it
4. **What you picked** in the wardrobe
5. **The subject of the chat**, or pyjamas late at night

## Somebody else for a change

![A robot stands in Clawd's place and works at a computer, beside a cat and a pot plant with laptops of their own](docs/characters.gif)

A **robot**, a **cat** or a **pot plant** can take his place, or that of any mini. Each has its own way to turn up, think, work, celebrate, sleep and go. Pick one under **Characters** in the wardrobe.

<p align="center"><img src="docs/characters.png" width="520" alt="The wardrobe's page with characters: Robot, which is on, Cat and Pot plant"></p>

These three are drawn for this version. You can have Claude make more, as with costumes: ask for *a small dragon instead of a mini*.

## Make your own

<p align="center"><img src="docs/yours.png" width="520" alt="The wardrobe's page for what you made or got: a set called Garden party with a team, a beekeeper, a gardener and a snail"></p>

A costume, a character or an animation is a small file with a drawing in it, and Claude can write one for you. For something to wear or to be, open **Yours** in the wardrobe. For something he does, such as *he flies a kite*, open **Moves**.

1. Press **Copy what to tell Claude** and paste it into a new chat. Add what you'd like, such as *a beekeeper with a net*.
2. Copy the block that Claude writes.
3. Press **Paste** in the wardrobe. A costume hangs there, and one click puts it on. An animation is one of his moves from then on.

### Add a whole set

The original has a [free marketplace](https://samyin999.github.io/busy-clawd-marketplace/) with costumes and animations that people share. They fit here too, and **Free sets made by others** under **Yours** opens it in your browser.

- **Add…** takes files, several at once, and a set as the .zip that the marketplace gives you.
- **Add a folder…** takes a folder with a set in it.

A set stands together under its name, and one button removes all of it. Undo brings it back.

He only reads the drawing out of a file: nothing in it is ever run, and when something is wrong with it he says what.

## Left, centre or right

![Clawd hops from the right end of the message box to its centre, works there with minis on both sides, then hops to the left end and back](docs/places.gif)

He stands wherever you like on the message box. Pick a place in his settings and he hops over, or pick **him** up:

![A hand lifts Clawd off the message box. He dangles, his legs swing, and he drops on the left, in the centre and on the right](docs/held.gif)

Hold the mouse button on him and drag. He dangles until you let go, and lands on whichever of the three places is nearest.

- **Right**, at the end by the microphone. This is how he starts.
- **Centre**, exactly in the middle, with minis on both sides of him. When Chat's round scroll arrow comes up there, he steps aside for it and comes back once it's gone. In a new chat he stands beside the greeting until you've sent something.
- **Left**, with his minis to his right. He makes room for the buttons under an answer and for Duet's status line.

At either end he keeps the same distance from it at every size. Whatever button is under him gets its own clicks.

## He keeps his feet on the box

![The message box grows with lines and a picture, and Clawd rides up and down on its edge](docs/height.gif)

New lines, pictures, files, a queued message, forty empty lines, a wider window, Duet's sidebar: he rides the top edge up and down with it.

## The rest of the time

<table>
<tr>
<td align="center" width="33%"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Waiting for you</b><br>One of 27 small idles</td>
<td align="center" width="33%"><img src="docs/asleep.gif" alt="Clawd sleeps standing up"><br><b>Five quiet minutes</b><br>He falls asleep. Late at night he puts on pyjamas first</td>
<td align="center" width="33%"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>You click him</b><br>A smile and a wave. The minis do it too</td>
</tr>
<tr>
<td align="center"><img src="docs/petting.gif" alt="The pointer strokes Clawd. He shuts his eyes and a heart comes up"><br><b>You stroke him</b><br>Move the pointer over him, to and fro. He shuts his eyes</td>
<td colspan="2" align="center"><img src="docs/menu.png" width="420" alt="A small menu over Clawd: Wardrobe and settings, Hide for 30 minutes, Hide for an hour"><br><b>Quiet time</b><br>Right-click him, and he hides for 30 minutes or an hour. He comes back by himself</td>
</tr>
</table>

<details>
<summary><b>See his idles</b></summary>
<br>

![25 of his idles, each with its name](docs/idles.gif)

Two of them need room to walk:

![Clawd puts on a fedora, one white glove and shiny shoes, moonwalks away and back, and strikes a pose](docs/moonwalk.gif)

![Clawd trips over nothing, falls flat on his face, gets up, looks round to see who saw, and whistles his way home](docs/trip.gif)

<sub>Pictures by samyin999, from busy-clawd. The moonwalk and the trip are by [sgvirtzman-ux](https://github.com/sgvirtzman-ux/busy-clawd).</sub>

</details>

<details>
<summary><b>See the nine ways he turns up</b></summary>
<br>

![All nine arrivals, each with its name](docs/arrivals.gif)

<sub>Picture by samyin999, from busy-clawd.</sub>

</details>

## You choose his moves

<p align="center"><img src="docs/moves.png" width="520" alt="The page with his moves: how often idles come, how often he gets silly, when he falls asleep, and a card with a tick for every idle"></p>

Every idle, arrival, computer and thinking move has a card, and so do the animations you added. Point at one and it plays. Untick what you don't want to see again.

You also say **how often** idles come, from every 20 seconds to never, how often he gets silly, and when he falls asleep.

## The wardrobe

![Clawd and his five minis change from pirates into astronauts, wizards, a football team, Halloween and cooks](docs/wardrobe.gif)

**Right-click him** and pick **Wardrobe and settings**. It opens in a window of its own.

<p align="center"><img src="docs/wardrobe.png" width="480" alt="The wardrobe window: Clawd and his minis stand as pirates on a small theatre stage with a red curtain, over tabs and cards with teams to pick from"></p>

- **The stage** shows all six. Click one of them and the light is on whoever you're dressing. They duck behind the message box, change, and come up smiling.
- **Teams** dress all six of them at once. There are 30, and a badge says which one is on, and on whom.
- **Sets** are one team member's whole outfit, for whoever you pick at the top.
- **Hats, clothes and accessories:** about 150 of them, for him or for any mini.
- **Favourites:** put a look together, press the star on the message box, and it's one click away.
- **Characters** are somebody else in his place or a mini's.
- **Yours** has what you made, and the sets you added.
- **Surprise me** dresses all six in things that go together.
- **Search:** just start typing, or press Ctrl+F. **Undo** brings back what you took off.
- **Schedule** and **Moves** are pages of their own, as above.
- **Settings** have his place and his size, shown on a piece of Chat, the two switches for dressing up, whether the minis help or keep him company, and quiet time.

<p align="center"><img src="docs/settings.png" width="480" alt="The settings: his place and his size on a small message box, his clothes and the minis"></p>

It all stays on after a restart and after an update.

## How it works

The original is a plugin, and plugins only reach the Code tab. Chat and Duet have no way in. So here he comes from the outside: the desktop draws him, and the Claude app is never changed.

```mermaid
flowchart LR
    A["Claude app<br>Chat or Duet"] -->|"what a screen reader sees"| B["watch.py<br>finds the message box<br>and the kind of work"]
    B -->|"places, kinds, numbers"| C["brain.ts<br>picks the scene,<br>the minis, the outfit"]
    C --> D["busy-clawd<br>draws and moves him"]
    D --> E["GNOME extension<br>paints him on<br>Claude's window"]
```

**1. Seeing.** Linux apps describe their windows for screen readers. `watch.py` reads that up to a few times a second: where the message box is, whether Claude is answering, and which short line it shows. All the wording he goes by is in one file, `rules.json`.

**2. Deciding.** `brain.ts` takes the place of the part that followed a Claude Code session. It turns "reading a file, running 2 commands" into a scene and three minis.

**3. Drawing.** samyin999's own code turns that into a list of coloured rectangles, 30 times a second, exactly as in the original.

**4. Standing there.** A GNOME Shell extension paints them as part of Claude's own window. So he moves with it, minimises with it, and goes behind whatever covers it.

<details>
<summary><b>What was tricky</b></summary>

- **The app describes nothing until it's asked.** GNOME's accessibility setting has to be on before Claude starts. That is why the first install needs a restart.
- **The message box doesn't say how big it is.** The app names the text field, not the rounded box around it. With more lines, pictures or the sidebar open, the right box is a different one each time, so he works out which.
- **Old steps look like new ones.** Open a finished step and its rows appear just as fresh work does. The running clock on the line is what tells them apart.
- **The newest line is the hardest one to get.** Ask for the last 120 lines of a long conversation and you are given the first 120, turned round. He went quiet in long chats until he counted from the other end himself.
- **A long chat is slow to read.** Asking the app for everything on screen took a quarter of a processor core with 1,500 messages open. He now remembers where the busy places are and asks only there.
- **A browser tab can be called Claude too.** He goes by the program, never by the window's title.
- **GNOME reads an extension's files only once.** Each version gets a folder of its own, which is how updates work without a restart.

</details>

## What he costs

Seeing what Claude does is nearly all of it. This is what that adds, for the Claude app and himself together, as a share of **one** processor core. It was measured on a stand-in for the app, so yours will differ.

| A chat with 1,500 messages | At first (0.3) | Now |
| --- | --- | --- |
| Claude is writing | 23% | 13% |
| Nothing happens | 22% | 9% |
| Nothing has happened for a minute | 22% | 2% |
| Claude is behind another window or minimised | 21% | 2% |

Measured again for 0.7, nothing was added to that. Drawing him costs the same as in 0.6, and a little more only while he does a thinking move.

In a chat with 20 messages it's as low as it was: about 10% while Claude writes, 3% while nothing happens, and now 1% after a quiet minute.

## Privacy

He sees **what kind** of thing Claude is doing. To find that out, `watch.py` reads the Claude window as a screen reader does, compares what it sees with `rules.json` in memory, and lets it go. To dress for the subject he also compares the line Claude is on and the chat's title with his word list, and keeps only the name of the subject, like *kitchen*. From the bar with your queued messages he takes how many there are, and from the notice about your limit the time it ends. Switch **Dress for the subject** off and he never looks at the title. `watch.py` passes on places, kinds and numbers, never words. Nothing you or Claude write is saved, and he uses no network. The link to the marketplace opens in your browser, and only when you click it. A .zip you add is only looked into.

<details>
<summary><b>Exactly what he changes and keeps</b></summary>

- `install.sh` adds one extension for your user, `clawd-chat@itsashiish`, and turns on one GNOME setting, `toolkit-accessibility`. `uninstall.sh` puts both back. From a terminal it also adds the Clawd app to your apps, if the .deb hasn't.
- The .deb puts its files in `/usr/share/clawd-ubuntu` and adds the Clawd app. It changes nothing else until you click **Put Clawd on**, which runs `install.sh`.
- `~/.config/clawd-chat/` keeps your outfits, favourites, schedule, moves and switches, your own costumes in `costumes/` and animations in `animations/`, how the setting was before, and the previous version of him after an update.
- `~/.cache/clawd-chat-arrival` keeps the number of the way he last turned up, and `~/.cache/clawd-chat-hello` that he has said hello once.
- `uninstall.sh` leaves your outfits and what you made. `uninstall.sh --all` takes them too.

</details>

## Good to know

- **Chat and Duet only.** In the Code tab, use [the original](https://github.com/samyin999/busy-clawd).
- **English only.** He knows Claude's lines and your subjects by their English words. In another language he still stands there and types along, but he won't know a search from a file.
- **He hides** when a menu opens where he stands.
- **Narrow windows** show fewer minis, with animations off in GNOME he keeps still, and on Power Saver he skips his idles.
- **An update to the Claude app** can change its wording or layout. If he stops noticing something, `rules.json` is the place to look.
- Made on Ubuntu 26.04 with GNOME 50 on Wayland, and tried on a test desktop with GNOME 51. On another version `install.sh` stops and changes nothing.

<details>
<summary><b>Something is off?</b></summary>
<br>

```
python3 -I ~/.local/share/gnome-shell/extensions/clawd-chat@itsashiish/check.py
```

It puts `clawd-check.txt` on your Desktop, which says what he can and can't see. Read it through before you add it to an issue.

</details>

<details>
<summary><h2>Working on him</h2></summary>

```
npm install --global esbuild
sh src/build.sh        # builds extension/clawd.js
bash install.sh        # puts your copy on the message box
```

| File | What's in it |
|---|---|
| `extension/watch.py` | finds the message box and what kind of thing Claude is doing |
| `extension/rules.json` | every word he goes by, and the 29 subjects |
| `extension/main.js` | paints him on Claude's window and hears clicks |
| `extension/extension.js` | loads the newest version of him |
| `extension/wardrobe.js` | the wardrobe and the settings, in one window |
| `extension/schedule.js`, `moves.js`, `costumes.js` | the pages for the schedule, his moves, and what you made or added |
| `extension/parts.js` | small pieces that all the pages are made of |
| `extension/make-a-costume.md`, `make-an-animation.md` | what **Copy what to tell Claude** copies |
| `extension/words/` | the 132 thinking moves by Clintyroo, each read when he first does it |
| `extension/stage.js` | the little stage in his windows |
| `extension/settings.js` | keeps all you chose, and reads what you made |
| `extension/check.py` | writes the check file |
| `extension/clawd.js` | built from `src/` and `busy-clawd/`, not edited by hand |
| `package/` | the Clawd app, and `build-deb.sh`, which makes the .deb |
| `src/brain.ts` | what he makes of what Claude does |
| `src/crews.ts` | the seven new teams, made from the original's pieces |
| `src/engine.ts` | runs the original drawing and movement |
| `src/held.ts` | how he hangs and lands when you pick him up |
| `src/plans.ts` | the schedule, by the original's rules |
| `src/moves.ts` | his moves, their little pictures, and how often they come |
| `src/own.ts` | hangs up what you made or added, checked as the original does |
| `src/characters/` | the robot, the cat and the pot plant |
| `src/thoughts.ts` | which thinking move he picks |
| `src/petting.ts` | what counts as stroking him, and the heart |
| `src/stand.ts` | where he and his minis stand on the message box |
| `src/figures.ts` | the wardrobe's pictures, taken over from the original |
| `busy-clawd/` | samyin999's own files, unchanged but for the one its README names |

The GIFs here are drawn by the same code that runs on your desktop, on a drawn message box.

</details>

## Thanks

To **[samyin999](https://github.com/samyin999)** for [busy-clawd](https://github.com/samyin999/busy-clawd). Every hop, hat and nap in here is their work, and Clawd is a joy to have around because of it. The schedule, the formats for costumes, characters and animations, and the sets come from there as well.

To **[Clintyroo](https://github.com/Clintyroo)** for the 132 thinking moves.

To **[sgvirtzman-ux](https://github.com/sgvirtzman-ux/busy-clawd)** for the moonwalk and the trip.

## Licence

The code is [MIT](LICENSE), like the original. That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
