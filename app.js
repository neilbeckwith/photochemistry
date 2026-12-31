"use strict";

/* Constants */
const HC_EV_NM = 1239.84; /* hc in eV nm */
const EV_TO_KJMOL = 96.4853; /* 1 eV per particle = 96.485 kJ/mol */
const C_MS = 2.99792458e8; /* speed of light, m/s */
const CC_BOND_KJMOL = 347; /* C-C single bond */

const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const evFromNm = (nm) => HC_EV_NM / nm;
const kjFromEv = (ev) => ev * EV_TO_KJMOL;
const sci = (x, digits) => {
  const e = Math.floor(Math.log10(x));
  const m = x / Math.pow(10, e);
  return m.toFixed(digits) + " &times; 10<sup>" + e + "</sup>";
};

/* ------------------------------------------------------------------ */
/* Popup system                                                        */
/* ------------------------------------------------------------------ */

const POPUPS = {
  photons: {
    title: "What is a photon?",
    body: "<p>A photon is the smallest packet of light. It carries energy <em>E = h&nu;</em>, where h is Planck's constant (6.626 &times; 10<sup>&minus;34</sup> J s) and &nu; is the frequency. A photon has no rest mass and always travels at the speed of light.</p><p>Photochemistry starts here: a molecule can only use light one photon at a time, and only if the photon's energy fits. A 400 nm violet photon carries 3.10 eV; a mole of them carries 299 kJ.</p><p><strong>Example:</strong> photosynthesis runs on red photons of about 1.8 eV each. Eight or so of them are spent to fix one CO<sub>2</sub> molecule.</p>",
  },
  spectrum: {
    title: "The electromagnetic spectrum",
    body: "<p>Light spans from gamma rays (picometre wavelengths) to radio waves (metres). Visible light, about 380 to 700 nm, is a narrow slice in the middle.</p><p>What a photon can do depends on its energy: infrared photons mostly warm things up, visible photons drive vision and photosynthesis, and ultraviolet photons carry enough energy to break chemical bonds. That is why UV causes sunburn and why ordinary glass, transparent to visible light, blocks most UV.</p><p><strong>Example:</strong> the ozone layer absorbs UV below about 310 nm, which is why the Sun's most damaging ultraviolet never reaches the ground.</p>",
  },
  "beer-lambert": {
    title: "The Beer-Lambert law",
    body: "<p>Absorbance is <em>A = &epsilon;cl</em>: the molar absorptivity &epsilon; (how strongly one mole of absorber grabs light), times concentration c, times path length l. The transmitted fraction is <em>T = 10<sup>&minus;A</sup></em>, so absorbance 1 means 10% gets through and absorbance 2 means 1%.</p><p>Try it above: doubling the concentration or the path length doubles the absorbance, but the transmitted light falls tenfold for each unit of absorbance.</p><p><strong>Example:</strong> a DNA solution is quantified this way: at 260 nm, an absorbance of 1 through a 1 cm cuvette means about 50 &micro;g/mL of double-stranded DNA.</p>",
  },
  "jx-abs": {
    title: "Absorption",
    body: "<p>Absorption takes about 10<sup>&minus;15</sup> s, so fast that the nuclei do not move while it happens (the Franck-Condon principle). The photon's energy lifts an electron from S&#8320; to a higher singlet state, usually S&#8321; or S&#8322;, often into a higher vibrational level of that state.</p><p>The photon must match the energy gap: too little energy and nothing happens, the photon passes straight through.</p><p><strong>Example:</strong> retinal in your eye absorbs a photon and isomerises in about 200 fs, the first step of vision.</p>",
  },
  "jx-vr": {
    title: "Vibrational relaxation",
    body: "<p>After absorption the molecule usually lands in a higher vibrational level of S&#8321;. Within about 10<sup>&minus;12</sup> s it sheds the excess vibrational energy to surrounding solvent molecules as heat and settles to the lowest vibrational level of S&#8321;.</p><p>This is why fluorescence always comes from the lowest vibrational level of S&#8321;, whatever wavelength was absorbed: it is part of the reason Kasha's rule holds.</p><p><strong>Example:</strong> in water, vibrational relaxation is so fast that a molecule in S&#8321; is thermally relaxed long before it has a chance to fluoresce.</p>",
  },
  "jx-ic": {
    title: "Internal conversion",
    body: "<p>Internal conversion is a radiationless jump between states of the same multiplicity, for example S&#8321; to S&#8320;, with the electronic energy turning into vibrational energy and then heat. It takes roughly 10<sup>&minus;12</sup> to 10<sup>&minus;10</sup> s when the states are close in energy.</p><p>It is the main reason many molecules do not fluoresce: internal conversion beats fluorescence to the punch.</p><p><strong>Example:</strong> melanin in skin disposes of absorbed UV almost entirely by internal conversion, which is what makes it a good sunscreen pigment.</p>",
  },
  "jx-fl": {
    title: "Fluorescence",
    body: "<p>Fluorescence is light emitted when the molecule drops from S&#8321; back to S&#8320;. It takes about 10<sup>&minus;9</sup> s, so it is fast, and the emitted photon is always less energetic than the one absorbed (the Stokes shift), because some energy was lost to vibrational relaxation first.</p><p><strong>Example:</strong> fluorescein absorbs blue light near 490 nm and fluoresces green near 520 nm with a quantum yield of about 0.93, which is why it is a standard bright label in microscopy.</p>",
  },
  "jx-isc": {
    title: "Intersystem crossing",
    body: "<p>Intersystem crossing is a radiationless jump between states of different multiplicity, S&#8321; to T&#8321;, which requires the electron's spin to flip. It is formally forbidden, so it is slower than internal conversion, roughly 10<sup>&minus;8</sup> to 10<sup>&minus;6</sup> s, but it happens readily when spin-orbit coupling is strong.</p><p>Heavy atoms boost it: iodine or bromine on a molecule, or a heavy solvent, raises the crossing rate markedly.</p><p><strong>Example:</strong> Rose Bengal, an iodinated dye, crosses to the triplet almost every time it absorbs, which is why it is used to generate singlet oxygen in photodynamic therapy.</p>",
  },
  "jx-ph": {
    title: "Phosphorescence",
    body: "<p>Phosphorescence is light emitted when the molecule drops from T&#8321; to S&#8320;. Because it requires another spin flip, it is spin-forbidden and slow: 10<sup>&minus;3</sup> s to seconds, sometimes minutes.</p><p>That slowness is what you see as an afterglow. It is also easily quenched: oxygen, a triplet in its ground state, steals triplet energy efficiently, so phosphorescence is usually seen only in rigid or oxygen-free samples.</p><p><strong>Example:</strong> glow-in-the-dark watch dials and toys use phosphorescent pigments that keep emitting for minutes after the lights go out.</p>",
  },
  "jx-times": {
    title: "Timescales at a glance",
    body: "<p>Absorption: about 10<sup>&minus;15</sup> s. Vibrational relaxation and internal conversion: about 10<sup>&minus;12</sup> to 10<sup>&minus;10</sup> s. Fluorescence: about 10<sup>&minus;9</sup> s. Intersystem crossing: about 10<sup>&minus;8</sup> to 10<sup>&minus;6</sup> s. Phosphorescence: 10<sup>&minus;3</sup> s to seconds.</p><p>The order matters: the fastest processes win. Fluorescence only happens because vibrational relaxation (10<sup>&minus;12</sup> s) finishes first, and phosphorescence only happens because the triplet lives long enough to emit before something quenches it.</p>",
  },
  kasha: {
    title: "Kasha's rule",
    body: "<p>Kasha's rule (Kasha, 1950) says that emission comes from the lowest excited state of a given multiplicity: fluorescence from S&#8321;, phosphorescence from T&#8321;, whatever state was first reached by absorption.</p><p>The reason is speed: higher states relax to the lowest one by vibrational relaxation and internal conversion in about 10<sup>&minus;12</sup> s, far faster than emission (10<sup>&minus;9</sup> s), so emission never gets a chance from above.</p><p><strong>Exception:</strong> azulene famously fluoresces from S&#8322;, because its S&#8322; to S&#8321; gap is unusually large and internal conversion is slow. Exceptions prove the rule: they happen only where the fast relaxation is blocked.</p>",
  },
  orbitals: {
    title: "Molecular orbitals",
    body: "<p>In a molecule, electrons live in molecular orbitals spread over the whole molecule. The HOMO is the highest orbital that holds electrons; the LUMO is the lowest empty one. Absorbing a photon promotes an electron from the HOMO to the LUMO.</p><p>The gap sets the colour: a small gap absorbs red light, a large gap absorbs ultraviolet. Conjugated dyes have small gaps, which is why they are coloured; saturated molecules have large gaps and are colourless.</p><p><strong>Example:</strong> &beta;-carotene's long chain of alternating double bonds narrows its gap to about 2.6 eV, so it absorbs blue-green light and looks orange.</p>",
  },
  "singlet-triplet": {
    title: "Singlet vs triplet",
    body: "<p>Electrons have spin, up or down. In the ground state the two HOMO electrons are paired, opposite spins, total spin zero: a singlet (S&#8320;). Promoting one electron while keeping the spins opposite gives an excited singlet (S&#8321;). If the promoted electron flips its spin, the two spins are parallel, total spin one: a triplet (T&#8321;).</p><p>The triplet sits lower in energy than the corresponding singlet (Hund's rule), because parallel spins keep the electrons further apart and reduce repulsion.</p><p><strong>Example:</strong> oxygen in the air is a triplet in its ground state, which is why it quenches other triplets so efficiently and why singlet oxygen is so reactive.</p>",
  },
  "selection-rules": {
    title: "Why only matching photons are absorbed",
    body: "<p>Two rules decide whether a photon is absorbed. First, the energy rule: the photon's energy must equal the gap between the states. A photon with too little energy cannot be absorbed at all, however bright the light is; brightness only changes how many photons arrive, not what each one carries.</p><p>Second, the spin rule: the spin must not change, so singlet-to-singlet absorption is strong and singlet-to-triplet absorption is very weak (about a million times weaker).</p><p><strong>Example:</strong> glass is transparent to visible light because its gap is in the ultraviolet; visible photons cannot be absorbed, so they pass through. The same glass blocks UV.</p>",
  },
  "qy-def": {
    title: "What quantum yield means",
    body: "<p>The quantum yield is <em>&Phi; = molecules reacted / photons absorbed</em>. It counts only absorbed photons: photons that pass through or scatter do not count. A yield of 0.3 means three molecules react for every ten photons absorbed.</p><p>For a simple one-photon, one-molecule step, &Phi; cannot exceed 1. Values below 1 mean competing fates, fluorescence and heat, are stealing excited molecules before they react.</p><p><strong>Example:</strong> the ferrioxalate actinometer has &Phi; = 1.21 at 366 nm, which is why it is used to count photons: measure the Fe(II) formed and you know how many photons were absorbed.</p>",
  },
  "qy-chain": {
    title: "How Φ can exceed 1",
    body: "<p>In a chain reaction, one photon starts a cycle that repeats many times before it stops. Each turn of the cycle reacts more molecules without needing another photon, so the yield can be far above 1.</p><p><strong>Example:</strong> hydrogen and chlorine: one photon splits Cl&#8322;, and the chlorine atoms then drive a chain (Cl + H&#8322; &rarr; HCl + H; H + Cl&#8322; &rarr; HCl + Cl) that can run up to about a million times, giving &Phi; up to 10<sup>6</sup>. This is also why a hydrogen-chlorine mixture can explode in sunlight.</p>",
  },
  actinometer: {
    title: "Actinometers: counting photons with chemistry",
    body: "<p>An actinometer is a chemical system with a known quantum yield, used to measure how many photons a light source delivers. You irradiate it, measure how much product formed, and divide by the quantum yield to get the photons absorbed.</p><p>The standard is potassium ferrioxalate (Hatchard and Parker, 1956): Fe(III) oxalate photoreduces to Fe(II) with &Phi; = 1.21 at 366 nm, and the Fe(II) is measured precisely by complexing it with phenanthroline.</p><p><strong>Example:</strong> most published quantum yields are measured against ferrioxalate, because light intensity is otherwise very hard to measure absolutely.</p>",
  },
  photodissociation: {
    title: "Photodissociation",
    body: "<p>Photodissociation is a molecule breaking apart after absorbing a photon. If the photon lifts the molecule to a repulsive excited state, the fragments fly apart at once (direct dissociation). If it reaches a bound excited state that crosses a repulsive one, it can still break apart (predissociation), more slowly.</p><p>The fragments often carry away the excess energy as motion, and they can be electronically excited themselves, as in O&#8323; giving O(¹D).</p><p><strong>Example:</strong> O&#8322; photolysis below 242 nm is the first step of the Chapman cycle that makes the ozone layer.</p>",
  },
  threshold: {
    title: "The threshold wavelength",
    body: "<p>A bond breaks only if one photon carries at least the bond dissociation energy: <em>E &ge; D&#8320;</em>. The threshold wavelength is <em>&lambda;* = hc/D&#8320;</em>. Photons longer than &lambda;* cannot break the bond, however many of them arrive: intensity does not help, because one photon must do the whole job.</p><p>Any energy beyond D&#8320; becomes kinetic energy of the fragments, split between them. Try it above: fire a 200 nm photon at O&#8322; and the fragments leave with the excess.</p><p><strong>Example:</strong> O&#8322; needs 494 kJ/mol, so &lambda;* = 242 nm. Sunlight at the top of the atmosphere has plenty of photons below 242 nm; at the ground, almost none remain.</p>",
  },
  chapman: {
    title: "Ozone in the atmosphere: the Chapman cycle",
    body: "<p>Sydney Chapman (1930) proposed four reactions that make and destroy ozone: O&#8322; + h&nu; (&lt; 242 nm) &rarr; O + O; O + O&#8322; + M &rarr; O&#8323;; O&#8323; + h&nu; (&lt; 310 nm) &rarr; O&#8322; + O; O + O&#8323; &rarr; 2O&#8322;. The first two make ozone, the last two destroy it, and the balance sets the ozone layer.</p><p>Ozone photolysis matters twice over: it destroys ozone, but the O(¹D) it makes reacts with water to give OH radicals, the atmosphere's main cleaning agent.</p><p><strong>Example:</strong> the ozone layer's peak sits near 25 km, where UV is strong enough to split O&#8322; yet air is dense enough for O + O&#8322; to meet.</p>",
  },
  cfc: {
    title: "CFCs and the ozone hole",
    body: "<p>Chlorofluorocarbons are inert in the lower atmosphere, so they drift up to the stratosphere unchanged. There, UV below about 230 nm breaks the C&ndash;Cl bond and releases a chlorine atom. Each chlorine atom then destroys ozone catalytically: Cl + O&#8323; &rarr; ClO + O&#8322;, then ClO + O &rarr; Cl + O&#8322;, so one chlorine atom can destroy thousands of ozone molecules before it is removed.</p><p>Molina and Rowland predicted this in 1974; the Antarctic ozone hole confirmed it in the 1980s.</p><p><strong>Example:</strong> the Montreal Protocol (1987) phased out CFCs, and the ozone hole is now slowly recovering.</p>",
  },
};

