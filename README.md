# Photochemistry — An Interactive Simulator

An interactive, illustrative visual simulator for photochemistry. Static site, no build step, no external dependencies: open `index.html` or serve the folder.

**Live site:** [neilbeckwith.github.io/photochemistry](https://neilbeckwith.github.io/photochemistry/)

## Files

- `index.html` — page structure: five panels, Sources section, popup modal
- `app.js` — all interactivity: popup system plus the five simulations
- `styles.css` — responsive styling, phone to desktop
- `quiz.html` — companion 10-question quiz drawn from the simulator numbers
- `README.md` — this file

## Panels

1. **Principles** — photon energy E = hν = hc/λ with a live wavelength slider (200–800 nm) showing energy in eV and kJ/mol, plus a C–C bond comparison; Beer–Lambert law A = εcl with an interactive cuvette (absorptivity presets, concentration and path-length sliders, transmitted beam).
2. **Excitation** — an interactive Jablonski diagram (S0, S1, S2, T1 with vibrational levels). Clicking a transition highlights it and opens its popup: absorption, vibrational relaxation, internal conversion, fluorescence, intersystem crossing, phosphorescence. Includes timescales and a Kasha's rule note.
3. **Quantum chemistry** — HOMO–LUMO excitation: set the energy gap, pick a photon wavelength, fire it. Absorption only when the photon energy matches or exceeds the gap; singlet/triplet toggle; relax (emit) returns the electron.
4. **Quantum yield** — an interactive photon counter. Fire 10 or 100 photons; each absorbed photon takes one fate (fluorescence, reaction, heat) set by sliders or by preset (fluorescein, azobenzene, ferrioxalate actinometer). Live Φ = molecules reacted / photons absorbed, with fate bars.
5. **Photolysis** — a bond-breaking simulator for O2 (494 kJ/mol, threshold 242 nm), O3 to O2 + O(1D) (386 kJ/mol, threshold 310 nm), and CFC-11 CCl3F (C–Cl about 330 kJ/mol, threshold 363 nm). Dissociation only when the photon energy exceeds the bond energy; the excess becomes fragment kinetic energy.

## Sources

Turro, Ramamurthy & Scaiano (2010); Wayne (2000); Atkins & de Paula (2018); Kasha (1950); Hatchard & Parker (1956); Bandara & Burdette (2012); Magde et al. (1999); Molina & Rowland (1974); Chapman (1930). Full citations on the page.

## Verification

Verified with headless Chromium (playwright-core) at phone (390×844) and desktop (1280×800) viewports: every popup opens with the correct content and closes cleanly; photon energy 3.10 eV at 400 nm and 4.88 eV at 254 nm; Beer–Lambert transmittance matches 10^-A; quantum yield equals reacted/absorbed; photolysis fires only above threshold energy; zero console errors, zero failed requests, no horizontal overflow at 390 px.
