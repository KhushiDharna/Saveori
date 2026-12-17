# Saveori Kitchen guide (CSC413-8 Lab Exercise 2)

**Domain:** Saveori is a food management and waste tracking system for restaurants, caterers and cloud kitchens. This page is the **Kitchen guide** inside the Saveori app: the screen kitchen staff open at the start of a shift to see what stock must be used first, how to do the fridge check, and what to print for the fridge door.

**Where it lives:** it is part of the same Saveori app. The dashboard sidebar has a **Kitchen guide** link (under "Kitchen") that opens `/kitchen-guide/index.html`. The page itself is plain HTML styled only with Tailwind CSS. It has **no JavaScript**: no `<script>` tag, no `onclick` or other event attributes, no JS library.

## How to run it

```bash
cd frontend
npm install
npm run dev                    # then open http://localhost:5173/kitchen-guide/index.html
npm run build:kitchen-guide    # rebuilds styles.css from input.css with the Tailwind CLI
```

Use the full address ending in `index.html`. In dev mode Vite answers `/kitchen-guide/` (without the file name) with the React app, which does have JavaScript. The page also works if you open `index.html` straight from the folder.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page. Every style is a Tailwind utility class on the elements. |
| `input.css` | Tailwind source: Saveori colours, named variants (`chef:`, `manager:`, `pick-fridge:` …) and the A4 `@page` size. |
| `styles.css` | Compiled by the Tailwind CLI from `input.css`. Not minified on purpose, so the range syntax stays readable. |
| `media/` | Shelf map pictures (light, dark, 1x, 2x), the fridge check video (WebM and MP4), poster and caption file. |
| `media/fifo-check.en.vtt` | WebVTT captions written for this video, with two speakers. |
| `screenshots/` | Screenshots of each context. |
| `WALKTHROUGH.md` | Plain-language notes for the 5-minute lab demo. |

## Who uses this page, and where

- **Cooks and chefs** in a hot, busy kitchen, often on a phone or a wall tablet, with wet or gloved hands. They need to know *what to cook first today*.
- **The store manager**, who orders stock and books the food bank pickup. They need to know *how much money is at risk* and whether a donation is arranged.
- **Whoever does the morning fridge check**, who wants a paper sheet on the fridge door to tick and sign.

## Part A: context matrix

