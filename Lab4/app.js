
"use strict";

/* =========================================
   SAVEORI FIELD COMPANION - R277
   Main application
========================================= */

const CONFIG = {
  registration: 277,
  databaseName: "saveori_277",
  databaseVersion: 2,
  storeName: "observations",
  rollingWindow: 5,
  testRecordCount: 7700,
  autosaveInterval: 3000,
  cacheVersion: "saveori-277-v2"
};

const $ = (id) => document.getElementById(id);

let database;
let worker;
let currentLocation = null;
let currentAnalysisId = 0;
let analysisCancelled = false;
let observations = [];
let sessionCount = Number(sessionStorage.getItem("saveori_session_count") || 0);

const defaultSettings = {
  name: "Khushi",
  category: "Vegetables",
  palette: "forest",
  window: 5
};

let settings = {
  ...defaultSettings,
  ...JSON.parse(localStorage.getItem("saveori_settings") || "{}")
};

/* =========================================
   1. LOCAL STORAGE - SETTINGS
========================================= */

function saveSettings() {
  settings.name = $("settingName").value.trim() || "Khushi";
  settings.category = $("settingCategory").value;
  settings.palette = $("settingPalette").value;

  const requestedWindow = Number($("settingWindow").value);

  // R277 assignment requires a rolling window of 5.
  settings.window = CONFIG.rollingWindow;

  localStorage.setItem("saveori_settings", JSON.stringify(settings));

  $("settingWindow").value = CONFIG.rollingWindow;
  $("settingsStatus").textContent =
    "Preferences saved successfully on this device.";

  updateGreeting();
}

function loadSettings() {
  $("settingName").value = settings.name;
  $("settingCategory").value = settings.category;
  $("settingPalette").value = settings.palette;
  $("settingWindow").value = CONFIG.rollingWindow;

  updateGreeting();
}

function updateGreeting() {
  $("userGreeting").textContent = settings.name || "Khushi";
}

$("saveSettings").addEventListener("click", saveSettings);

$("resetSettings").addEventListener("click", () => {
  settings = { ...defaultSettings };
  localStorage.setItem("saveori_settings", JSON.stringify(settings));
  loadSettings();
  $("settingsStatus").textContent = "Default preferences restored.";
});

/* =========================================
   2. SESSION STORAGE
========================================= */

function updateSessionCount() {
  $("sessionCount").textContent = sessionCount;
  $("sessionStatus").textContent = `${sessionCount} entries`;
}

function incrementSessionCount() {
  sessionCount += 1;
  sessionStorage.setItem("saveori_session_count", String(sessionCount));
  updateSessionCount();
}

/* =========================================
   3. INDEXEDDB - DATABASE
========================================= */

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(
      CONFIG.databaseName,
      CONFIG.databaseVersion
    );

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const oldVersion = event.oldVersion;

      let store;

      if (!db.objectStoreNames.contains(CONFIG.storeName)) {
        store = db.createObjectStore(CONFIG.storeName, {
          keyPath: "id",
          autoIncrement: true
        });
      } else {
        store = event.target.transaction.objectStore(CONFIG.storeName);
      }

      // Required timestamp index.
      if (!store.indexNames.contains("timestamp")) {
        store.createIndex("timestamp", "timestamp", { unique: false });
      }

      // Additional category index.
      if (!store.indexNames.contains("category")) {
        store.createIndex("category", "category", { unique: false });
      }

      console.info(
        `Database upgrade: version ${oldVersion} to ${CONFIG.databaseVersion}`
      );
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      $("databaseText").textContent = "Close another app tab";
    };
  });
}

function databaseTransaction(mode = "readonly") {
  return database.transaction(CONFIG.storeName, mode)
    .objectStore(CONFIG.storeName);
}

