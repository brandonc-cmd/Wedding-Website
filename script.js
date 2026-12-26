const $ = (id) => document.getElementById(id);
const root = document.documentElement;

/* ---------- Envelope ---------- */
const envelope = $("envelope");
const main = $("main");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
root.classList.add("sealed");
main.inert = true;

$("seal").addEventListener("click", () => {
  if (envelope.classList.contains("opening")) return;
  window.scrollTo(0, 0);
  envelope.classList.add("opening");
  setTimeout(() => root.classList.remove("sealed"), calm ? 0 : 700);
  setTimeout(() => {
    envelope.remove();
    main.inert = false;
    $("names").focus({ preventScroll: true });
    startPhotos();
  }, calm ? 420 : 1900);
});

/* ---------- Rotating landing photos ---------- */
const frame = $("photos");
let shots = [];        // photos that loaded, in order
let shown = 0;
let paused = calm;     // people who turn motion off choose photos with the dots instead
let held = false;
let clock = 0;

// Show the first photo in the list right away, behind the envelope
if (PHOTOS.length) {
  const first = frame.querySelector("img");
  if (first.getAttribute("src") !== PHOTOS[0].file) first.src = PHOTOS[0].file;
  if (PHOTOS[0].focus) first.style.objectPosition = PHOTOS[0].focus;
}
function loadPhoto({ file, focus }) {
  return new Promise((done) => {
    const img = new Image();
    img.alt = "Brandon and Ashley";
    if (focus) img.style.objectPosition = focus;
    img.onload = () => done(img);
    img.onerror = () => done(null);    // skip a missing or misspelled file
    img.src = file;
  });
}
async function startPhotos() {
  shots = (await Promise.all(PHOTOS.map(loadPhoto))).filter(Boolean);
  if (!shots.length) return;
  shots[0].className = "current";
  frame.replaceChildren(...shots);
  if (shots.length < 2) return;
  shots.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show photo ${i + 1} of ${shots.length}`);
    dot.addEventListener("click", () => showPhoto(i));
    $("photo-dots").append(dot);
  });
  $("photo-controls").hidden = false;
  showPauseState();
  showPhoto(0);
}
function showPhoto(i) {
  const next = (i + shots.length) % shots.length;
  if (next !== shown) {
    shots.forEach((img) => { img.className = ""; });
    shots[shown].className = "previous";
    shots[next].className = "current";
    shown = next;
  }
  shots.forEach((img, n) => img.setAttribute("aria-hidden", String(n !== shown)));
  [...$("photo-dots").children].forEach((dot, n) => dot.setAttribute("aria-current", String(n === shown)));
  schedule();
}
function schedule() {
  clearTimeout(clock);
  if (paused || held || document.hidden || shots.length < 2) return;
  clock = setTimeout(() => showPhoto(shown + 1), SECONDS_PER_PHOTO * 1000);
}
function showPauseState() {
  $("photo-pause").classList.toggle("paused", paused);
  $("photo-pause").setAttribute("aria-label", paused ? "Play the photos" : "Pause the photos");
}
$("photo-pause").addEventListener("click", () => { paused = !paused; showPauseState(); schedule(); });
document.addEventListener("visibilitychange", schedule);

// Hold a photo to keep it there; swipe or drag sideways to change it
let startX = 0;
frame.addEventListener("pointerdown", (e) => { startX = e.clientX; held = true; schedule(); });
window.addEventListener("pointerup", (e) => {
  if (!held) return;
  held = false;
  const moved = e.clientX - startX;
  if (shots.length > 1 && Math.abs(moved) > 45) showPhoto(shown + (moved < 0 ? 1 : -1));
  else schedule();
});
window.addEventListener("pointercancel", () => { held = false; schedule(); });

/* ---------- Wording for each answer ---------- */
const WORDS = {
  "Absolutely":      { title: "We can’t wait to see you", intro: "Tell us who’s coming and we’ll keep you posted." },
  "Most likely":     { title: "That’s wonderful to hear", intro: "Tell us who might come and we’ll keep you posted." },
  "Maybe":           { title: "Maybe is good enough for now", intro: "Tell us who might come. You can change it any time." },
  "Most likely not": { title: "Thank you for telling us", intro: "We completely understand. We hope to celebrate with you in Australia after the wedding." },
  "Absolutely not":  { title: "Thank you for telling us", intro: "We completely understand. We hope to celebrate with you in Australia after the wedding." },
};
const mightCome = (answer) => ["Absolutely", "Most likely", "Maybe"].includes(answer);

/* ---------- Remember this visitor's answer in their own browser ---------- */
const KEY = "wedding-answer";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = (value) => { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch {} };
const forget = () => { try { localStorage.removeItem(KEY); } catch {} };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

let answer = "";
let id = newId();
let last = load();

/* ---------- Choosing a tier ---------- */
const form = $("form");
const tiers = [...document.querySelectorAll(".tier")];
const previewing = !SHEET_URL;
document.querySelectorAll(".preview-note").forEach((note) => { note.hidden = !previewing; });

function choose(value) {
  answer = value;
  const coming = mightCome(value);
  tiers.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.answer === value)));
  $("form-title").textContent = WORDS[value].title;
  $("form-intro").textContent = WORDS[value].intro;
  $("party-field").hidden = !coming;
  $("name-opt").hidden = coming;
  $("name").required = coming;
  $("email-help").textContent = coming
    ? "So we can send you the invitation when it’s ready."
    : "So we can tell you about the get-together in Australia.";
  ["name", "party", "email", "send"].forEach((f) => setError(f, ""));
  $("reveal").classList.add("open");
  $("reveal").inert = false;
}
tiers.forEach((t) => t.addEventListener("click", () => {
  choose(t.dataset.answer);
  setTimeout(() => $("form-title").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }), calm ? 0 : 450);
}));

/* ---------- Form ---------- */
function setError(field, text) {
  $(field + "-error").textContent = text;
  if (field !== "send") $(field).setAttribute("aria-invalid", String(Boolean(text)));
}
function step(by) {
  const now = parseInt($("party").value, 10) || 1;
  $("party").value = Math.min(20, Math.max(1, now + by));
  setError("party", "");
}
$("less").addEventListener("click", () => step(-1));
$("more").addEventListener("click", () => step(1));
["name", "party", "email"].forEach((f) => $(f).addEventListener("input", () => setError(f, "")));

function firstProblem() {
  const coming = mightCome(answer);
  const party = Number($("party").value);
  const problems = {
    name: coming && !$("name").value.trim() ? "Add your name so we know who’s replying." : "",
    party: coming && !(Number.isInteger(party) && party >= 1 && party <= 20) ? "Enter a whole number from 1 to 20." : "",
    email: $("email").value.trim() && !$("email").checkValidity() ? "Check the email address. It should look like name@example.com." : "",
  };
  Object.entries(problems).forEach(([field, text]) => setError(field, text));
  return Object.keys(problems).find((field) => problems[field]);
}

async function send(entry) {
  if (previewing) return;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 25000);
  try {
    const reply = await fetch(SHEET_URL, { method: "POST", body: new URLSearchParams(entry), signal: stop.signal });
    const result = await reply.json();
    if (!result.ok) throw new Error(result.error || "Not saved");
  } finally {
    clearTimeout(timer);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setError("send", "");
  const problem = firstProblem();
  if (problem) { $(problem).focus(); return; }

  const entry = {
    id, answer,
    name: $("name").value.trim(),
    party: mightCome(answer) ? $("party").value : "0",
    email: $("email").value.trim(),
    message: $("message").value.trim(),
    website: $("website").value,
  };
  $("send").disabled = true;
  $("send").textContent = "Sending…";
  try {
    await send(entry);
    last = entry;
    save(entry);
    showThanks(true);
  } catch {
    setError("send", "Your answer didn’t send. Check your connection, then press Send my answer again.");
  } finally {
    $("send").disabled = false;
    $("send").textContent = "Send my answer";
  }
});

/* ---------- Thank you ---------- */
function showThanks(moveFocus) {
  const { name, party } = last;
  const people = Number(party) === 1 ? "1 person" : `${party} people`;
  $("thanks-title").textContent = name ? `Thank you, ${name}` : "Thank you";
  $("thanks-text").textContent = mightCome(last.answer)
    ? `Your answer is “${last.answer}” for ${people}. If your plans change, come back to this page and update it.`
    : `Your answer is “${last.answer}”. We’ll share the plans for Australia once we have them.`;
  $("question").hidden = true;
  $("thanks").hidden = false;
  if (moveFocus) {
    $("thanks-title").focus({ preventScroll: true });
    $("thanks").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }
}
function showQuestion() {
  $("thanks").hidden = true;
  $("question").hidden = false;
  $("ask-title").focus({ preventScroll: true });
  $("question").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
}
function fill(entry) {
  id = entry.id;
  $("name").value = entry.name;
  $("party").value = Number(entry.party) || 1;
  $("email").value = entry.email;
  $("message").value = entry.message;
  choose(entry.answer);
}
$("change").addEventListener("click", () => { fill(last); showQuestion(); });
$("another").addEventListener("click", () => {
  forget();
  last = null;
  id = newId();
  answer = "";
  form.reset();
  tiers.forEach((t) => t.setAttribute("aria-pressed", "false"));
  $("reveal").classList.remove("open");
  $("reveal").inert = true;
  showQuestion();
});

if (last && WORDS[last.answer]) showThanks(false);
