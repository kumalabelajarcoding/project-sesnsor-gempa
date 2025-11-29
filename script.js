const statusBadge = document.getElementById("status-badge");
const magL1El = document.getElementById("mag-l1");
const magL2El = document.getElementById("mag-l2");
const magAvgEl = document.getElementById("mag-avg");
const lastUpdateEl = document.getElementById("last-update");
const logBody = document.getElementById("log-body");
const clearLogBtn = document.getElementById("clear-log");
const espUrlInput = document.getElementById("esp-url");
const intervalInput = document.getElementById("interval");
const applyBtn = document.getElementById("apply");
const errorMessageEl = document.getElementById("error-message");

let pollInterval = null;

function setStatus(level) {
  statusBadge.classList.remove(
    "level-none",
    "level-kecil",
    "level-sedang",
    "level-besar",
    "level-darurat"
  );

  let text = "TIDAK ADA GEMPA";
  let cls = "level-none";

  const upper = (level || "").toString().toUpperCase();

  if (upper === "KECIL") {
    text = "GEMPA KECIL";
    cls = "level-kecil";
  } else if (upper === "SEDANG") {
    text = "GEMPA SEDANG";
    cls = "level-sedang";
  } else if (upper === "BESAR") {
    text = "GEMPA BESAR";
    cls = "level-besar";
  } else if (upper === "DARURAT") {
    text = "DARURAT GEMPA";
    cls = "level-darurat";
  }

  statusBadge.textContent = text;
  statusBadge.classList.add(cls);
}

function addLogRow(magL1, magL2, magAvg, level) {
  const tr = document.createElement("tr");
  const now = new Date();
  const timeStr = now.toLocaleTimeString("id-ID", { hour12: false });

  tr.innerHTML = `
    <td>${timeStr}</td>
    <td>${magL1.toFixed(3)}</td>
    <td>${magL2.toFixed(3)}</td>
    <td>${magAvg.toFixed(3)}</td>
    <td>${level}</td>
  `;

  logBody.prepend(tr);

  // batasi log max 50 baris
  while (logBody.rows.length > 50) {
    logBody.deleteRow(logBody.rows.length - 1);
  }
}

async function fetchData() {
  const url = espUrlInput.value.trim();
  if (!url) return;

  try {
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();

    const magL1 = Number(data.mag_l1 || 0);
    const magL2 = Number(data.mag_l2 || 0);
    const magAvg = Number(data.mag_avg || (magL1 + magL2) / 2);
    const level = data.level || "";

    magL1El.textContent = magL1.toFixed(3);
    magL2El.textContent = magL2.toFixed(3);
    magAvgEl.textContent = magAvg.toFixed(3);

    setStatus(level);
    addLogRow(
      magL1,
      magL2,
      magAvg,
      (level || "-").toString().toUpperCase()
    );

    lastUpdateEl.textContent = new Date().toLocaleTimeString("id-ID", {
      hour12: false,
    });

    errorMessageEl.textContent = "";
  } catch (err) {
    console.error(err);
    errorMessageEl.textContent =
      "Gagal mengambil data dari ESP32: " + (err.message || err);
  }
}

function applySettings() {
  const intervalMs = Number(intervalInput.value) || 1000;
  if (pollInterval) clearInterval(pollInterval);
  pollInterval = setInterval(fetchData, intervalMs);
  fetchData();
}

applyBtn.addEventListener("click", applySettings);
clearLogBtn.addEventListener("click", () => {
  logBody.innerHTML = "";
});

// Mulai otomatis saat halaman dibuka
window.addEventListener("load", () => {
  applySettings();
});
