let currentHeading = null;
let baselineHeading = null;
let shot1 = null;

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const startBtn = document.getElementById("startBtn");
const baseBtn = document.getElementById("baseBtn");
const snapBtn = document.getElementById("snapBtn");
const resultDiv = document.getElementById("result");
const headingDisplay = document.getElementById("headingDisplay");
const historyList = document.getElementById("history-list");
const captureTemplate = document.getElementById("capture-template");
const helpBtn = document.getElementById("helpBtn");
const helpDialog = document.getElementById("helpDialog");
const privacyBtn = document.getElementById("privacyBtn");
const privacyDialog = document.getElementById("privacyDialog");

helpBtn.onclick = () => helpDialog.showModal();
privacyBtn.onclick = () => privacyDialog.showModal();
[helpDialog, privacyDialog].forEach((dialog) => {
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
});

function normAngle(a) {
  return ((a + 540) % 360) - 180;
}

function handleOrientation(e) {
  // webkitCompassHeading works on iOS; alpha works on Android
  const heading =
    e.webkitCompassHeading ?? (e.alpha !== null ? 360 - e.alpha : null);
  if (heading !== null) {
    currentHeading = heading;
    const rel =
      baselineHeading !== null
        ? normAngle(currentHeading - baselineHeading).toFixed(1)
        : "--";
    headingDisplay.textContent = `Rel Angle: ${rel}°`;
  }
}

startBtn.onclick = async () => {
  try {
    const orientationEvent = window.DeviceOrientationEvent;
    if (!orientationEvent) {
      return alert("Device orientation is not supported by this browser.");
    }
    if (typeof orientationEvent.requestPermission === "function") {
      const perm = await orientationEvent.requestPermission();
      if (perm !== "granted") return alert("Orientation permission denied.");
    }
    window.addEventListener("deviceorientation", handleOrientation, true);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });
    video.srcObject = stream;
    await waitForVideoFrame();

    startBtn.disabled = true;
    baseBtn.disabled = false;
    snapBtn.disabled = false;
    resultDiv.textContent = "Point straight at road & tap Set Perpendicular";
  } catch (err) {
    alert("Error: " + err.message);
  }
};

function waitForVideoFrame() {
  if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("error", onError);
    };
    const onLoadedData = () => {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        cleanup();
        resolve();
      }
    };
    const onError = () => {
      cleanup();
      reject(video.error ?? new Error("The camera video could not be loaded."));
    };

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("error", onError);
    onLoadedData();
  });
}

baseBtn.onclick = () => {
  if (currentHeading === null) return alert("Waiting for compass sensor...");
  baselineHeading = currentHeading;
  shot1 = null;
  snapBtn.textContent = "Capture Shot 1";
  resultDiv.textContent = "Baseline set! Track car & tap Capture Shot 1";
};

function grabFrame() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.8);
}

snapBtn.onclick = () => {
  if (baselineHeading === null) return alert("Set Road Perpendicular first.");
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return alert("Camera frame is not ready yet.");
  }
  const t = performance.now();
  const relDeg = normAngle(currentHeading - baselineHeading);
  const img = grabFrame();

  if (!shot1) {
    shot1 = { t, relDeg, img };
    snapBtn.textContent = "Capture Shot 2";
    resultDiv.textContent = `Shot 1 at ${relDeg.toFixed(1)}° — Pan & tap Shot 2!`;
  } else {
    const dtSec = (t - shot1.t) / 1000;
    const D = parseFloat(document.getElementById("distInput").value) || 6;

    // Tangent projection along the straight road
    const x1 = D * Math.tan((shot1.relDeg * Math.PI) / 180);
    const x2 = D * Math.tan((relDeg * Math.PI) / 180);
    const distanceM = Math.abs(x2 - x1);
    const speedKmh = (distanceM / dtSec) * 3.6;

    resultDiv.textContent = `${speedKmh.toFixed(1)} km/h (${distanceM.toFixed(1)}m in ${dtSec.toFixed(2)}s)`;

    const capture = captureTemplate.content.cloneNode(true);
    capture.querySelector("h3").textContent =
      `Capture ${historyList.children.length + 1} — ${new Date().toLocaleString()}`;
    capture.querySelector(".capture-speed").textContent = `Speed: ${speedKmh.toFixed(1)} km/h`;
    capture.querySelector(".capture-details").textContent =
      `Travelled: ${distanceM.toFixed(1)} m in ${dtSec.toFixed(2)} s · Distance to lane: ${D} m`;
    const images = capture.querySelectorAll("img");
    const captions = capture.querySelectorAll("figcaption");
    images[0].src = shot1.img;
    images[1].src = img;
    captions[0].textContent = `Shot 1: ${shot1.relDeg.toFixed(1)}°`;
    captions[1].textContent = `Shot 2: ${relDeg.toFixed(1)}°`;
    historyList.prepend(capture);

    shot1 = null;
    snapBtn.textContent = "Capture Shot 1";
  }
};