const backdrop = $("popup-backdrop");
const popupTitle = $("popup-title");
const popupBody = $("popup-body");

function openPopup(id) {
  const p = POPUPS[id];
  if (!p) return;
  popupTitle.textContent = p.title;
  popupBody.innerHTML = p.body;
  backdrop.hidden = false;
  $("popup-close").focus();
}

function closePopup() {
  backdrop.hidden = true;
}

$("popup-close").addEventListener("click", closePopup);
backdrop.addEventListener("click", (e) => {
  if (e.target === backdrop) closePopup();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !backdrop.hidden) closePopup();
});
document.querySelectorAll("[data-popup]").forEach((el) => {
  el.addEventListener("click", () => openPopup(el.getAttribute("data-popup")));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPopup(el.getAttribute("data-popup"));
    }
  });
});

/* ------------------------------------------------------------------ */
/* 1. Principles: photon energy + Beer-Lambert                         */
/* ------------------------------------------------------------------ */

function regionFor(nm) {
  if (nm < 280) return "UVC";
  if (nm < 315) return "UVB";
  if (nm < 400) return "UVA";
  if (nm < 450) return "violet";
  if (nm < 485) return "blue";
  if (nm < 500) return "cyan";
  if (nm < 565) return "green";
  if (nm < 590) return "yellow";
  if (nm < 625) return "orange";
  if (nm < 700) return "red";
  return "infrared";
}

