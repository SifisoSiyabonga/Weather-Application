// Makes the app installable, and shows a small Install button when it can be installed.
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

const installBtn = document.getElementById("install-btn");
const installHelp = document.getElementById("install-help");
let installPrompt = null;
let stepsTimer = null;

const isInstalled = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isTouchMac = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1; // iPads say they are Macs
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || isTouchMac;
const isAndroid = /Android/.test(navigator.userAgent);

function hideInstall() {
  clearTimeout(stepsTimer);
  installPrompt = null;
  installBtn.hidden = true;
  installHelp.hidden = true;
}

// Chrome, Edge and Samsung Internet say when the app can be installed with one tap.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installHelp.hidden = true;
  installBtn.hidden = false;
});

window.addEventListener("appinstalled", hideInstall);

// iPhones never allow one-tap installing, so the button shows the steps instead.
if (!isInstalled && isIOS) installBtn.hidden = false;

// Some Android browsers never offer one-tap installing. After a while, show the steps there too.
if (!isInstalled && isAndroid) stepsTimer = setTimeout(() => { installBtn.hidden = false; }, 12000);

installBtn.addEventListener("click", async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    hideInstall(); // the browser only lets each offer be used once
    await prompt.prompt();
    return;
  }
  installHelp.textContent = isIOS
    ? "Press Share, then Add to Home Screen."
    : "Open your browser menu, then choose Install app or Add to Home screen.";
  installHelp.hidden = !installHelp.hidden;
});
