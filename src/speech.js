// The browser's own voice: free, but different on every phone and computer.
// The app uses the voice of the phone instead, because the page inside it has none.
import { isApp } from "./native.js";

const synth = isApp ? undefined : window.speechSynthesis;

export const canSpeak = isApp || Boolean(synth);

// ---------- The phone's voice, only in the app ----------

const phone = () => import("@capacitor-community/text-to-speech");
let phoneVoices = [];
let tellVoices = () => {};

// The phone needs a moment to wake its voice up, so the list may be empty at first.
async function loadPhoneVoices(tries = 20) {
  const { TextToSpeech } = await phone();
  const { voices: list } = await TextToSpeech.getSupportedVoices().catch(() => ({ voices: [] }));
  // To speak, the phone asks for the position in its whole list.
  phoneVoices = list.map((voice, index) => ({ ...voice, index }));
  // Most voices come twice, and the one that needs the internet is slower to answer.
  if (phoneVoices.some((v) => v.localService && language(v).startsWith("en"))) phoneVoices = phoneVoices.filter((v) => v.localService);
  // “en-GB-language” is only another name for one of the British voices.
  if (phoneVoices.some((v) => /^en-.*-local$/.test(v.voiceURI))) phoneVoices = phoneVoices.filter((v) => !v.voiceURI.endsWith("-language"));
  if (phoneVoices.length) tellVoices();
  else if (tries) setTimeout(loadPhoneVoices, 500, tries - 1);
}

if (isApp) loadPhoneVoices();

async function phoneSpeak(text, voice, slow, failed) {
  const { TextToSpeech } = await phone();
  try {
    await TextToSpeech.speak({ text, lang: voice ? language(voice) : "en-GB", rate: slow ? SLOW : NORMAL, ...(voice ? { voice: voice.index } : {}) });
  } catch {
    failed("Your phone could not speak. Check that it has an English voice: Settings, then search for “text-to-speech”.");
  }
}

// ---------- Both ----------

const NORMAL = 0.95;
const SLOW = 0.6;
// Joke voices and very robotic ones that come with Apple devices, which translate some names.
const BAD = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|buenas noticias|malas noticias|bufón|burbujas|campanas|órgano|superestrella|susurro|violonchelos)\b/i;
const GOOD = /natural|premium|enhanced|siri|google|online/i;

const language = (voice) => voice.lang.replace("_", "-");

// English voices, the best ones first: British, then natural-sounding.
export function voices() {
  const score = (voice) => (language(voice) === "en-GB" ? 2 : 0) + (GOOD.test(voice.name) ? 1 : 0);
  return (isApp ? phoneVoices : (synth?.getVoices() ?? []))
    .filter((voice) => language(voice).startsWith("en") && !BAD.test(voice.name))
    // Some voices speak through the internet.
    .filter((voice) => navigator.onLine !== false || voice.localService)
    .sort((a, b) => score(b) - score(a));
}

export function voiceLabel(voice) {
  const countries = { "en-GB": "British", "en-US": "American", "en-AU": "Australian", "en-IE": "Irish", "en-IN": "Indian", "en-ZA": "South African", "en-CA": "Canadian", "en-NZ": "New Zealand", "en-NG": "Nigerian", "en-SG": "Singaporean" };
  const country = countries[language(voice)];
  // Android gives every voice of a country the same name.
  if (isApp && voice.voiceURI.startsWith("en-")) {
    const same = voices().filter((v) => language(v) === language(voice));
    return `${country ?? language(voice)} ${same.findIndex((v) => v.voiceURI === voice.voiceURI) + 1}`;
  }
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
  if (isApp) tellVoices = callback;
  else synth?.addEventListener?.("voiceschanged", callback);
}

export function stop() {
  if (isApp) phone().then(({ TextToSpeech }) => TextToSpeech.stop()).catch(() => {});
  else synth?.cancel();
}

const CANNOT = "This browser can't speak. Try Chrome, Edge or Safari.";
const SILENT = "I think nothing has sounded. Check that this tab isn't muted, or open the game in Chrome, Edge or Safari.";

// Says a text. `failed` gets a message if the browser cannot speak.
export function speak(text, { uri, slow = false, failed }) {
  if (isApp) return phoneSpeak(text, voices().find((v) => v.voiceURI === uri) ?? voices()[0], slow, failed);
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
