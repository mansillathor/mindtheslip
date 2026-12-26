// Installing the web on the home screen, and playing without a connection.
import { isApp } from "./native.js";
import { button, el } from "./ui.js";

const place = el("section", { className: "install" });
let offer = null;

const installed = () => isApp || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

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
      el("p", { className: "lead", textContent: "To install the games on this device, open this page in Safari, tap Share and choose “Add to Home Screen”. They also work without a connection." }),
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
