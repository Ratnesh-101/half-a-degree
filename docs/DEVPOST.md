# Devpost draft (edit into your own words before submitting)

**Title:** Half a degree
**Tagline:** Half a degree of warming can silence a damaged nerve. Find out which part fails, live in your browser.

Why can half a degree of warming silence a damaged nerve? Drag a slider and watch it happen in a fibre at the edge of failing. Then run the experiment that shows which part is to blame.

**The answer, in this model:** one gate. Warm sodium channels shut too soon. Slowing that gate alone brought the signal back in all 30 versions I tested. The model also makes a prediction a laboratory could check: two damaged segments with a healthy one between them should survive 4.5 to 6.7 °C more warming than two side by side.

## Scientific background and motivation
Multiple sclerosis (MS) strips the insulation, called myelin, from nerve fibres. Around 6 in 10 people with MS say heat makes their symptoms worse for a while (MS Trust). It can feel like a relapse, but it eases on cooling. In 1973 Rasminsky showed that warming a damaged rat nerve fibre by 0.5 °C could reversibly block its signal. I wanted to find out which part fails, and to let anyone repeat the test.

## What it does
1. **Warm it.** Two fibres carry a signal, one healthy and one damaged fibre chosen at the edge. Move the temperature from 37.0 to 37.5 °C and the damaged one goes silent.
2. **Find the part that fails.** Hold one type of channel gate at its 37 °C speed and see which one rescues the signal.
3. **From one fibre to a picture.** A letter is sent through 784 fibres with slightly different damage. Warm them and it breaks up. In 1890 Uhthoff described people with MS seeing less clearly after exercise. This is an illustration: I chose how the damage is spread.
4. **Send a burst.** Send ten signals in a row and watch a warm, damaged fibre drop some.
5. **Nerve lab.** Damage any segments, find how much heat the fibre can take, and keep a notebook of results.
6. **How sure are we?** What matches published work, what does not, and what the model leaves out.

## Methodology
The page runs the double-cable nerve model of McIntyre, Richardson and Grill (2002) in JavaScript, with channel speeds that change with temperature. I checked it against a C version of the same model in 214 cases, which checks the code, not the biology. The attached four-page research report gives the full method, figures and references.

## Findings (all within this model)
- **One gate explains the lost signal.** Warm sodium channels shut too soon. Holding only that gate at its 37 °C speed rescued a borderline fibre at every temperature from 38 to 44 °C. Holding the others never did.
- **Bursts fail before single signals.** In one damaged fibre at 100 signals a second, 10 of 10 arrived at 37 °C, 6 at 38 °C and 1 at 38.5 °C, where single signals still pass. A healthy fibre passed all ten.
- **Spacing matters.** Two damaged segments with a healthy one between them lasted 4.5 to 6.7 °C longer than two side by side, in ten versions. In each, the insulation was set so the side-by-side fibre fails at 37.5 °C.

### More results
- I ran the gate experiment in 30 versions of the model: two fibre sizes, one to three damaged segments, and five sets of assumptions. In one fibre I also tried eight other temperature settings. The answer was the same each time. The exact insulation figures changed a lot.
- Resetting the shutting gate before each signal brings most of a fast burst back, but barely helps at 50 a second.
- Resetting the slow potassium gate restores the burst at 50 a second. At 100 or more (and at 50 below 36.3 °C), even a healthy fibre then fires by itself, so arrivals cannot be counted.

## What is new here
Earlier models already showed that heat can block a damaged fibre (Koles and Rasminsky 1972) and that the failure temperature depends steeply on the damage (Schauf and Davis 1974). A clinical model of heat and eye movements in MS also exists (PubMed 18287569), as do teaching simulators for myelin or temperature. In a short search I found no interactive tool about heat and MS. What this adds:
- Visitors run the experiment that isolates the cause, instead of reading about it.
- The answer is tested across 30 versions of the model, and the page says what is certain and what is not.
- The spacing result is a prediction that a laboratory could test.

## Who it could help
- People newly told they have MS, and their families: a clear picture of why heat can bring symptoms back for a while, with a link to MS Trust guidance.
- Students and teachers: a 30-minute worksheet and a nerve lab, in English and Hindi, with no login and nothing to install.

It has not been tried with users yet, so this is what it is designed for, not a measured result.

## Limits
The model was built for motor nerves in the body, not the brain and spinal cord. Only a narrow range of damage flips near body temperature, so this does not explain how common or how strong heat sensitivity is. Other mechanisms have been proposed. This is an educational tool, not medical advice.

## Challenges
- My first model was wrong: signals travelled about twice as fast as they should and never failed. I replaced it with the full double-cable model.
- I had also kept the fibre at full thickness after removing its insulation. Fixing that changed the numbers but not the cause.
- I twice explained bursts without testing the explanation properly. AI reviewers caught it both times. The second time, signals I had counted as rescued turned out to be the fibre firing by itself.

## Accessibility and reach
English and Hindi, optional sound, and a printable 30-minute classroom worksheet in both languages. Atkinson Hyperlegible type, large buttons beside the slider, keyboard control, a pause button, and no autoplay for people who ask for reduced motion. MS can affect sight and movement, so this mattered.

## Project materials
- Live website [link]
- Research report (`report.pdf`)
- Demo video [link]
- Code, data and tests [repository link]
- Classroom worksheets in English and Hindi

## Built with
JavaScript, Web Workers, Canvas, SVG, C, Python

## AI disclosure
I used AI tools, including Claude, for the idea, code, tests, review, text and Hindi translation. [Add any other tools you use.] The reviewers who scored the project during development were AI agents, not people.

## References
- Rasminsky M. The effects of temperature on conduction in demyelinated single nerve fibers. Arch Neurol. 1973;28:287-292.
- Koles ZJ, Rasminsky M. A computer simulation of conduction in demyelinated nerve fibres. J Physiol. 1972;227:351-364.
- Schauf CL, Davis FA. Impulse conduction in multiple sclerosis. J Neurol Neurosurg Psychiatry. 1974;37:152-161.
- Austerschmidt LJ, et al. The effects of temperature on the biophysical properties of optic nerve F-fibres. Sci Rep. 2020;10:12755.
- McIntyre CC, Richardson AG, Grill WM. Modeling the excitability of mammalian nerve fibers. J Neurophysiol. 2002;87:995-1006.
- Krustev S, Daskalova M, Stephanova D. Temperature effects on simulated human internodal action potentials. Scripta Sci Med. 2013;45(4):36-40.
- Opara JA, et al. Uhthoff's phenomenon 125 years later: what do we know today? J Med Life. 2016;9(1):101-105.
- MS Trust, Heat sensitivity and MS: https://mstrust.org.uk/node/870
- Font: Atkinson Hyperlegible Next, SIL Open Font License

**Links:** [live site] [repository] [video]
