// Installing the web on the home screen, and playing without a connection.
import { isApp } from "./native.js";
import { button, el } from "./ui.js";

const place = el("section", { className: "install" });
let offer = null;

const installed = () => isApp || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Apple has no install button: the player has to find the option, and it is well hidden.
function appleSteps() {
  const agent = navigator.userAgent;
  const chrome = /CriOS/.test(agent);
  const safari = /Version\/[\d.]+.*Safari/.test(agent);
  return [
    ...(chrome || safari ? [] : ["Open this page in Safari."]),
    chrome
      ? "Tap the Share icon next to the address: a square with an arrow, not the three dots."
      : "Tap Share (Compartir): a square with an arrow. If you can't see it, tap the three dots (···) first.",
    "Tap “View More” (Ver más), if you see it.",
    "Choose “Add to Home Screen” (Añadir a pantalla de inicio).",
    "Leave “Open as Web App” (Abrir como app web) on, and tap “Add” (Añadir).",
  ];
}

function draw() {
  if (installed()) return place.replaceChildren();
  if (offer) {
    place.replaceChildren(
      el("h2", { textContent: "Take it with you" }),
      el("p", { className: "lead", textContent: "Install the games on this device. They also work without a connection." }),
      button("Install", async () => {
        const current = offer;
        // The browser lets each offer be used only once.
        offer = null;
        draw();
        await current.prompt();
      }),
    );
  } else if (isApple()) {
    place.replaceChildren(
      el("h2", { textContent: "Take it with you" }),
      el("p", { className: "lead", textContent: "Install the games on this device. They also work without a connection." }),
      el("ol", { className: "install-steps" }, ...appleSteps().map((step) => el("li", { textContent: step }))),
      el("p", { className: "note", textContent: "Do it before you start playing: the installed games keep their own scores." }),
    );
  } else place.replaceChildren();
}

export function installOption() {
  draw();
  return place;
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  offer = event;
  draw();
});
window.addEventListener("appinstalled", () => {
  offer = null;
  draw();
});

// The service worker keeps a copy of the whole web. It is only created when building.
export function startOffline() {
  if (import.meta.env.PROD && !isApp && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}