function getAllObservations() {
  return new Promise((resolve, reject) => {
    const request = databaseTransaction().getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

function addObservation(record) {
  return new Promise((resolve, reject) => {
    const request = databaseTransaction("readwrite").add(record);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function deleteObservation(id) {
  return new Promise((resolve, reject) => {
    const request = databaseTransaction("readwrite").delete(Number(id));
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function clearObservations() {
  return new Promise((resolve, reject) => {
    const request = databaseTransaction("readwrite").clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/* =========================================
   4. GEOLOCATION API
========================================= */

$("captureLocation").addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    $("locationStatus").textContent =
      "Geolocation is not supported by this browser.";
    return;
  }

  $("locationStatus").textContent = "Requesting your location...";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      };

      $("locationStatus").textContent =
        `${currentLocation.latitude.toFixed(5)}, ` +
        `${currentLocation.longitude.toFixed(5)}`;

      $("locationAccuracy").textContent =
        `Accuracy: approximately ${Math.round(currentLocation.accuracy)} metres`;
    },
    (error) => {
      const messages = {
        1: "Location permission was denied.",
        2: "Your location is currently unavailable.",
        3: "Location request timed out."
      };

      $("locationStatus").textContent =
        messages[error.code] || "Could not capture location.";

      $("locationAccuracy").textContent =
        "You can still save an observation without coordinates.";
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 30000
    }
  );
});

/* =========================================
   5. AUTOMATIC FORM DRAFT
   Session Storage + 3-second autosave
========================================= */

const formFields = [
  "entryTitle",
  "wasteAmount",
  "foodCategory",
  "entryNotes"
];

function saveDraft() {
  const draft = {};

  formFields.forEach((id) => {
    draft[id] = $(id).value;
  });

  sessionStorage.setItem("saveori_draft", JSON.stringify(draft));

  $("draftStatus").textContent =
    `Draft saved automatically at ${new Date().toLocaleTimeString()}.`;
}

function restoreDraft() {
  const savedDraft = sessionStorage.getItem("saveori_draft");

  if (!savedDraft) return;

  try {
    const draft = JSON.parse(savedDraft);

    formFields.forEach((id) => {
      if (draft[id] !== undefined) {
        $(id).value = draft[id];
      }
    });

    $("draftStatus").textContent = "Previous unfinished draft restored.";
  } catch {
    sessionStorage.removeItem("saveori_draft");
  }
}

formFields.forEach((id) => {
  $(id).addEventListener("input", saveDraft);
  $(id).addEventListener("change", saveDraft);
});

setInterval(saveDraft, CONFIG.autosaveInterval);

/* =========================================
   6. SAVE OBSERVATION
========================================= */

$("entryForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = $("entryTitle").value.trim();
  const amount = Number($("wasteAmount").value);
  const category = $("foodCategory").value;
  const notes = $("entryNotes").value.trim();

  if (!title || !category || !Number.isFinite(amount) || amount < 0) {
    alert("Please enter a valid title, quantity and category.");
    return;
  }

  const record = {
    title,
    amount,
    category,
    notes,
    timestamp: new Date().toISOString(),
    latitude: currentLocation?.latitude ?? null,
    longitude: currentLocation?.longitude ?? null,
    locationAccuracy: currentLocation?.accuracy ?? null
  };

  try {
    await addObservation(record);

    incrementSessionCount();
    sessionStorage.removeItem("saveori_draft");

    $("entryForm").reset();
    $("draftStatus").textContent = "Observation saved successfully.";

    currentLocation = null;
    $("locationStatus").textContent = "Location not captured yet.";
    $("locationAccuracy").textContent = "Coordinates will appear here.";

    await refreshRecords();
  } catch (error) {
    console.error("Could not save observation:", error);
    alert("The observation could not be saved. Please try again.");
  }
});

$("clearDraft").addEventListener("click", () => {
  sessionStorage.removeItem("saveori_draft");
  $("draftStatus").textContent = "Draft cleared.";
  currentLocation = null;
  $("locationStatus").textContent = "Location not captured yet.";
  $("locationAccuracy").textContent = "Coordinates will appear here.";
});

/* =========================================
   7. DISPLAY AND FILTER RECORDS
========================================= */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

async function refreshRecords() {
  observations = await getAllObservations();

  observations.sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  renderRecords();
  updateStatistics();
  drawChart();
}

function renderRecords() {
  const filter = $("categoryFilter").value;

  const filtered = filter === "all"
    ? observations
    : observations.filter((item) => item.category === filter);

  const container = $("recordsList");

  if (!filtered.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⌁</span>
        <strong>No observations found</strong>
        <p>Try another category or add a new observation.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.slice(0, 100).map((record) => `
    <article class="record-item">
      <div class="record-main">
        <strong>${escapeHTML(record.title)}</strong>
        <small>
          ${escapeHTML(record.category)} ·
          ${new Date(record.timestamp).toLocaleString()}
        </small>
        <small>
          ${record.latitude !== null
            ? `Location: ${Number(record.latitude).toFixed(4)}, ${Number(record.longitude).toFixed(4)}`
            : "Location not recorded"}
        </small>
      </div>

      <div class="record-meta">
        <span class="record-amount">
          ${Number(record.amount).toFixed(2)} kg
        </span>
        <button class="record-delete" type="button"
          data-delete="${record.id}" aria-label="Delete observation">
          Delete
        </button>
      </div>
    </article>
  `).join("");
}

$("recordsList").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;

  const id = button.dataset.delete;

  if (!confirm("Delete this observation permanently?")) return;

  try {
    await deleteObservation(id);
    await refreshRecords();
  } catch (error) {
    console.error(error);
    alert("Could not delete this observation.");
  }
});

$("categoryFilter").addEventListener("change", renderRecords);

function updateStatistics() {
  const total = observations.length;

  const totalWaste = observations.reduce(
    (sum, record) => sum + Number(record.amount || 0),
    0
  );

  const locations = observations.filter(
    (record) => record.latitude !== null &&
      record.latitude !== undefined
  ).length;

  $("totalEntries").textContent = total.toLocaleString();
  $("totalWaste").innerHTML =
    `${totalWaste.toFixed(2)} <small>kg</small>`;
  $("locationCount").textContent = locations.toLocaleString();
}

/* =========================================
   8. SYNTHETIC DATA - 7,700 RECORDS
========================================= */

$("generateData").addEventListener("click", async () => {
  const confirmed = confirm(
    "Generate 7,700 synthetic food-waste observations? " +
    "Existing observations will be retained."
  );

  if (!confirmed) return;

  const button = $("generateData");
  button.disabled = true;

  const categories = [
    "Vegetables",
    "Fruits",
    "Grains",
    "Dairy",
    "Prepared food",
    "Other"
  ];

  const titles = [
    "Kitchen stock check",
    "Daily food preparation",
    "Cafeteria leftover check",
    "Storage inspection",
    "Ingredient wastage report",
    "Closing inventory check"
  ];

  const transaction = database.transaction(
    CONFIG.storeName,
    "readwrite"
  );

  const store = transaction.objectStore(CONFIG.storeName);
  const now = Date.now();

  try {
    for (let i = 0; i < CONFIG.testRecordCount; i++) {
      const amount = Number((Math.random() * 8 + 0.2).toFixed(2));

      store.add({
        title: `${titles[i % titles.length]} #${i + 1}`,
        amount,
        category: categories[i % categories.length],
        notes: "Synthetic test record generated for R277 analysis.",
        timestamp: new Date(now - i * 60000).toISOString(),
        latitude: null,
        longitude: null,
        locationAccuracy: null,
        synthetic: true
      });

      if (i % 500 === 0) {
        $("draftStatus").textContent =
          `Preparing sample records: ${i.toLocaleString()} / 7,700`;
      }
    }

    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });

    $("draftStatus").textContent =
      "7,700 synthetic observations added successfully.";

    await refreshRecords();
  } catch (error) {
    console.error("Test data generation failed:", error);
    alert("Could not generate all sample records.");
  } finally {
    button.disabled = false;
  }
});

/* =========================================
   9. WEB WORKER
========================================= */

function startWorker() {
  if (!("Worker" in window)) {
    $("workerStatus").textContent = "Web Workers unsupported";
    return;
  }

  worker = new Worker("./worker.js");

  worker.addEventListener("message", (event) => {
    const message = event.data;

    if (message.type === "progress") {
      $("progressArea").hidden = false;
      $("analysisProgress").value = message.percent;
      $("progressPercent").textContent = `${message.percent}%`;
      $("progressText").textContent =
        `Analysing ${message.processed.toLocaleString()} records...`;
    }

    if (message.type === "complete") {
      $("progressArea").hidden = true;
      $("workerStatus").textContent = "Analysis complete";
      $("analysisTime").textContent =
        `${message.duration.toFixed(2)} ms`;

      $("analysisResult").textContent =
        `Processed ${message.count.toLocaleString()} records. ` +
        `Average: ${message.average.toFixed(2)} kg. ` +
        `Maximum: ${message.maximum.toFixed(2)} kg. ` +
        `Minimum: ${message.minimum.toFixed(2)} kg.`;

      drawChart(message.movingAverage);
    }

    if (message.type === "cancelled") {
      $("progressArea").hidden = true;
      $("workerStatus").textContent = "Analysis cancelled";
    }

    if (message.type === "error") {
      $("workerStatus").textContent = "Analysis error";
      $("analysisResult").textContent = message.message;
      $("progressArea").hidden = true;
    }
  });

  worker.addEventListener("error", (error) => {
    console.error("Worker error:", error);
    $("workerStatus").textContent = "Worker error";
  });
}

async function runAnalysis() {
  if (!observations.length) {
    $("analysisResult").textContent =
      "Add observations or generate test data before running analysis.";
    return;
  }

  analysisCancelled = false;
  currentAnalysisId += 1;

  const amounts = [...observations]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .map((record) => Number(record.amount));

  $("progressArea").hidden = false;
  $("analysisProgress").value = 0;
  $("progressPercent").textContent = "0%";

  const useMainThread = $("mainThreadToggle").checked;

  if (useMainThread) {
    $("workerStatus").textContent = "Running on main thread";
    runMainThreadAnalysis(amounts);
    return;
  }

  if (!worker) startWorker();

  if (!worker) return;

  $("workerStatus").textContent = "Running in Web Worker";

  worker.postMessage({
    type: "analyze",
    id: currentAnalysisId,
    values: amounts,
    windowSize: CONFIG.rollingWindow
  });
}

function runMainThreadAnalysis(values) {
  const start = performance.now();

  const movingAverage = [];

  for (let i = 0; i < values.length; i++) {
    if (analysisCancelled) return;

    const startIndex = Math.max(
      0,
      i - CONFIG.rollingWindow + 1
    );

    const window = values.slice(startIndex, i + 1);

    movingAverage.push(
      window.reduce((sum, value) => sum + value, 0) / window.length
    );
  }

  const duration = performance.now() - start;

  const result = {
    count: values.length,
    average: values.reduce((sum, value) => sum + value, 0) /
      values.length,
    maximum: Math.max(...values),
    minimum: Math.min(...values),
    movingAverage
  };

  $("progressArea").hidden = true;
  $("workerStatus").textContent = "Main-thread analysis complete";
  $("analysisTime").textContent = `${duration.toFixed(2)} ms`;

  $("analysisResult").textContent =
    `Processed ${result.count.toLocaleString()} records. ` +
    `Average: ${result.average.toFixed(2)} kg. ` +
    `Maximum: ${result.maximum.toFixed(2)} kg. ` +
    `Minimum: ${result.minimum.toFixed(2)} kg.`;

  drawChart(result.movingAverage);
}

$("runAnalysis").addEventListener("click", runAnalysis);

$("refreshData").addEventListener("click", async () => {
  await refreshRecords();
  await runAnalysis();
});

$("cancelAnalysis").addEventListener("click", () => {
  analysisCancelled = true;

  if (worker) {
    worker.postMessage({ type: "cancel" });
  }

  $("progressArea").hidden = true;
  $("workerStatus").textContent = "Cancellation requested";
});

/* =========================================
   10. CANVAS - LINE CHART
========================================= */

const canvas = $("analysisCanvas");
const ctx = canvas.getContext("2d");

const palettes = {
  forest: { primary: "#477d60", secondary: "#d18a4f" },
  ocean: { primary: "#347c91", secondary: "#d29b4f" },
  sunset: { primary: "#bd7656", secondary: "#728f73" }
};

function drawChart(movingAverage = null) {
  if (!canvas || !ctx) return;

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const width = rect.width;
  const height = rect.height;

  ctx.clearRect(0, 0, width, height);

  const padding = { left: 45, right: 18, top: 20, bottom: 32 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const sorted = [...observations]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const values = sorted.slice(-100).map((item) => Number(item.amount));

  const windowValues = movingAverage
    ? movingAverage.slice(-100)
    : values.map((_, index) => {
        const start = Math.max(0, index - CONFIG.rollingWindow + 1);
        const part = values.slice(start, index + 1);
        return part.reduce((sum, value) => sum + value, 0) / part.length;
      });

  const maxValue = Math.max(5, ...values, ...windowValues);
  const palette = palettes[settings.palette] || palettes.forest;

  // Grid lines and labels.
  ctx.strokeStyle = "#e8eee8";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#89958c";
  ctx.font = "10px DM Sans, sans-serif";

  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartHeight / 4) * i;

    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    const label = (maxValue - (maxValue / 4) * i).toFixed(1);
    ctx.fillText(label, 5, y + 3);
  }

  if (!values.length) {
    ctx.fillStyle = "#89958c";
    ctx.font = "12px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Your food-waste chart will appear here",
      width / 2,
      height / 2
    );
    ctx.textAlign = "left";
    return;
  }

  const x = (index) => padding.left +
    (values.length === 1 ? chartWidth / 2 :
      (index / (values.length - 1)) * chartWidth);

  const y = (value) => padding.top +
    chartHeight - (value / maxValue) * chartHeight;

  // Actual waste line.
  ctx.beginPath();

  values.forEach((value, index) => {
    if (index === 0) ctx.moveTo(x(index), y(value));
    else ctx.lineTo(x(index), y(value));
  });

  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Moving average line.
  ctx.beginPath();

  windowValues.forEach((value, index) => {
    if (index === 0) ctx.moveTo(x(index), y(value));
    else ctx.lineTo(x(index), y(value));
  });

  ctx.strokeStyle = palette.secondary;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // X-axis labels.
  ctx.fillStyle = "#89958c";
  ctx.font = "10px DM Sans, sans-serif";

  const firstDate = sorted[Math.max(0, sorted.length - values.length)]
    ?.timestamp;

  const lastDate = sorted[sorted.length - 1]?.timestamp;

  if (firstDate && lastDate) {
    ctx.fillText(
      new Date(firstDate).toLocaleDateString(),
      padding.left,
      height - 8
    );

    const lastLabel = new Date(lastDate).toLocaleDateString();
    const labelWidth = ctx.measureText(lastLabel).width;

    ctx.fillText(
      lastLabel,
      width - padding.right - labelWidth,
      height - 8
    );
  }
}