function updatePhoton() {
  const nm = Number($("wl-slider").value);
  const ev = evFromNm(nm);
  const kj = kjFromEv(ev);
  const freq = C_MS / (nm * 1e-9);
  $("wl-value").textContent = nm + " nm";
  $("region-label").textContent = regionFor(nm);
  $("freq-value").innerHTML = sci(freq, 2) + " Hz";
  $("e-ev").textContent = ev.toFixed(2) + " eV";
  $("e-kjmol").textContent = Math.round(kj) + " kJ/mol";
  $("cc-bond").textContent = kj >= CC_BOND_KJMOL ? "Yes" : "No";
}
$("wl-slider").addEventListener("input", updatePhoton);
updatePhoton();

let eps = 50000;
function updateBL() {
  const cUM = Number($("c-slider").value);
  const l = Number($("l-slider").value);
  const A = eps * (cUM * 1e-6) * l;
  const T = Math.pow(10, -A);
  $("c-value").textContent = cUM;
  $("l-value").textContent = l.toFixed(1);
  $("bl-l-label").textContent = l.toFixed(1);
  $("a-value").textContent = A.toFixed(2);
  $("t-value").textContent = (T * 100).toFixed(1) + "%";
  $("abs-value").textContent = ((1 - T) * 100).toFixed(1) + "%";
  $("beam-out").setAttribute("opacity", Math.max(T, 0.03).toFixed(3));
  $("beam-out-label").textContent = Math.round(100 * T);
  $("liquid").setAttribute("opacity", clamp(0.1 + 0.45 * A, 0.1, 0.9).toFixed(2));
}
document.querySelectorAll("[data-eps]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-eps]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    eps = Number(btn.getAttribute("data-eps"));
    updateBL();
  });
});
$("c-slider").addEventListener("input", updateBL);
$("l-slider").addEventListener("input", updateBL);
updateBL();

