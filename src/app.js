// What only the phone app needs. A browser never loads this file.
import { App } from "@capacitor/app";
import { refreshReminder, startReminder } from "./reminder.js";

export function startApp() {
  // The back button goes to the menu of games, and from there it closes the app.
  App.addListener("backButton", () => {
    if (location.hash.length > 1) location.hash = "";
    else App.exitApp();
  });
  // Coming back another day has to set the reminders of the next days again.
  App.addListener("resume", refreshReminder);
  startReminder().catch(() => {});
}
