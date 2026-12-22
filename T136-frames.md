# T136 frame check (T155): Lane O frames O-1..O-11 against the app

Measurement only. No app code was changed.

- **App:** commit `3492f97` (branch `t47-workshop`), built detached in `.claude/worktrees/frames`. The build used the pinned generator `dff2a30` and BOSL2 `f33460b`, taken from webdev's submodule checkouts through `SORTIMO_GENERATOR_DIR` and `BOSL2_DIR`. The app was served with `vite preview` on port 4181.
- **Frames:** `specs/build-backlog/o-*.png` (backlog lines 664-678). O-12 has no image, so it is not checked.
- **Browser:** Playwright Chromium. Desktop viewport 1440×900. O-11 at 390×844, 2× DPR, mobile.
- **Reproduction:** `capture.mjs` in this folder seeds `window.sortimo.store.update`, as the specs do. The seeds approximate the frames. Names, versions, the case header ("Untitled" vs "Service van") and the generator id differ. Some bins sit in different rows than in the frame, so the row letters differ. None of these are counted as mismatches below.
- **Screenshots:** `T136-frames/*.png`. Raw text dumps are in `T136-frames/facts.json`.

Mismatches are listed as: frame → what the frame shows / what the app shows / `file:line` likely responsible. File lines are from a grep of the source at 3492f97, not from a running trace.

## Global (appear in several frames)

| # | Frames | Frame shows | App shows | Likely source |
|---|---|---|---|---|
| G1 | O-1, O-3, O-4 | Plan footer legend: `linked to a library type` and `no mark: loose` | `label bar` and `divider zones` only | `src/ui/planner.ts:360` (fallback legend in `board-foot`) |
| G2 | O-1, O-10 | Drag tooltip with size and mm: `3 × 3 · 156 × 156 mm`, and `2 × 2 · 104 × 104 mm · stops at Ferrules` | Size only: `4 × 3`, `3 × 2 · stops at Ferrules`. No mm | `src/ui/planner.ts:685` (stop tag) and `:692` (`rz-tag`) |
| G3 | all | Footer disclaimer is `Not affiliated with, endorsed by or sponsored by Sortimo.` | Adds a second sentence: `Sortimo, T-BOXX and related names are trademarks of their respective owner(s)…` | `src/ui/about.ts:6` |

## O-1 Plan: dragging an edge of a loose bin

Screenshot: `T136-frames/o-1-plan-resize-drag.png`

- **Frame:** dark tooltip `3 × 3 · 156 × 156 mm` on the dragged edge. Selected panel shows `3 × 3 loose`, "No room front to back: WAGO 221 is next to it."
- **App:** the grip works and the bin resizes (3×3 → 4×3 in the test). The tooltip reads `4 × 3` with no mm, and the bin stops at the neighbour. Selected panel and chips match the frame.
- **Mismatch:** G2 (tooltip text), G1 (legend).

## O-2 Plan: a saved type dragged from the library

Screenshot: `T136-frames/o-2-library-drag.png`

- **Frame:** library card dragged onto the plan, dashed green ghost labelled `Fits · drop here`. Right rail header `LIBRARY · 3 SAVED TYPES`.
- **App:** the same ghost, `Fits · drop here`. Rail header is `LIBRARY · 3`.
- **Mismatch 1:** rail header lacks `SAVED TYPES`. Likely `src/ui/planner.ts:152` (`lib-drawer` section header) or `src/ui/lib-cards.ts`.
- **Not confirmed:** the frame's footer note `Linked bins keep their version. A new version asks which bins move up.` is in code at `src/ui/planner.ts:157`, but was not visible in the drag screenshot. Likely a crop or overlay, not verified.

## O-3 Plan: a linked bin after a resize, note and Undo

Screenshot: `T136-frames/o-3-unlinked.png`

- **Frame:** after the resize, the bin is loose, with the toast `Unlinked from WAGO 221 v1. This bin is now loose; the library type did not change.` and an Undo button.
- **App:** the toast text and Undo match. The bin shows the loose chip and loses its link mark. Panel reads `2 × 4` (frame `2 × 4` also).
- **Mismatch:** G1 only.