/* ------------------------------------------------------------------ */
/* 2. Jablonski diagram                                                */
/* ------------------------------------------------------------------ */

document.querySelectorAll(".jx").forEach((g) => {
  g.addEventListener("click", () => {
    document.querySelectorAll(".jx").forEach((x) => x.classList.remove("lit"));
    g.classList.add("lit");
    window.setTimeout(() => g.classList.remove("lit"), 1200);
  });
});

/* ------------------------------------------------------------------ */
/* 3. HOMO-LUMO                                                        */
/* ------------------------------------------------------------------ */

let hlExcited = false;
let hlTriplet = false;

function updateHL() {
  const gap = Number($("gap-slider").value);
  const wl = Number($("photon-wl").value);
  const ev = evFromNm(wl);
  $("gap-value").textContent = gap.toFixed(2);
  $("gap-nm").textContent = Math.round(HC_EV_NM / gap);
  $("hl-gap-label").textContent = "\u0394E = " + gap.toFixed(2) + " eV";
  $("photon-wl-value").textContent = wl;
  $("photon-e-value").textContent = ev.toFixed(2);
}
$("gap-slider").addEventListener("input", updateHL);
$("photon-wl").addEventListener("input", updateHL);
updateHL();

function setElectronUp() {
  $("e-up").setAttribute("cy", "96");
  $("e-up-t").setAttribute("y", "100");
  $("e-up-t").textContent = hlTriplet ? "\u2191" : "\u2193";
}
function setElectronDown() {
  $("e-up").setAttribute("cy", "216");
  $("e-up-t").setAttribute("y", "220");
  $("e-up-t").textContent = "\u2191";
}

