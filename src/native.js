// The Android app puts this object on the page before anything else loads. A browser does not have it.
export const isApp = window.Capacitor?.isNativePlatform?.() === true;
