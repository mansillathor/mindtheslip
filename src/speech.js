// The browser's own voice: free, but different on every phone and computer.
const synth = window.speechSynthesis;

export const canSpeak = Boolean(synth);

const NORMAL = 0.95;
const SLOW = 0.6;
// Joke voices and very robotic ones that come with Apple devices, which translate some names.
const BAD = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|buenas noticias|malas noticias|bufón|burbujas|campanas|órgano|superestrella|susurro|violonchelos)\b/i;
const GOOD = /natural|premium|enhanced|siri|google|online/i;

const language = (voice) => voice.lang.replace("_", "-");

// English voices, the best ones first: British, then natural-sounding.
export function voices() {
  const score = (voice) => (language(voice) === "en-GB" ? 2 : 0) + (GOOD.test(voice.name) ? 1 : 0);
  return (synth?.getVoices() ?? [])
    .filter((voice) => language(voice).startsWith("en") && !BAD.test(voice.name))
    // Some voices speak through the internet.
    .filter((voice) => navigator.onLine !== false || voice.localService)
    .sort((a, b) => score(b) - score(a));
}

export function voiceLabel(voice) {
  const countries = { "en-GB": "British", "en-US": "American", "en-AU": "Australian", "en-IE": "Irish", "en-IN": "Indian", "en-ZA": "South African", "en-CA": "Canadian" };
  const country = countries[language(voice)];
  return country ? `${voice.name} (${country})` : voice.name;
}

// Some Irish speakers say "three" and "tree" almost the same.
export function isIrish(uri) {
  const list = voices();
  const voice = list.find((v) => v.voiceURI === uri) ?? list[0];
  return Boolean(voice) && language(voice) === "en-IE";
}

// Browsers load the list of voices a little later than the page.
export function whenVoicesChange(callback) {
  synth?.addEventListener?.("voiceschanged", callback);
}

export function stop() {
  synth?.cancel();
}

const CANNOT = "This browser can't speak. Try Chrome, Edge or Safari.";
const SILENT = "I think nothing has sounded. Check that this tab isn't muted, or open the game in Chrome, Edge or Safari.";

// Says a text. `failed` gets a message if the browser cannot speak.
export function speak(text, { uri, slow = false, failed }) {
  if (!synth) return failed(CANNOT);
  if (synth.speaking || synth.pending) synth.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  const list = voices();
  const voice = list.find((v) => v.voiceURI === uri) ?? list[0];
  if (voice) speech.voice = voice;
  speech.lang = voice ? language(voice) : "en-GB";
  speech.rate = slow ? SLOW : NORMAL;
  let asked = 0;
  let started = false;
  speech.onstart = () => (started = true);
  // A muted tab "finishes" at once, without having started.
  speech.onend = () => {
    if (!started && performance.now() - asked < 50) failed(SILENT);
  };
  speech.onerror = (event) => {
    if (!["interrupted", "canceled"].includes(event.error)) failed(CANNOT);
  };
  asked = performance.now();
  synth.speak(speech);
}

window.addEventListener("hashchange", stop);