$("fire-photon").addEventListener("click", () => {
  const gap = Number($("gap-slider").value);
  const wl = Number($("photon-wl").value);
  const ev = evFromNm(wl);
  $("hl-photon").setAttribute("opacity", "1");
  window.setTimeout(() => $("hl-photon").setAttribute("opacity", "0"), 900);
  if (hlExcited) {
    $("hl-result").textContent = "Already excited. Relax the molecule first.";
    return;
  }
  /* 0.01 eV tolerance: room-temperature broadening (kT is about 0.026 eV),
     so a photon a hair below the nominal gap can still be absorbed. */
  if (ev >= gap - 0.01) {
    hlExcited = true;
    setElectronUp();
    $("hl-state").textContent = hlTriplet
      ? "Excited triplet T1: the promoted electron flipped its spin. It can only return slowly, by phosphorescence."
      : "Excited singlet S1: one electron promoted to the LUMO. It can fluoresce back down.";
    $("hl-result").textContent =
      "Absorbed. Photon " + ev.toFixed(2) + " eV matched the gap of " + gap.toFixed(2) + " eV.";
  } else {
    $("hl-result").textContent =
      "No absorption. Photon " + ev.toFixed(2) + " eV is below the gap of " + gap.toFixed(2) + " eV, so it passes through.";
  }
});

