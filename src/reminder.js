// The daily reminder of Five Minutes a Day. It only exists in the app.
import { dayNumber } from "./days.js";
import { isApp } from "./native.js";
import { el, loadSaved, store } from "./ui.js";

const STORAGE_KEY = "reminder";
// Reminders are set one by one for the next days, so the days already played can be left out.
// They stop by themselves when nobody opens the app for this long.
const DAYS = 14;
const IDS = Array.from({ length: DAYS }, (_, i) => ({ id: i + 1 }));
const DEFAULT_TIME = "19:30";

function settings() {
  const { on, time } = loadSaved(STORAGE_KEY);
  return { on: on === true, time: /^\d\d:\d\d$/.test(time) ? time : DEFAULT_TIME };
}

// The moments when the phone has to remind the player, from `now` on.
export function reminderDates({ time, playedToday }, now = new Date()) {
  const [hours, minutes] = time.split(":").map(Number);
  return IDS.map((_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hours, minutes)).filter(
    (at, i) => at > now && !(i === 0 && playedToday),
  );
}

// One change at a time: two at once could leave repeated or missing reminders.
let queue = Promise.resolve();

export function refreshReminder() {
  if (!isApp) return Promise.resolve();
  queue = queue.then(update).catch(() => {});
  return queue;
}

async function update() {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  await LocalNotifications.cancel({ notifications: IDS });
  const { on, time } = settings();
  if (!on || (await LocalNotifications.checkPermissions()).display !== "granted") return;
  const playedToday = loadSaved("five-minutes").last === dayNumber();
  const dates = reminderDates({ time, playedToday });
  await LocalNotifications.schedule({
    notifications: dates.map((at, i) => ({
      id: IDS[i].id,
      title: "Five Minutes a Day",
      body: "Ten quick exercises are waiting for you.",
      channelId: "daily",
      // A few minutes late is fine, and it saves asking for a special permission.
      isExactNotification: false,
      schedule: { at, allowWhileIdle: true },
    })),
  });
}

// Runs once, when the app opens.
export async function startReminder() {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  await LocalNotifications.addListener("localNotificationActionPerformed", () => (location.hash = "five-minutes"));
  await LocalNotifications.createChannel({ id: "daily", name: "Daily reminder", description: "One reminder a day, at the time you choose.", importance: 3 });
  await refreshReminder();
}

// The part of the start screen where the player turns it on, or nothing in a browser.
export function reminderPicker() {
  if (!isApp) return [];
  const { on, time } = settings();
  const tick = el("input", { type: "checkbox", checked: on });
  const clock = el("input", { type: "time", className: "clock", value: time, disabled: !on, required: true });
  clock.setAttribute("aria-label", "Time of the reminder");
  const message = el("p", { className: "note" });
  message.setAttribute("role", "status");

  function save() {
    store(STORAGE_KEY, { on: tick.checked, time: clock.value || settings().time });
    clock.disabled = !tick.checked;
    return refreshReminder();
  }

  tick.addEventListener("change", async () => {
    message.textContent = "";
    if (tick.checked) {
      const { LocalNotifications } = await import("@capacitor/local-notifications");
      if ((await LocalNotifications.requestPermissions()).display !== "granted") {
        tick.checked = false;
        message.textContent = "Your phone does not let this app send notifications. You can change it in the phone's settings.";
      }
    }
    save();
  });
  clock.addEventListener("change", save);

  return [
    el("h2", { textContent: "Daily reminder" }),
    el("div", { className: "actions" }, el("label", { className: "chip" }, tick, el("span", { textContent: "Remind me at" })), clock),
    message,
  ];
}