| # | Group | Situation | How CSS detects it | What changes on the page | Why this helps that user | Thought of but rejected, and why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Screen | Cook on a phone, upright, standing at the prep counter | `(width < 40rem)` (Tailwind `max-sm:`) and `<source media="(width < 40rem)">` | The video is replaced by a still picture and the 7 steps written as a numbered list, with a "watch anyway" link. The jump menu is hidden so the Use first list starts higher. The wide shelf map becomes a **close-up of only the red Use first bin**, and moves **below** the list. | Mobile data is not spent on a video they have seen before. The list they came for is near the top, and the close-up is readable on a small screen, unlike a shrunken wide map. | Making the whole page one column only. It changes the look but not what the cook gets first. |
| 2 | Screen | Phone held sideways (for example propped against the spice rack) | `(orientation: landscape) and (height < 30rem)` (custom variant `short-landscape:`) | The header stops being sticky and the jump menu hides. The fridge and the freezer/dry store lists sit side by side. | A sideways phone is only about 360 px tall. A sticky header would take half the screen. | Hiding the header completely: then "Back to dashboard" and the safety rules are gone. |
| 3 | Screen | Manager at a desktop | `(width >= 40rem)`, `(width >= 64rem)` | The wide shelf map is shown above the list, and the lists sit in two columns. The video plays inline with captions. | On a big screen there is room for the overview first, then details. | A three-column grid: the item cards became too narrow to read prices. |
| 4 | Input | Finger on a touch screen, often with wet or gloved hands | `(pointer: coarse)` (`pointer-coarse:`) and `(hover: none)` (`no-hover:`) | Tick boxes grow from 20 px to 28 px and every tappable row is at least 48 px tall. The "Idea: …" cooking tip under urgent items is always shown, because there is no hover. | Small boxes are hard to hit with a gloved finger. Information hidden behind hover would never appear on touch. | Removing the tips on touch screens: they are the most useful part for a cook. |
| 5 | Input | Mouse user | `(hover: hover)` (Tailwind's `hover:`) | Cards lift slightly and show the cooking tip on hover. | Keeps the desktop list compact while still offering the tip. | Showing a tooltip with `title=""`: it is slow, cannot be styled and keyboard users never see it. |
| 6 | Input | Keyboard only (or a switch device) | `:focus-visible`, `:focus-within`, `:focus` | A "Skip to Use first today" link appears on the first Tab. Every link, radio pill, tick box, summary and button gets a thick 3 px blue outline. Focusing inside a card shows its tip, the same as hovering. | Kitchen tablets are sometimes used with a small keyboard. Nothing is reachable only by mouse. | Using CSS `order` to move the manager's section to the top: the visual order would no longer match the Tab order. Instead the manager section is placed first in the HTML and hidden for cooks. |
| 7 | User setting | Reduced motion turned on | `(prefers-reduced-motion: reduce)` (`motion-reduce:`) and `no-preference` (`motion-safe:`) | The pulsing dot on "Use today" is removed. Instead the card gets a **thick solid red left border** and the badge reads **"⚠ USE TODAY"** in capitals. Card lift on hover and smooth scrolling are turned off. | The urgency still stands out without anything moving, for people who get dizzy from motion. | Just switching the animation off: the urgent items would then look the same as the others. |
| 8 | User setting | Dark mode | `(prefers-color-scheme: dark)` (`dark:`) and `<source media="(prefers-color-scheme: dark)">` | Dark brown palette. The shelf map swaps to a **dark version of the picture** instead of showing a bright white box. Red text becomes a lighter red so it stays readable. | Late cloud-kitchen shifts and dim store rooms: a white screen dazzles. | Inverting the image with `filter: invert()`: the red Use first bin turned cyan and lost its meaning. |
| 9 | User setting | High contrast | `(prefers-contrast: more)` (`contrast-more:`) | Soft tinted backgrounds become plain white or black, all text becomes full black or white, every card gets a 2 to 4 px border, and urgency badges become outlined with a **⚠ symbol** so they do not depend on red. Captions get a solid black box and bigger text. | Someone who cannot tell red from amber, or needs strong contrast, still sees which items are urgent. | Only making the text darker: the red, amber and grey badges would still look alike. |
| 10 | Output | Printing | `@media print` (`print:`) and `@page { size: A4 }` | Printing gives a **one-page A4 "Use-first and donation sheet"**: date and shift, money at risk, a table of every item with "What to do" and an empty **Initials** column, a line for the fridge temperature and a signature, and the full address printed after each link. The header menu, buttons, filters, video and pictures are hidden. | This is the paper that goes on the fridge door for the shift. It shows **all** items even if the screen was filtered. | Printing the screen layout of cards: it took three pages and had tick boxes that cannot be ticked on paper. |
| 11 | Output | Very sharp screen (2x and up) | `(resolution >= 2dppx)` (custom variant `retina:`) and `srcset="… 1x, …@2x 2x"` | The 2x shelf map is loaded only on sharp screens. Urgent card borders become 1.5 px so they look as heavy as on a normal screen. | Labels in the shelf map stay crisp. Normal screens do not download the bigger file. | Always loading the 2x picture: wastes data on cheap phones. |
| 12 | Domain | **Different user role**: cook or store manager | Radio buttons + `body:has(#role-manager:checked)` (custom variants `chef:` and `manager:`) | Cook view: Use first list, then "Today's special ideas". Manager view: **Money at risk** (₹3,070), money already lost, and the food bank pickup status come first; the cooking ideas are hidden. | Each person sees their own most urgent job first. | Two separate pages: the list would be duplicated and could get out of step. |
| 13 | Domain | **Urgent**: item must be used today | `:has([data-urgency=today])` style, badge with `animate-ping` | Red card, red "Use today" badge with a pulsing dot, and a cooking idea (for example paneer tikka). | Paneer and pav lost today are money lost; the cook sees them first. | A flashing whole card: distracting and bad for people with motion sensitivity. |
| 14 | Domain | **Error**: food already past its use-by date | dashed border, striped background, `::before` text | Name is struck through, "⛔ Past use-by" badge, and "Do not serve." is added in front of the instruction by CSS. The tick box says "Logged as waste" instead of "Used". | Serving expired food is a safety risk. It must never look like a normal item. | Hiding expired items: then nobody logs the waste and the money lost is never seen. |
| 15 | Domain | **Empty**: nothing in the freezer is expiring; no food bank pickup booked | `:empty` + `::after` | Freezer: "✓ Nothing in the freezer expires this week. Good work. Check the walk-in fridge list next." Pickups (manager): an amber warning "No pickup is booked yet. Book one before 4 pm…". | An empty box would look broken. The message tells them what to do next. | Leaving the empty freezer heading out: staff would wonder whether the freezer was checked. |
| 16 | Domain | **Item done**: cook ticks an item | `li:has(:checked)`, `:not(:has(:checked))` and a CSS counter | The card turns green and faded, the name is struck through, the badge disappears, and the bar "Still to do in this view: N items" counts down. | They can see at a glance what is left before service. | Removing ticked cards: a wrong tick would make the item vanish with no way to see it. |

## Part B: checklist

**Media**
- `<video>` with WebM and MP4 sources, a poster and `<track kind="captions" default>` pointing to `media/fifo-check.en.vtt`, which I wrote with two speakers using `<v Chef Asha>` and `<v Ravi>`.
- `<picture>` with four `<source>` elements: a different picture (close-up of the Use first bin, square) on phones and a wide shelf map on bigger screens, each with a dark version and 1x/2x files.

**Media queries used (13, in all 4 groups)**

| Group | Queries |
| --- | --- |
| Screen | `(width < 40rem)`, `(width >= 40rem)`, `(width >= 64rem)`, `(orientation: landscape) and (height < 30rem)` |
| Input | `(pointer: coarse)`, `(hover: hover)`, `(hover: none)` |
| User setting | `(prefers-reduced-motion: reduce)`, `(prefers-reduced-motion: no-preference)`, `(prefers-color-scheme: dark)`, `(prefers-contrast: more)` |
| Output | `print`, `(resolution >= 2dppx)` |

Range syntax is used for width, height and resolution (`width < 40rem`, `height < 30rem`, `resolution >= 2dppx`). Reduced motion and print are both included.

**Pseudo-classes used (11)**

| Pseudo-class | Where |
| --- | --- |
| `:hover` | cards lift, menu links, buttons |
| `:focus` | skip link appears |
| `:focus-visible` | 3 px outline on every control |
| `:focus-within` | card shows a ring and its tip when the tick box is focused |
| `:checked` | radio pills and tick boxes |
| `:has()` | role switch (`body:has(#role-manager:checked)`), storage filter, card changes when ticked, pill shows focus |
| `:not()` | `not-has-[:checked]` only counts unticked items |
| `:empty` | freezer list and food bank pickup list |
| `:target` | the section you jump to from the menu gets a ring |
| `:nth-child(even)` | zebra rows in the printed table |
| `:popover-open` / `[open]` | safety rules popover and the open transcript `<details>` (Tailwind `open:`) |

**Pseudo-elements used (6)**

| Pseudo-element | Where |
| --- | --- |
| `::cue` and `::cue(v[voice='…'])` | captions: black box; Chef Asha in yellow, Ravi in light blue italics |
| `::before` | "✓ " on the chosen pill, "⚠" on urgent badges in reduced motion and high contrast, "⛔ " and "Do not serve." on the expired item |
| `::after` | empty-state messages, the live counter number, link addresses on the printout |
| `::marker` | coloured numbers in the special ideas, the steps and the safety rules |
| `::selection` | Saveori wheat colour when text is selected |
| `::backdrop` | dark layer behind the safety rules popover |

## Part C: challenges chosen

**C1, multi-step flow with no JavaScript.** Step 1 asks who is on shift (cook or store manager). That choice changes what appears later: the manager gets the money at risk and donation status first, the cook gets the cooking ideas. Step 2 picks a storage place (everywhere, walk-in fridge, freezer, dry store). Only that list stays, and the "Still to do" counter recounts only the items still visible, because hidden items do not count in a CSS counter. Choosing the freezer shows the empty-state message.

**C2, a proper printout.** `Ctrl + P` gives a one-page A4 use-first and donation sheet (checked in Chrome's PDF output: 1 page, A4). It contains the date and shift, money at risk, a table of all 8 items in order of urgency with what to do and an initials column, a line for the fridge temperature and the signature, and the web address printed after each link.

(The captions also style two speakers differently, which is the idea behind C4, but C1 and C2 are the two being submitted.)

## Browsers

Built and checked for Google Chrome. Notes for other browsers, from their documentation, not tested on real devices:
- Firefox does not support `::cue()` with an argument, so both speakers show in the same caption colour there; the captions still show.
- Older Safari (before 17) and Firefox (before 125) do not support the `popover` attribute, so the safety rules box would not open there. The same rules are in the video and the printed sheet.
- `:has()` needs Firefox 121 or newer.

## Accessibility checks done

- Keyboard only: every control reachable with Tab, arrow keys move between radio pills, clear outline on each.
- 320 px wide: no sideways scrolling (page width stays 320 px).
- 200% zoom: same layout as a 640 px window, no sideways scrolling.
- Page has no `<script>` and no `on…=` attributes.

## Credits

All media was made for this project, with no stock files:
- Shelf map pictures, video slides and poster: drawn with a Python script (`frontend/lab2-tools/make_media.py`) using Pillow.
- Voices in the video: generated with espeak-ng (GPL-3.0), voices `en-gb+f3` (Chef Asha) and `en-gb+m3` (Ravi).
- Caption file: written for this video.
- Font in the pictures: Inter by Rasmus Andersson, SIL Open Font License.
- Styles: Tailwind CSS v4 (MIT).
- Links on the printout: Food Safety and Standards Authority of India, and UNEP Food Waste Index Report 2024.

Item names, quantities and prices are Saveori's own sample data, the same as on the dashboard.

Total size of this folder: about 3 MB (limit 25 MB).