$("relax-btn").addEventListener("click", () => {
  if (!hlExcited) {
    $("hl-result").textContent = "The molecule is already in its ground state.";
    return;
  }
  hlExcited = false;
  setElectronDown();
  $("hl-state").textContent = "Ground state S\u2080: two paired electrons in the HOMO.";
  $("hl-result").textContent = hlTriplet
    ? "Phosphorescence: slow return to the ground state."
    : "Fluorescence: the electron drops back, emitting a photon.";
});

$("spin-toggle").addEventListener("click", () => {
  hlTriplet = !hlTriplet;
  $("spin-toggle").setAttribute("aria-pressed", String(hlTriplet));
  $("spin-toggle").textContent = hlTriplet ? "Show singlet instead" : "Show triplet instead";
  if (hlExcited) {
    setElectronUp();
    $("hl-state").textContent = hlTriplet
      ? "Excited triplet T1: the promoted electron flipped its spin. It can only return slowly, by phosphorescence."
      : "Excited singlet S1: one electron promoted to the LUMO. It can fluoresce back down.";
  } else {
    $("hl-result").textContent = hlTriplet
      ? "Triplet mode: a fired photon that is absorbed will put the molecule in T1 (via intersystem crossing)."
      : "Singlet mode: a fired photon that is absorbed will put the molecule in S1.";
  }
});

/* ------------------------------------------------------------------ */
/* 4. Quantum yield                                                    */
/* ------------------------------------------------------------------ */

const qy = { fired: 0, absorbed: 0, reacted: 0, fluo: 0, heat: 0, extraYield: 0 };

function qySliderVals() {
  return {
    abs: Number($("qy-abs").value),
    fl: Number($("qy-fl").value),
    rxn: Number($("qy-rxn").value),
    heat: Number($("qy-heat").value),
  };
}

function qyShowVals() {
  const v = qySliderVals();
  $("qy-abs-value").textContent = v.abs.toFixed(2);
  $("qy-fl-value").textContent = v.fl.toFixed(2);
  $("qy-rxn-value").textContent = v.rxn.toFixed(2);
  $("qy-heat-value").textContent = v.heat.toFixed(2);
  const sum = v.fl + v.rxn + v.heat;
  $("qy-norm").textContent = "Fate probabilities sum to " + sum.toFixed(2) + ". Changing one rescales the others.";
}

function qyNormalize(changed) {
  const ids = ["qy-fl", "qy-rxn", "qy-heat"];
  const others = ids.filter((id) => id !== changed);
  const v = qySliderVals();
  const sum = v.fl + v.rxn + v.heat;
  if (Math.abs(sum - 1) < 0.005) return;
  const changedVal = Number($(changed).value);
  const rest = 1 - changedVal;
  const otherSum = others.reduce((s, id) => s + Number($(id).value), 0);
  if (otherSum <= 0) {
    others.forEach((id, i) => {
      $(id).value = (rest / others.length).toFixed(2);
    });
  } else {
    others.forEach((id) => {
      $(id).value = (Number($(id).value) / otherSum * rest).toFixed(2);
    });
  }
  qyShowVals();
}
["qy-fl", "qy-rxn", "qy-heat"].forEach((id) => {
  $(id).addEventListener("input", () => qyNormalize(id));
});
$("qy-abs").addEventListener("input", qyShowVals);
qyShowVals();