window.addEventListener("resize", () => drawChart());

$("exportChart").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "saveori-food-waste-chart.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

/* =========================================
   11. NETWORK STATUS
========================================= */

function updateNetworkStatus() {
  const online = navigator.onLine;

  $("networkBadge").className =
    `status-badge ${online ? "online" : "offline"}`;

  $("networkBadge").innerHTML =
    `<span class="status-dot"></span> ${online ? "Online" : "Offline"}`;

  $("networkText").textContent = online ? "Connected" : "Offline mode";
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);

/* =========================================
   12. SERVICE WORKER
========================================= */

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    $("appStatus").textContent = "Not supported";
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register(
      "./service-worker.js"
    );

    $("appStatus").textContent = "Offline ready";
    console.info("Service Worker registered:", registration.scope);
  } catch (error) {
    console.error("Service Worker registration failed:", error);
    $("appStatus").textContent = "Registration failed";
  }
}

/* =========================================
   13. INITIALISE APPLICATION
========================================= */

async function initialiseApp() {
  $("todayDate").textContent = new Date().toLocaleDateString(
    undefined,
    { day: "numeric", month: "short", year: "numeric" }
  );

  loadSettings();
  updateSessionCount();
  updateNetworkStatus();
  restoreDraft();
  drawChart();

  try {
    database = await openDatabase();
    $("databaseText").textContent = "Connected · v2";

    await refreshRecords();
  } catch (error) {
    console.error("Database initialisation failed:", error);
    $("databaseText").textContent = "Unavailable";
  }

  startWorker();
  registerServiceWorker();
}

initialiseApp();