## O-4 Plan: a linked bin with a newer version

Screenshot: `T136-frames/o-4-linked.png`

- **Frame:** header `1 bin has a newer version`; dark tag `v2 · v3 available` on the bin; panel chip `linked · v2 · v3 available` (orange); versions list with `in 330 #1` and `this bin`; buttons `Update to v3`, `Edit v2`, Rotate, Duplicate, Remove. Under the size steppers: `A new size makes this bin loose.`
- **App:** all of that matches, including header, tag, chip, version rows and buttons. Under the steppers it shows `No room across: Screws M3–M5 is next to it.` and not `A new size makes this bin loose.`
- **Mismatch 2:** the size note text differs in this state. The frame shows the "a new size makes it loose" line, and the app shows a "no room" line. Likely `src/ui/planner.ts:249` (the `No room ${what}` text) and the linked-size copy for the Plan's panel. Not verified which state the frame intends.
- **Mismatch:** G1 (legend).

## O-5 Workshop: a loose bin

Screenshot: `T136-frames/o-5-workshop.png`

- **Frame:** chips `2 × 3 · H63`, `loose`, `place`. Size block labelled `Across` / `Front to back`, with steppers and `✓ 104 × 156 mm · fits print bed 256 × 256`. Footer `Loose bin in 320 #1` / `Rows A–C, columns 1–2 · changes apply at once`. Footer buttons: `Export this bin · ≈ 1 s` and primary `Save as type…`. Left rail: `LIBRARY · 2 SAVED TYPES`.
- **App:** chips and footer title match. Size block uses `Footprint X (cells)` / `Footprint Y (cells)` steppers, plus a `Case` select and an `Edit bed` link. The footer subtitle reads `Changes apply at once. Save as type to reuse it.` The footer buttons are `Advanced` and `Export this bin`. `Save as type…` is not in the footer; it sits at the bottom of the right panel. The left rail has no `LIBRARY · n SAVED TYPES` heading.
- **Mismatches:**
  1. Footer subtitle lacks `Rows A–C, columns 1–2`. Likely `src/ui/workshop.ts:459` (`place-sub`).
  2. Footer has an `Advanced` button that the frame does not show. `src/ui/workshop.ts:204` (`ws-adv`).
  3. `Save as type…` is not the primary footer action. It sits at `src/ui/workshop.ts:267`, inside the side panel. The frame wants it in the footer beside `Export this bin`.
  4. Size labels are `Footprint X (cells)` / `Footprint Y (cells)`, and the frame has `Across` / `Front to back`. `src/ui/workshop.ts:217`.
  5. Extra `Case` select and `Edit bed` link in the size block. `src/ui/workshop.ts:217-218`.
  6. Left rail `LIBRARY · n SAVED TYPES` heading missing. Not located in `workshop.ts`; likely in the rail code that renders `lib-cards`. Not verified.
- The label block matches (`Label on the bin edge`, Hinge / Handle / Left / Right, text field). The app also shows label-style, scoop and base rows that the frame crops, so these are not counted.

## O-6 Workshop: Save as type

Screenshot: `T136-frames/o-6-save-type.png`

- **Frame:** title `Save as type`; summary `Adds this bin to the library at v1, so you can place it again.`; spec line `2 × 3 · H63 · 2 columns, 3 rows · label at the hinge`; Name field with the label above it; `Also link 2 identical loose bins` box with one unticked checkbox per bin (`WAGO 221 330 #1, D–F, 1–2`, `…3–4`) and the note `They look the same after this. Later versions can reach them too.`; buttons Cancel and `Save type` (with icon).
- **App:** title and the `Also link 2 identical loose bins` checkbox match. The rest differs:
  1. Summary reads `2 × 3 cells, 63.5 mm tall. It becomes v1; this bin links to it.` `src/ui/workshop.ts:838`.
  2. Spec line is missing.
  3. Bins appear as plain bullets (`330 #1, D–F, 1–2`) with no per-bin checkbox and no name. The note `They look the same after this…` is missing. Dialog markup `src/ui/workshop.ts` ~136-156 and the link list near `:800` (`sv-link-text`). Line-exact location not verified.
  4. Name label sits inline to the left of the field in the app. The frame puts it above.