const QY_PRESETS = {
  fluorescein: { abs: 0.8, fl: 0.93, rxn: 0.0, heat: 0.07, extraYield: 0 },
  azobenzene: { abs: 0.8, fl: 0.05, rxn: 0.3, heat: 0.65, extraYield: 0 },
  ferrioxalate: { abs: 0.8, fl: 0.0, rxn: 1.0, heat: 0.0, extraYield: 0.21 },
};
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const p = QY_PRESETS[btn.getAttribute("data-preset")];
    $("qy-abs").value = p.abs;
    $("qy-fl").value = p.fl;
    $("qy-rxn").value = p.rxn;
    $("qy-heat").value = p.heat;
    qy.extraYield = p.extraYield;
    qyShowVals();
  });
});

function qyRender() {
  $("qy-fired").textContent = qy.fired;
  $("qy-absorbed").textContent = qy.absorbed;
  $("qy-reacted").textContent = qy.reacted;
  $("qy-fluo").textContent = qy.fluo;
  $("qy-heat-n").textContent = qy.heat;
  $("qy-phi").textContent = qy.absorbed > 0 ? (qy.reacted / qy.absorbed).toFixed(2) : "\u2014";
  const pct = (n) => (qy.absorbed > 0 ? Math.round((100 * n) / qy.absorbed) : 0);
  $("bar-rxn").style.width = pct(qy.reacted) + "%";
  $("bar-fl").style.width = pct(qy.fluo) + "%";
  $("bar-heat").style.width = pct(qy.heat) + "%";
  $("bar-rxn-n").textContent = pct(qy.reacted) + "%";
  $("bar-fl-n").textContent = pct(qy.fluo) + "%";
  $("bar-heat-n").textContent = pct(qy.heat) + "%";
}

function qyFire(n) {
  const v = qySliderVals();
  const total = v.fl + v.rxn + v.heat;
  for (let i = 0; i < n; i++) {
    qy.fired++;
    if (Math.random() >= v.abs) continue;
    qy.absorbed++;
    const r = Math.random() * total;
    if (r < v.fl) {
      qy.fluo++;
    } else if (r < v.fl + v.rxn) {
      qy.reacted++;
      if (Math.random() < qy.extraYield) qy.reacted++;
    } else {
      qy.heat++;
    }
  }
  qyRender();
}
$("qy-fire10").addEventListener("click", () => qyFire(10));
$("qy-fire100").addEventListener("click", () => qyFire(100));
$("qy-reset").addEventListener("click", () => {
  qy.fired = 0;
  qy.absorbed = 0;
  qy.reacted = 0;
  qy.fluo = 0;
  qy.heat = 0;
  qyRender();
});
qyRender();

/* ------------------------------------------------------------------ */
/* 5. Photolysis                                                       */
/* ------------------------------------------------------------------ */

const MOLS = {
  o2: {
    label: "O\u2082 intact. Bond dissociation energy 494 kJ/mol (5.12 eV). Threshold 242 nm.",
    d0Ev: 5.12, d0Kj: 494, thresholdNm: 242,
    a: "O", b: "O", color: "#38bdf8",
  },
  o3: {
    label: "O\u2083 intact. Dissociation to O\u2082 + O(\u00b9D) needs 386 kJ/mol (4.00 eV). Threshold 310 nm.",
    d0Ev: 4.0, d0Kj: 386, thresholdNm: 310,
    a: "O\u2082", b: "O*", color: "#a78bfa",
  },
  cfc: {
    label: "CCl\u2083F intact. C\u2013Cl bond dissociation energy about 330 kJ/mol (3.42 eV). Threshold 363 nm.",
    d0Ev: 3.42, d0Kj: 330, thresholdNm: 363,
    a: "CCl\u2082F", b: "Cl", color: "#4ade80",
  },
};

