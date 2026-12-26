# Half a degree

https://half-a-degree.vercel.app

Warm a damaged nerve by half a degree and its signal dies. Cool it, and the signal returns. A live, in-browser simulation of heat sensitivity in multiple sclerosis (Uhthoff's phenomenon).

![Half a degree at 37.5 °C: the healthy fibre is labelled "Signal gets through" with a yellow curve rising across all blue segments, while the fibre with two dashed purple segments is labelled "Signal lost" with its yellow curve dropping across the damaged segments and flattening out.](docs/gallery/1-signal-lost.png)

Built for NeuroQuest 2026. Plain HTML, CSS and JavaScript. No build step, no login, no data collected. Progress and language are kept only on the visitor's device. After the first visit the site also opens without a connection.

| Section | What you can do |
|---|---|
| Home (`index.html`) | Warm a healthy and a damaged fibre and watch the signal |
| Learn (`learn.html`) | Six short lessons with something to try in each |
| Experiments (`experiments.html`) | Find the gate that fails, send a burst, send a picture, change the insulation |
| Nerve lab (`lab.html`) | Damage any segments, find the limit, keep a notebook |
| Challenges (`challenges.html`) | Nine puzzles decided by the live model |
| Evidence (`evidence.html`) | How sure we are, a data explorer, method and sources |
| Classroom (`classroom.html`) | A 30-minute lesson plan and printable worksheets |

    npm start        # serve locally
    npm test         # 214 cases against the C reference, then the numbers stated on the pages and the puzzles

| Path | What it is |
|---|---|
| `js/engine.js` | Double-cable axon model (McIntyre, Richardson & Grill 2002), runs in a Web Worker |
| `js/core.js`, `style.css`, `shell.css` | Shared by every page: language, simulation queue, fibre drawing, sound, menu |
| `js/home.js`, `js/experiments.js`, `js/lab.js`, `js/challenges.js`, `js/learn.js`, `js/evidence.js`, `js/classroom.js` | One script per section |
| `sw.js` | Keeps a copy for use without a connection; the network always wins |
| `reference/mrg.c` | C version used to check the JavaScript and to compute the chart data |
| `reference/gate-variants.c` | Gate experiment across all 30 versions, and the resting-voltage test |
| `data/curves.csv` | Failure temperature against insulation left: 1,110 fibres |
| `data/burst.csv` | Ten signals at five rates and 41 temperatures, page fibre |
| `data/burst-variants.csv` | The same test in 30 versions. In assumption set 4 (extra sodium) one stimulus can set off several signals, so it is not counted |
| `data/burst-reset.csv` | Page fibre with the shutting (h) or slow potassium (k) gate reset before each signal. `arrived` above 10 means the fibre added signals; `mask` has one bit for each of the ten signals the test sends |
| `data/burst-recovery.csv` | Shutting gate reset in 24 versions |
| `data/burst-reset-healthy.csv` | The same resets in the healthy fibre. With the potassium gate reset it fires by itself at 100 a second or more, so the page does not count arrivals there. At 50 a second it also does so below 36.3 C |
| `reference/gate-only.c`, `data/gate-only.csv` | The reverse test: warm one kind of gate and hold the other two |
| `data/gate-variants.csv` | Gate experiment in 30 versions, and the resting-voltage test |
| `data/gate-q10.csv` | Gate experiment in the 10 um, two-segment fibre over a 3 x 3 grid of sodium temperature factors (one of the nine is the main model), 37 to 44 C |
| `data/burst-healthy.csv` | The healthy fibre passes all ten at every rate, 36 to 40 C in half-degree steps |
| `js/hi.js` | Hindi text |
| `js/picture.js` | 784 fibres for the picture section. Insulation is lognormal (spread 0.1) around 3%, 2.3% or 2%, our own choice; failure temperatures come from `data/curves.js` |
| `reference/spacing.c`, `data/spacing.csv` | Two damaged segments side by side or apart, ten versions. 99 means it still conducts at 46 C |
| `reference/cooling.c`, `data/cooling.csv` | Fibres that already fail at 37 C (insulation set so they fail at 36.7 C), cooled to 33 C with one kind of gate kept at its 37 C speed, in 30 versions |
| `reference/limits.js`, `data/limits.csv` | Failure temperatures with one gate held, two damaged segments with 0 to 3 healthy ones between, sodium charge, and the insulation that fails at 36 and 40 C |
| `worksheet.html` | Printable classroom worksheet with answers |
| `worksheet-hi.html` | Hindi printable classroom worksheet with answers |
| `report.pdf` | Four-page research report, built from the data by `reference/build-report.py` |
| `test/` | Model, claim, puzzle and browser tests |

Browser tests (need Playwright and Chrome): `python3 test/NAME.py http://localhost:3000/` for `ui`, `lab`, `learn`, `evidence` and `offline`.

Rebuild the burst data: `./mrg burst` and `./mrg burstcheck`, and `reference/burst-recovery.c` with `page h 100` (gate, rate), `healthy` or no argument (about 40 minutes in all), then `python3 reference/build-burst.py`. For the damaged fibre the time step is 0.0005 ms (0.001 ms at 10 a second; 0.002 ms for the healthy fibre) because counts near the edge change with coarser steps.

Rebuild the chart data:

    gcc -O3 -march=native reference/mrg.c -o mrg -lm
    (echo diameter_um,damaged_segments,variant,insulation_pct,failure_temp_c; ./mrg curve 0; ./mrg curve 1) > data/curves.csv
    python3 reference/build-curves.py

In the CSV, 99 means the fibre still conducts at 46 C and -1 means it already fails at 25 C.

**Limits.** A peripheral motor nerve model standing in for central nervous system fibres. No inflammation or channel changes. It explains one mechanism and is not medical advice.

**AI disclosure.** AI tools (Claude) helped with the idea, code, analysis, tests, text and Hindi translation. `test/ink.js` was written by Adaption (model glm-5.2) and reviewed by a Gemini model through Antigravity (agy); this README edit was drafted with Antigravity, which also checked the video script and screenshots. ASI:One reviewed numbers, accessibility and the Devpost draft, and proofread the Hindi.

Font: Atkinson Hyperlegible Next (SIL Open Font License, `fonts/OFL.txt`).
