# Lab demo walkthrough (5 minutes)

Plain notes for the live demo: what to show, how to show it in Chrome DevTools, what each piece of code does, and where to edit if the evaluator asks for a change.

## Before you start

1. `cd frontend`, then `npm run dev` in one terminal.
2. Open `http://localhost:5173/kitchen-guide/index.html` in Chrome. (Or click **Kitchen guide** in the dashboard sidebar.)
3. In a second terminal, start the Tailwind watcher so edits show up live:
   `npx tailwindcss -i public/kitchen-guide/input.css -o public/kitchen-guide/styles.css --watch`
4. Open DevTools (`F12`). Press `Ctrl + Shift + P` and type "rendering" to open the **Rendering** tab. That is where you fake dark mode, reduced motion, high contrast and print.

## Two situations to demo (pick any two)

**A. Phone in the kitchen.** Press `Ctrl + Shift + M` (device toolbar), choose a phone such as "iPhone SE".
Point out: the video became a picture plus written steps, the shelf map became the close-up of the red Use first bin and moved under the list, the menu links are gone, and the tick boxes are bigger (touch device = `pointer: coarse`).

**B. Reduced motion.** Rendering tab → "Emulate CSS media feature prefers-reduced-motion" → `reduce`.
Point out: the pulsing dot on Paneer and Pav buns disappears, and instead the card gets a thick red left border and the badge says "⚠ USE TODAY". The urgency is still clear without movement.

**C. Print.** Rendering tab → "Emulate CSS media type" → `print`, or just press `Ctrl + P`.
Point out: one A4 sheet, all items in a table with an Initials column, the fridge temperature line, and link addresses printed after the links.

**D. Role switch (no JavaScript).** Click **Store manager**. The "Money at risk" section appears at the top and "Today's special ideas" disappears. Then pick **Freezer** in Step 2 to show the empty-state message.

**E. Dark mode / high contrast.** Rendering tab → `prefers-color-scheme: dark`, or `prefers-contrast: more`.

## How the "no JavaScript" interactions work

| What you see | How it works |
| --- | --- |
| Cook / Store manager switch | Two radio buttons with ids `role-chef` and `role-manager`. In `input.css`, `@custom-variant manager (body:has(#role-manager:checked) &);` makes a short name. So `manager:hidden` means "hide this when the manager radio is ticked" and `hidden manager:block` means "only show for the manager". |
| Storage filter | Same idea: radios `store-fridge`, `store-freezer`, `store-pantry`. Each list says which picks hide it, e.g. the fridge list has `pick-freezer:hidden pick-pantry:hidden`. |
| Card turns green when ticked | `has-[:checked]:bg-green-50` on the `<li>` = "if this card has a ticked box inside, make it green" (`:has()`). |
| "Still to do: N items" | A CSS counter. The section has `[counter-reset:todo]`. Each card has `not-has-[:checked]:[counter-increment:todo]` (count only if not ticked). The number is printed with `after:content-[counter(todo)]`. Hidden lists (`display: none`) are not counted. |
| Freezer message | The `<ul>` is completely empty, so `empty:after:content-['…']` writes the text (`:empty` + `::after`). Underscores `_` in Tailwind values become spaces. |
| Safety rules box | HTML `popover` attribute and a button with `popovertarget="safety-rules"`. The browser opens and closes it. `backdrop:bg-bark/60` colours the dark layer behind it. |
| Section ring when jumping | Menu links go to `#use-first` etc. `target:ring-4` styles the section that matches the address (`:target`). |
| Transcript | `<details>` / `<summary>`. `open:bg-[#faf7f2]` styles it when open. |

## Likely questions, with short answers

- **Where is your range syntax?** In `styles.css`: `@media (width < 40rem)`, `(width >= 40rem)`, `(height < 30rem)`, `(resolution >= 2dppx)`. Tailwind's `sm:` and `max-sm:` compile to range syntax. The CSS is not minified, because the minifier rewrites range syntax back to `min-width`.
- **Where is `::cue`?** On the `<video>` tag: `[&::cue]:bg-black/85` gives the caption box, `[&::cue(v[voice='Chef_Asha'])]:text-[#ffd66b]` makes Chef Asha yellow, and Ravi gets light blue italics. The voice names come from `<v Chef Asha>` in `media/fifo-check.en.vtt`.
- **Why is the manager section first in the HTML instead of using `order`?** Moving things with CSS `order` changes what you see but not the Tab order, so keyboard users would jump around. Putting it first in the HTML and hiding it for cooks keeps both orders the same.
- **Why does the phone get a picture instead of the video?** `max-sm:hidden` hides the video under 40rem and `sm:hidden` hides the picture-and-steps block above it. The video has `preload="none"`, so a hidden video downloads nothing.
- **How does the `<picture>` choose?** The browser takes the first `<source>` whose `media` matches: dark phone, phone, dark desktop, else the `<img>`. `1x, 2x` in `srcset` picks the sharp file on sharp screens.
- **How did you make sure print fits A4?** `@page { size: A4 portrait; margin: 12mm; }` in `input.css`, small print text sizes (`print:text-[10.5pt]`), and Chrome's PDF output is one page.

## Small live changes you might be asked for

| Request | Where to change it |
| --- | --- |
| Make the phone breakpoint smaller | `index.html`: change `max-sm:` / `sm:` to `max-md:` / `md:` on the video (search "max-sm:hidden"). For the picture, change `(width < 40rem)` in the two `<source media>` attributes. |
| Change the empty freezer message | `index.html`, search "Nothing_in_the_freezer". Edit the text, keep `_` for spaces and avoid apostrophes. |
| Make the reduced-motion border thicker | Search `motion-reduce:border-l-8`, change `8` to `12` (two places: Paneer and Pav buns). |
| Change Ravi's caption colour | Search `voice='Ravi'`, change `text-[#9be7ff]` to another colour. |
| Make focus outlines thicker | Search `focus-visible:outline-3`, change to `focus-visible:outline-4`. |
| Hide the prices on the printout | Search "Money at risk today and tomorrow", add `hidden` to that `<p>`'s class. |
| Add another item to the fridge list | Copy one `<li class="group/card …">…</li>` block in the fridge `<ul>` and change the text. The counter updates by itself. Add a row to the print `<table>` too. |
| Change the print margins | `input.css`, `@page { margin: 12mm; }`. |
| Show the manager view first by default | Move `checked` from the `role-chef` radio to `role-manager`. |

After an edit, the watcher rebuilds `styles.css`; refresh the page. If the watcher is not running, run `npm run build:kitchen-guide`.