## O-7 Workshop: save changes to a linked bin, three choices

Screenshot: `T136-frames/o-7-linked-choices.png`

- **Frame:** title `Save changes to Ferrules`; summary `Changed since v2: footprint 2 × 3 → 3 × 3 cells`. Choices: `New version, v3` / "This bin moves to v3. You choose for the other 2 linked bins next. v2 stays in the history."; `Update v2 for all 3 bins` / "Same number. The old v2 is not kept." with an orange warning `1 bin has no room for 3 × 3 and becomes loose: 320 #1, A–C, 3–4.`; `Only this bin` / "Becomes a loose bin. Ferrules and the other 2 bins stay as they are." Version note labelled `Version note (optional)`.
- **App:** three choices and the `Save v3` button exist, but the text is different throughout:
  1. Title `Save Ferrules` (not `Save changes to Ferrules`). `src/ui/workshop.ts:766`.
  2. Summary is `Changes from v2:` with a bullet list, not one line. `src/ui/workshop.ts:736`.
  3. Choice 1: `A new version, v3 of Ferrules` / "Numbered automatically. v2 stays in the history." Frame wording differs. `src/ui/workshop.ts:763` (`sv-ver-sub`). No "You choose for the other bins next" line.
  4. Choice 2: `Every bin on v2 changes. The old v2 is gone; bins on other versions stay.` Frame says "Same number. The old v2 is not kept." No warning box appeared, though this seed has a blocked bin. `src/ui/workshop.ts:750`. The warning string exists at `:721`. Not verified why it did not show.
  5. Choice 3: `It becomes loose with the changes. The type and its other bins stay.` Frame: `Becomes a loose bin. Ferrules and the other 2 bins stay as they are.` `src/ui/workshop.ts:754`.
  6. Version note placeholder is `optional`, no label above. Frame: label `Version note (optional)`. `src/ui/workshop.ts:153`.
- **Workshop behind the dialog:**
  7. Header chips: frame `3 × 3 · H63`, `linked · v2`, `not saved`. App: `3 × 3 · H63`, `v3`, `not saved`. The `linked · v2` chip is missing. `src/ui/workshop.ts:526-531`.
  8. Footer bar: frame `Linked bin in 330 #1` / `Rows D–F, columns 3–5 · not saved yet`, with `Export this bin` and `Save…`. App: `Not saved to the library yet` / `Placed 3× · Fits a free 3 × 3 spot in: 330 #1`, with a disabled `Place in 330 #1` button. This reads as the text for an unplaced or loose bin, not a linked one. `src/ui/workshop.ts:469-473`. Likely a real bug, not verified.

## O-8 Guided step 2: resizing into the 120's half column

Screenshot: `T136-frames/o-8-step2-resize.png`. The 120 case was selected and its half-column bin opened.

- **Frame:** title `Fill the T-BOXX 120`. Footer button `Next: bins`. Selected panel `Spare parts` `loose`, with Across and Front-to-back steppers. Label edge with the note `Changes this bin only.` Fits-this-spot chips `1.5 × 1`, `1.5 × 2`, and `From library: Spare parts`, with the note `A size keeps this bin's settings.` New bin grid, with unavailable sizes greyed.
- **App:** title and label-edge cards match. Otherwise:
  1. Footer button reads `Next: tune bins`. Frame: `Next: bins`. `src/ui/guided.ts:10`.
  2. Label-edge note reads `Any edge works on any bin. Applies to this bin.` Frame: `Changes this bin only.` `src/ui/guided-edit.ts:58`.
  3. Fits-this-spot chips are `1 × 1`, `1 × 2`, `2 × 1`. No `From library: Spare parts` chip, and no `A size keeps this bin's settings.` note. `src/ui/guided-edit.ts:54-60`.
  4. No Across / Front-to-back steppers in the selected panel. Frame has them.
  5. New-bin grid shows three chips with X / Y and `New bin`. Frame shows the full size grid with greyed options. Location not verified.

## O-9 Guided step 3: a loose bin

