"use strict";

const slides = [...document.querySelectorAll(".slide")];
const byId = id => document.getElementById(id);
const picker = byId("slide-picker");
const speaker = byId("speaker");
const notesButton = byId("notes-button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const previous = byId("previous");
const next = byId("next");
const replayLog = byId("replay-log");
const playButton = byId("replay-play");
const stepButton = byId("replay-next");
const resetButton = byId("replay-reset");
const copyButton = byId("copy-command");

const replay = [
  "Loaded GRCh38 VCF with 2 published COG8 alleles.",
  "VEP annotated both alleles successfully.",
  "HPO reader accepted 8 observed and 32 excluded findings.",
  "Cell-type mapper finished 1,240 term × cell-type tests.",
  "Rank 1: splice donor (5.5). Rank 2: frameshift (4.0).",
  "Evidence ledger and report checksums verified.",
];
let current = 0;
let replayPosition = 0;
let timer = null;

for (const [index, slide] of slides.entries()) {
  picker.add(new Option(`${index + 1}. ${slide.dataset.short}`, index));
}

function renderNotes() {
  const slide = slides[current];
  byId("timing").textContent = slide.dataset.time;
  byId("speaker-text").replaceChildren(slide.querySelector("template.notes").content.cloneNode(true));
}

function showSlide(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  for (const [i, slide] of slides.entries()) slide.hidden = i !== current;
  const slide = slides[current];
  picker.value = current;
  byId("counter").textContent = `${current + 1} / ${slides.length}`;
  byId("progress").style.width = `${100 * (current + 1) / slides.length}%`;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  if (slide.id !== "demo") pauseReplay();
  if (!speaker.hidden) renderNotes();
  window.scrollTo(0, 0);
}

function showHash() {
  const index = slides.findIndex(slide => `#${slide.id}` === window.location.hash);
  showSlide(index < 0 ? 0 : index);
}

function goTo(index) {
  const slide = slides[index];
  if (slide) history.replaceState(null, "", `#${slide.id}`);
  showSlide(index);
}

function toggleNotes() {
  speaker.hidden = !speaker.hidden;
  notesButton.setAttribute("aria-expanded", String(!speaker.hidden));
  if (!speaker.hidden) renderNotes();
}

function pauseReplay() {
  clearInterval(timer);
  timer = null;
  playButton.textContent = replayPosition === replay.length ? "↻ Replay" : "▶ Play replay";
}

function resetReplay() {
  replayPosition = 0;
  pauseReplay();
  replayLog.replaceChildren();
  stepButton.disabled = false;
}

function advanceReplay() {
  if (replayPosition >= replay.length) return;
  const line = document.createElement("li");
  line.textContent = replay[replayPosition];
  replayLog.append(line);
  replayPosition += 1;
  if (replayPosition === replay.length) {
    stepButton.disabled = true;
    pauseReplay();
  }
}

function toggleReplay() {
  if (timer !== null) {
    pauseReplay();
    return;
  }
  if (replayPosition === replay.length) resetReplay();
  if (reducedMotion.matches) {
    while (replayPosition < replay.length) advanceReplay();
    return;
  }
  timer = setInterval(advanceReplay, 1250);
  playButton.textContent = "Ⅱ Pause";
  advanceReplay();
}

async function toggleFullscreen() {
  if (!document.fullscreenEnabled) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    byId("fullscreen").title = "Full screen unavailable in this browser view.";
  }
}

async function copyCommand() {
  const command = byId("demo-command");
  try {
    await navigator.clipboard.writeText(command.textContent);
    copyButton.textContent = "Copied";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(command);
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = "Selected · Ctrl/Cmd+C";
  }
  setTimeout(() => { copyButton.textContent = "Copy command"; }, 2000);
}

previous.addEventListener("click", () => goTo(current - 1));
next.addEventListener("click", () => goTo(current + 1));
picker.addEventListener("change", () => goTo(Number(picker.value)));
notesButton.addEventListener("click", toggleNotes);
byId("close-notes").addEventListener("click", toggleNotes);
byId("fullscreen").addEventListener("click", toggleFullscreen);
playButton.addEventListener("click", toggleReplay);
stepButton.addEventListener("click", () => { pauseReplay(); advanceReplay(); });
resetButton.addEventListener("click", resetReplay);
copyButton.addEventListener("click", copyCommand);
window.addEventListener("hashchange", showHash);
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input, select, textarea, [contenteditable]")) return;
  const actions = {
    ArrowRight: () => goTo(current + 1),
    ArrowLeft: () => goTo(current - 1),
    Home: () => goTo(0),
    End: () => goTo(slides.length - 1),
    n: toggleNotes,
    f: toggleFullscreen,
    Escape: () => { if (!speaker.hidden) toggleNotes(); },
  };
  const action = actions[event.key];
  if (typeof action === "function") {
    event.preventDefault();
    action();
  }
});
showHash();