let mol = "o2";
let plDissociated = false;
const pl = { fired: 0, diss: 0 };

function plApplyMol() {
  const m = MOLS[mol];
  $("frag-a-t").textContent = m.a;
  $("frag-b-t").textContent = m.b;
  $("frag-a").setAttribute("fill", m.color);
  $("frag-b").setAttribute("fill", m.color);
  $("pl-state").textContent = m.label;
  $("pl-threshold-note").textContent =
    "Threshold wavelength: " + m.thresholdNm + " nm. Photons shorter than this carry enough energy to break the bond.";
  plResetVisual();
  updatePl();
  $("pl-result").textContent = "";
}
document.querySelectorAll("[data-mol]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-mol]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mol = btn.getAttribute("data-mol");
    plApplyMol();
  });
});

function updatePl() {
  const wl = Number($("pl-wl").value);
  const ev = evFromNm(wl);
  $("pl-wl-value").textContent = wl;
  $("pl-e-value").textContent = ev.toFixed(2);
  $("pl-e-kj").textContent = Math.round(kjFromEv(ev));
}
$("pl-wl").addEventListener("input", updatePl);

function plResetVisual() {
  plDissociated = false;
  $("frag-a").setAttribute("cx", "260");
  $("frag-b").setAttribute("cx", "380");
  $("frag-a-t").setAttribute("x", "260");
  $("frag-b-t").setAttribute("x", "380");
  $("bond-line").setAttribute("opacity", "1");
  $("pl-mol").setAttribute("transform", "");
}
$("pl-reset").addEventListener("click", () => {
  plResetVisual();
  const m = MOLS[mol];
  $("pl-state").textContent = m.label;
  $("pl-result").textContent = "Molecule reformed.";
});

$("pl-fire").addEventListener("click", () => {
  const m = MOLS[mol];
  const wl = Number($("pl-wl").value);
  const ev = evFromNm(wl);
  pl.fired++;
  $("pl-fired").textContent = pl.fired;
  $("pl-photon").setAttribute("opacity", "1");
  window.setTimeout(() => $("pl-photon").setAttribute("opacity", "0"), 700);
  if (plDissociated) {
    $("pl-result").textContent = "Already dissociated. Reform the molecule to fire again.";
    return;
  }
  if (ev + 1e-9 >= m.d0Ev) {
    plDissociated = true;
    pl.diss++;
    $("pl-diss").textContent = pl.diss;
    const excessEv = ev - m.d0Ev;
    const excessKj = kjFromEv(excessEv);
    $("pl-ke").textContent = excessEv.toFixed(2) + " eV (" + Math.round(excessKj) + " kJ/mol)";
    $("bond-line").setAttribute("opacity", "0");
    $("pl-state").textContent = "Broken. The fragments fly apart with " + excessEv.toFixed(2) + " eV of excess energy as motion.";
    $("pl-result").textContent =
      "Dissociation. Photon " + ev.toFixed(2) + " eV beat the bond (" + m.d0Ev.toFixed(2) + " eV); excess " + excessEv.toFixed(2) + " eV becomes fragment kinetic energy.";
    /* animate fragments apart */
    const start = performance.now();
    const dur = 700;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur);
      const dx = 110 * k;
      $("frag-a").setAttribute("cx", String(260 - dx));
      $("frag-b").setAttribute("cx", String(380 + dx));
      $("frag-a-t").setAttribute("x", String(260 - dx));
      $("frag-b-t").setAttribute("x", String(380 + dx));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  } else {
    $("pl-ke").textContent = "\u2014";
    $("pl-result").textContent =
      "No dissociation. Photon " + ev.toFixed(2) + " eV is below the bond energy " + m.d0Ev.toFixed(2) + " eV; the energy is lost as heat.";
    /* shake the molecule */
    const g = $("pl-mol");
    let n = 0;
    const shake = window.setInterval(() => {
      g.setAttribute("transform", "translate(" + (n % 2 === 0 ? 4 : -4) + ",0)");
      n++;
      if (n > 5) {
        window.clearInterval(shake);
        g.setAttribute("transform", "");
      }
    }, 60);
  }
});

plApplyMol();