Screenshot: `T136-frames/o-9-step3.png`

- **Frame:** `Step 3 of 4 · bin 6 of 19`. Name `WAGO 221`, chips `loose`, `2 × 3 · H63`, and `Save as type…` beside the name. Dividers as `Across` / `Front to back`, each with an `Equal` / `Custom` toggle, steppers `− 2 +` and mm readouts (`32.2 · 64.3 mm`, `each 48.9 mm`). Label section titled `Label on the bin edge`, with Hinge / Handle / Left / Right and a text field. Footer `Next bin`. Note: `Changes apply to this bin at once.`
- **App:** `Step 3 of 4 · bin 1 of 3`. Name, chips, `Save as type…`, height chips and footer `Next bin` match. Otherwise:
  1. Dividers are plain number inputs (`1`, `1`). No `Equal` / `Custom` toggle, no steppers, no mm readout. Location not verified (guided bins panel, `src/ui/guided-bins.ts`).
  2. The label block is titled `Label shelf` with a toggle. Frame: `Label on the bin edge`. `src/ui/guided-bins.ts:142` region.
  3. Note reads `Loose bin. Changes apply to this bin at once.` Frame: `Changes apply to this bin at once.` Minor.

## O-10 Details: stops, handles, empty library

Screenshots: `T136-frames/o-10a-handles.png` (not compared visually), `T136-frames/o-10b-stops.png`, `T136-frames/o-10c-empty-library.png`.

- **Stops at a neighbour (viewed):** the app draws the orange outline on Ferrules and the tag `… · stops at Ferrules`. The frame's tag also has `2 × 2 · 104 × 104 mm`. Mismatch G2.
- **Empty library (viewed):** frame shows `LIBRARY` with a dashed empty box, a save icon, a centred bold `No saved types yet.` and the explanation, then `+ New bin in Workshop` in a full-width button. The app shows `LIBRARY · 0` as the header, the message as a narrow bold column with no dashed box and no icon. The button matches. `src/ui/lib-cards.ts:46` (`lib-empty`) and its CSS.
- **Handles (not compared visually):** the app draws grips at the edge midpoints and corners. Code: `src/ui/planner.ts:433-441`.

## O-11 Phone (390 px): handles on a small bin

Screenshot: `T136-frames/o-11-phone.png`

- **Frame:** the plan comes first, at the top of the phone screen. The selected bin has 44 × 44 px blue squares at corners and grab areas on the edges, drawn in blue but not as the full target. A note under the plan reads `Blue squares: 44 × 44 px to grab, not drawn in the app. The middle still moves the bin.` The selected panel follows: `1 × 1 · loose`, `H63 · row D, column 4`, Across and Front-to-back steppers, a full-width `Edit in Workshop`, then Rotate, Duplicate, Remove.
- **App:**
  1. The note `Blue squares: 44 × 44 px…` is missing. It appears nowhere in `src/` (grep, no hits).
  2. Grab areas are the drawn grips only, about 8 px thick and 22 px long. `src/ui/planner.ts:436-437` (`const L = 22 / ppm, T = 8 / ppm`). There is no 44 px invisible hit area, so the touch target is about 8 px. This is the main phone issue.
  3. Layout: the page header, case list, lid spots and `New bin` grid stack above the plan, so the plan sits well below the fold. The frame has the plan at the top. Likely a CSS/layout issue. Not located (`src/style.css`).
  4. Selected panel matches the frame in content and button order.

## Not verified

- O-12 (no image in the backlog). Not captured.
- Guided step 2 drag tooltip (`1.5 × 3 · 78 × 156 mm`). Not dragged.
- O-10a handles: captured but not compared visually.
- Mismatch 2 under O-4 (size note). The frame's intended state is ambiguous, so this one is unconfirmed.
- Phone grip size (O-11, item 2): read from the code constants, not measured in the browser.

## Files

- `T136-frames.md` (this report)
- `T136-frames/capture.mjs` (reproduction script; run from the worktree root against the preview on port 4181)
- `T136-frames/facts.json` (per-frame text dumps)
- `T136-frames/*.png` (screenshots)
