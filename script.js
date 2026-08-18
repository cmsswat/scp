const STORAGE_KEY = "scp_parking_v2";
const RATE = 200;
const TOTAL_SPACES = 60;
const USER = "SCP";
const PASS = "1212";

let db = loadDB();
let selectedSpot = null;
let panelOpen = true;
let tableOpen = true;

const typeIcons = {
  "Car": "🚗",
  "Suzuki / Van": "🚐",
  "Bike": "🏍️",
  "Cycle": "🚲",
  "Jeep": "🚙",
  "Pickup": "🛻",
  "Truck": "🚚",
  "Rikshaw": "🛺"
};

const typeClass = {
  "Car": "car",
  "Suzuki / Van": "suzuki",
  "Bike": "bike",
  "Cycle": "cycle",
  "Jeep": "jeep",
  "Pickup": "pickup",
  "Truck": "truck",
  "Rikshaw": "rikshaw"
};

function defaultDB() {
  return { vehicles: [], transactions: [], history: [], nextToken: 1001, closedDates: [] };
}
function loadDB() {
  try {
    return Object.assign(defaultDB(), JSON.parse(localStorage.getItem(STORAGE_KEY)) || {});
  } catch (e) {
    return defaultDB();
  }
}
function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/* ---------- AUTH ---------- */
function login() {
  const u = document.getElementById("loginUser").value.trim();
  const p = document.getElementById("loginPass").value;
  if (u === USER && p === PASS) {
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    renderAll();
  } else {
    document.getElementById("loginError").textContent = "Incorrect username or password.";
  }
}
function logout() {
  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("loginPass").value = "";
}
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !document.getElementById("loginScreen").classList.contains("hidden")) login();
});

/* ---------- CLOCK ---------- */
function updateClock() {
  const d = new Date();
  document.getElementById("liveClock").textContent = d.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "medium"
  });
}
setInterval(updateClock, 1000);
updateClock();

/* ---------- PANEL TOGGLE ---------- */
function toggleSidePanel() {
  panelOpen = !panelOpen;
  const panel = document.getElementById("sidePanel");
  const icon = document.getElementById("toggleIcon");
  if (panelOpen) {
    panel.classList.remove("closed");
    panel.classList.add("open");
    icon.textContent = "☰";
  } else {
    panel.classList.add("closed");
    panel.classList.remove("open");
    icon.textContent = "☰";
  }
}

function toggleTable() {
  tableOpen = !tableOpen;
  const body = document.getElementById("tableBody");
  const toggle = document.getElementById("tableToggle");
  if (tableOpen) {
    body.classList.remove("collapsed");
    toggle.textContent = "▼";
  } else {
    body.classList.add("collapsed");
    toggle.textContent = "▲";
  }
}

/* ---------- VEHICLE PREVIEW ---------- */
function updateVehiclePreview() {
  const type = document.getElementById("vehicleType").value;
  const icon = typeIcons[type] || "🚗";
  const cls = typeClass[type] || "car";
  const box = document.getElementById("vehiclePreview");
  box.innerHTML = `<span class="preview-icon">${icon}</span><span class="preview-label">${type}</span>`;
  box.style.background = getPreviewBg(cls);
}

function getPreviewBg(cls) {
  const map = {
    car: "linear-gradient(135deg,#dbeafe,#bfdbfe)",
    suzuki: "linear-gradient(135deg,#ede9fe,#ddd6fe)",
    bike: "linear-gradient(135deg,#fef3c7,#fde68a)",
    cycle: "linear-gradient(135deg,#d1fae5,#a7f3d0)",
    jeep: "linear-gradient(135deg,#fee2e2,#fecaca)",
    pickup: "linear-gradient(135deg,#cffafe,#a5f3fc)",
    truck: "linear-gradient(135deg,#e2e8f0,#cbd5e1)",
    rikshaw: "linear-gradient(135deg,#fce7f3,#fbcfe8)"
  };
  return map[cls] || map.car;
}

/* ---------- SPOTS LAYOUT (matches mockup) ----------
   North:  N-01 … N-10   (top row)
   Center: C-01 … C-20   (two rows of 10)
   South:  S-01 … S-10   (bottom row)
   West:   W-01 … W-10   (left column)
   East:   E-01 … E-10   (right column)
*/
function spotList() {
  const list = [];
  for (let i = 1; i <= 10; i++) list.push("N-" + String(i).padStart(2, "0"));
  for (let i = 1; i <= 20; i++) list.push("C-" + String(i).padStart(2, "0"));
  for (let i = 1; i <= 10; i++) list.push("S-" + String(i).padStart(2, "0"));
  for (let i = 1; i <= 10; i++) list.push("W-" + String(i).padStart(2, "0"));
  for (let i = 1; i <= 10; i++) list.push("E-" + String(i).padStart(2, "0"));
  return list;
}

function availableSpots() {
  const used = new Set(db.vehicles.map(v => v.spot));
  return spotList().filter(s => !used.has(s));
}

function createSpots() {
  const layer = document.getElementById("spotsLayer");
  layer.innerHTML = "";
  const spots = spotList();

  spots.forEach((spot, idx) => {
    let x, y, w = 8.2, h = 78;
    // North N-01 to N-10  (top)
    if (idx < 10) {
      x = 8 + idx * 8.5;
      y = 9;
    }
    // Center C-01..C-10 top row of center
    else if (idx < 20) {
      x = 14 + (idx - 10) * 7.2;
      y = 32;
      w = 6.8;
    }
    // Center C-11..C-20 bottom row of center
    else if (idx < 30) {
      x = 14 + (idx - 20) * 7.2;
      y = 48;
      w = 6.8;
    }
    // South S-01 to S-10
    else if (idx < 40) {
      x = 8 + (idx - 30) * 8.5;
      y = 72;
    }
    // West W-01 to W-10 (left, vertical)
    else if (idx < 50) {
      x = 1.5;
      y = 12 + (idx - 40) * 7.2;
      w = 7;
      h = 58;
    }
    // East E-01 to E-10 (right, vertical)
    else {
      x = 91;
      y = 12 + (idx - 50) * 7.2;
      w = 7;
      h = 58;
    }

    const v = db.vehicles.find(x => x.spot === spot);
    const el = document.createElement("div");
    el.className = "spot " + (v ? "occupied" : "available");
    if (selectedSpot === spot) el.classList.add("selected");
    el.style.left = x + "%";
    el.style.top = y + "%";
    el.style.width = w + "%";
    el.style.height = h + "px";

    const icon = v ? (typeIcons[v.type] || "🚗") : "+";
    const avatarCls = v ? (typeClass[v.type] || "car") : "";

    el.innerHTML = `
      <span class="spot-number">${spot}</span>
      ${v
        ? `<div class="vehicle-avatar ${avatarCls}">${icon}</div>
           <div class="tooltip">
             <b>${escapeHtml(v.vehicleNumber)}</b>
             <span>👤 ${escapeHtml(v.owner)}</span>
             <span>🚘 ${escapeHtml(v.type)}</span>
             <span>🎫 ${v.token}</span>
             <span>🕐 ${formatDateTime(v.entry)}</span>
             <span>💰 Due: Rs. ${calculateCurrentCharge(v)}</span>
           </div>`
        : `<span class="empty-icon">+</span>`
      }`;

    el.onclick = () => {
      if (v) showVehicle(v.token);
      else selectSpot(spot);
    };
    layer.appendChild(el);
  });
}

function selectSpot(spot) {
  selectedSpot = spot;
  document.getElementById("spotSelect").value = spot;
  createSpots(); // refresh selection highlight
}

function refreshSpotSelect() {
  const sel = document.getElementById("spotSelect");
  const current = sel.value;
  sel.innerHTML = '<option value="">Select available spot</option>';
  availableSpots().forEach(s => {
    sel.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
  });
  if (availableSpots().includes(current)) sel.value = current;
  else if (selectedSpot && availableSpots().includes(selectedSpot)) {
    sel.value = selectedSpot;
  }
}

/* ---------- CHARGES ---------- */
function calculatePeriods(entry) {
  const start = new Date(entry);
  const now = new Date();
  if (now < start) return 1;
  const midnightStart = new Date(start);
  midnightStart.setHours(0, 0, 0, 0);
  const midnightNow = new Date(now);
  midnightNow.setHours(0, 0, 0, 0);
  const crossed = Math.floor((midnightNow - midnightStart) / 86400000);
  return crossed + 1;
}
function calculateCurrentCharge(v) {
  return calculatePeriods(v.entry) * RATE;
}

/* ---------- PARK ---------- */
function parkVehicle() {
  const type = document.getElementById("vehicleType").value;
  const vehicleNumber = document.getElementById("vehicleNumber").value.trim().toUpperCase();
  const owner = document.getElementById("ownerName").value.trim();
  const cnic = document.getElementById("cnic").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const spot = document.getElementById("spotSelect").value;
  const received = Number(document.getElementById("amountReceived").value) || 0;
  const note = document.getElementById("entryNote").value.trim();

  if (!vehicleNumber || !owner || !spot) {
    alert("Please enter Vehicle Number, Owner Name and select a parking spot.");
    return;
  }
  if (db.vehicles.some(v => v.vehicleNumber === vehicleNumber)) {
    alert("This vehicle is already parked.");
    return;
  }
  if (!availableSpots().includes(spot)) {
    alert("That parking spot is no longer available.");
    renderAll();
    return;
  }

  const now = new Date().toISOString();
  const v = {
    token: "SCP-" + db.nextToken++,
    vehicleNumber,
    owner,
    cnic,
    phone,
    type,
    spot,
    entry: now,
    received,
    note,
    entryDate: localDateKey(new Date(now))
  };
  db.vehicles.push(v);
  if (received > 0) {
    db.transactions.push({ date: now, type: "RECEIVED", token: v.token, amount: received });
  }
  selectedSpot = null;
  saveDB();
  renderAll();
  printToken(v, false);
  resetEntry();
}

function resetEntry() {
  ["vehicleNumber", "ownerName", "cnic", "phone", "entryNote"].forEach(id => {
    document.getElementById(id).value = "";
  });
  document.getElementById("amountReceived").value = 200;
  document.getElementById("spotSelect").value = "";
  document.getElementById("vehicleType").value = "Car";
  selectedSpot = null;
  updateVehiclePreview();
  createSpots();
}

/* ---------- CHECKOUT ---------- */
function findCheckout() {
  const q = document.getElementById("checkoutSearch").value.trim().toUpperCase();
  const v = db.vehicles.find(x => x.token.toUpperCase() === q || x.vehicleNumber.toUpperCase() === q);
  const box = document.getElementById("checkoutResult");
  if (!v) {
    box.innerHTML = "<b>No parked vehicle found.</b>";
    return;
  }
  const total = calculateCurrentCharge(v);
  const due = Math.max(0, total - v.received);
  box.innerHTML = `
    <div class="checkout-card">
      <h4>🎫 ${escapeHtml(v.token)} — ${escapeHtml(v.spot)}</h4>
      <b>${escapeHtml(v.vehicleNumber)}</b> • ${escapeHtml(v.type)}<br>
      Owner: ${escapeHtml(v.owner)}<br>
      Entry: ${formatDateTime(v.entry)}<br>
      Total Charge: <b>Rs. ${total}</b><br>
      Already Received: <b>Rs. ${v.received}</b><br>
      <div class="checkout-total">Balance Due: Rs. ${due}</div>
      <label>Checkout Payment Received</label>
      <input id="checkoutPayment" type="number" min="0" value="${due}">
      <button class="btn primary full" onclick="checkoutVehicle('${v.token}')">CHECKOUT & CLEAR SPACE</button>
    </div>`;
}

function checkoutVehicle(token) {
  const v = db.vehicles.find(x => x.token === token);
  if (!v) return;
  const total = calculateCurrentCharge(v);
  const due = Math.max(0, total - v.received);
  const payment = Number(document.getElementById("checkoutPayment").value) || 0;
  if (payment < due && !confirm("Payment is less than the due amount. Continue with partial payment?")) return;
  if (payment > 0) {
    db.transactions.push({
      date: new Date().toISOString(),
      type: "RECEIVED",
      token: v.token,
      amount: payment
    });
  }
  v.finalCharge = total;
  v.checkout = new Date().toISOString();
  v.checkoutPayment = payment;
  const idx = db.vehicles.indexOf(v);
  db.vehicles.splice(idx, 1);
  saveDB();
  renderAll();
  document.getElementById("checkoutResult").innerHTML =
    "<b>✅ Checkout completed.</b> Parking space is now available.";
}

/* ---------- VEHICLE DETAIL ---------- */
function showVehicle(token) {
  const v = db.vehicles.find(x => x.token === token);
  if (!v) return;
  const total = calculateCurrentCharge(v);
  const due = Math.max(0, total - v.received);
  openModal(`
    <h2>🚗 Vehicle Information</h2>
    <div class="summary-grid">
      ${item("Token", v.token)}
      ${item("Parking Spot", v.spot)}
      ${item("Vehicle Number", v.vehicleNumber)}
      ${item("Vehicle Type", v.type)}
      ${item("Owner Name", v.owner)}
      ${item("CNIC", v.cnic || "—")}
      ${item("Phone", v.phone || "—")}
      ${item("Entry Time", formatDateTime(v.entry))}
      ${item("Parking Periods", calculatePeriods(v.entry))}
      ${item("Total Charge", "Rs. " + total)}
      ${item("Received", "Rs. " + v.received)}
      ${item("Current Due", "Rs. " + due)}
    </div>
    <button class="btn orange full" style="margin-top:14px"
      onclick="printToken(db.vehicles.find(x=>x.token==='${v.token}'),false)">
      PRINT TOKEN COPY
    </button>
  `);
}
function item(a, b) {
  return `<div class="summary-item"><small>${a}</small><b>${escapeHtml(String(b))}</b></div>`;
}

/* ---------- DAILY CLOSING ---------- */
function showClosing() {
  const today = localDateKey(new Date());
  const tx = db.transactions.filter(t => localDateKey(new Date(t.date)) === today);
  const cash = tx.reduce((s, t) => s + t.amount, 0);
  const parkedToday = db.vehicles.filter(v => v.entryDate === today).length;
  const outstanding = db.vehicles.reduce(
    (s, v) => s + Math.max(0, calculateCurrentCharge(v) - v.received),
    0
  );
  openModal(`
    <h2>📊 Daily Closing — ${today}</h2>
    <div class="summary-grid">
      ${item("Parking Day", "10:00 AM → 12:00 AM")}
      ${item("Vehicles Entered Today", parkedToday)}
      ${item("Cash Received Today", "Rs. " + cash)}
      ${item("Currently Parked", db.vehicles.length)}
      ${item("Outstanding", "Rs. " + outstanding)}
      ${item("Available Spaces", availableSpots().length)}
    </div>
    <p style="margin:14px 0;font-size:13px;color:#64748b">
      <b>Important:</b> Closing the day records today's cash. Vehicles still parked remain active
      and will continue accumulating Rs. 200 for each new midnight-crossed parking period.
    </p>
    <button class="btn dark full" onclick="closeDay('${today}')">CONFIRM & CLOSE TODAY</button>
    <button class="btn secondary full" style="margin-top:8px" onclick="printClosing('${today}')">PRINT DAILY REPORT</button>
  `);
}

function closeDay(date) {
  if (db.closedDates.includes(date)) {
    alert("This day is already closed.");
    return;
  }
  const cash = db.transactions
    .filter(t => localDateKey(new Date(t.date)) === date)
    .reduce((s, t) => s + t.amount, 0);
  const vehicles = db.vehicles.filter(v => v.entryDate === date).length;
  const outstanding = db.vehicles.reduce(
    (s, v) => s + Math.max(0, calculateCurrentCharge(v) - v.received),
    0
  );
  db.history.unshift({
    date,
    vehicles,
    cash,
    outstanding,
    closed: new Date().toISOString()
  });
  db.closedDates.push(date);
  saveDB();
  closeModal();
  renderAll();
  alert("Day closed successfully. Today's cash: Rs. " + cash);
}

function printClosing(date) {
  const cash = db.transactions
    .filter(t => localDateKey(new Date(t.date)) === date)
    .reduce((s, t) => s + t.amount, 0);
  const outstanding = db.vehicles.reduce(
    (s, v) => s + Math.max(0, calculateCurrentCharge(v) - v.received),
    0
  );
  const html = `<html><head><title>Daily Closing</title>
    <style>body{font-family:Arial;padding:30px}h1{text-align:center}
    .box{padding:12px;border:1px solid #999;margin:8px 0}</style></head>
    <body>
      <h1>SWAT CAR PARKING</h1>
      <p style="text-align:center">Qambar City Center, Mingora Swat</p>
      <div class="box">Date: ${date}</div>
      <div class="box">Parking Day: 10:00 AM → 12:00 AM</div>
      <div class="box"><b>Today's Cash: Rs. ${cash}</b></div>
      <div class="box">Outstanding: Rs. ${outstanding}</div>
      <p>Submitted by: M. Siraj, Babar Iqbal, Zaryab Hussain</p>
      <script>window.print()<\/script>
    </body></html>`;
  const w = window.open("", "_blank", "width=600,height=700");
  w.document.write(html);
  w.document.close();
}

/* ---------- TOKEN PRINT ---------- */
function printToken(v, auto = true) {
  const total = calculateCurrentCharge(v);
  const due = Math.max(0, total - v.received);
  const html = `<html><head><title>${v.token}</title>
    <style>
      body{font-family:Arial;margin:0;padding:20px}
      .token{width:360px;margin:auto;border:2px dashed #222;padding:16px}
      .center{text-align:center}
      .row{display:flex;justify-content:space-between;margin:7px 0;border-bottom:1px dotted #bbb;padding-bottom:4px}
      .big{font-size:20px;font-weight:bold}
      .note{text-align:center;font-size:11px;margin-top:12px}
    </style></head><body>
    <div class="token">
      <div class="center" style="font-size:28px">🅿️</div>
      <h2 class="center">SWAT CAR PARKING</h2>
      <div class="center">Qambar City Center, Mingora Swat</div>
      <hr>
      <div class="row"><b>Token</b><b>${v.token}</b></div>
      <div class="row"><span>Vehicle</span><b>${escapeHtml(v.vehicleNumber)}</b></div>
      <div class="row"><span>Type</span><span>${escapeHtml(v.type)}</span></div>
      <div class="row"><span>Owner</span><span>${escapeHtml(v.owner)}</span></div>
      <div class="row"><span>Spot</span><b>${v.spot}</b></div>
      <div class="row"><span>Entry</span><span>${formatDateTime(v.entry)}</span></div>
      <div class="row"><span>Charge</span><b>Rs. ${total}</b></div>
      <div class="row"><span>Received</span><b>Rs. ${v.received}</b></div>
      <div class="row big"><span>Due</span><b>Rs. ${due}</b></div>
      <p class="note">Parking rate: Rs. 200 per 24-hour parking period.<br>
      Additional Rs. 200 is charged when a new midnight period is crossed.<br>
      Keep this token for checkout.</p>
      <p class="note">Submitted by: M. Siraj, Babar Iqbal, Zaryab Hussain</p>
    </div>
    <script>${auto ? "window.print();" : ""}<\/script>
    </body></html>`;
  const w = window.open("", "_blank", "width=480,height=700");
  w.document.write(html);
  w.document.close();
}

/* ---------- BACKUP ---------- */
function exportBackup() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "swat_car_parking_backup_" + localDateKey(new Date()) + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- RENDER ---------- */
function renderAll() {
  createSpots();
  refreshSpotSelect();
  renderStats();
  renderTable();
}

function renderStats() {
  const occupied = db.vehicles.length;
  const today = localDateKey(new Date());
  const cash = db.transactions
    .filter(t => localDateKey(new Date(t.date)) === today)
    .reduce((s, t) => s + t.amount, 0);
  const vehicles = db.vehicles.filter(v => v.entryDate === today).length;
  const due = db.vehicles.reduce(
    (s, v) => s + Math.max(0, calculateCurrentCharge(v) - v.received),
    0
  );
  document.getElementById("totalSpaces").textContent = TOTAL_SPACES;
  document.getElementById("availableSpaces").textContent = TOTAL_SPACES - occupied;
  document.getElementById("occupiedSpaces").textContent = occupied;
  document.getElementById("todayCash").textContent = "Rs. " + cash;
  document.getElementById("todayVehicles").textContent = vehicles;
  document.getElementById("outstanding").textContent = "Rs. " + due;
}

function renderTable() {
  const tb = document.getElementById("parkedTable");
  document.getElementById("tableCount").textContent = `(${db.vehicles.length})`;
  if (!db.vehicles.length) {
    tb.innerHTML =
      '<tr><td colspan="9" style="text-align:center;padding:25px;color:#64748b">No vehicles are currently parked.</td></tr>';
    return;
  }
  tb.innerHTML = db.vehicles
    .map(v => {
      const total = calculateCurrentCharge(v);
      const due = Math.max(0, total - v.received);
      const icon = typeIcons[v.type] || "";
      return `<tr onclick="showVehicle('${v.token}')">
        <td><b>${v.token}</b></td>
        <td>${v.spot}</td>
        <td>${escapeHtml(v.vehicleNumber)}</td>
        <td>${icon} ${escapeHtml(v.type)}</td>
        <td>${escapeHtml(v.owner)}</td>
        <td>${formatDateTime(v.entry)}</td>
        <td>Rs. ${v.received}</td>
        <td>Rs. ${due}</td>
        <td><button class="small-btn red" onclick="event.stopPropagation();quickCheckout('${v.token}')">Checkout</button></td>
      </tr>`;
    })
    .join("");
}

function quickCheckout(token) {
  document.getElementById("checkoutSearch").value = token;
  findCheckout();
  if (!panelOpen) toggleSidePanel();
  // scroll panel to checkout
  setTimeout(() => {
    document.getElementById("checkoutSearch").scrollIntoView({ behavior: "smooth", block: "center" });
  }, 100);
}

/* ---------- MODAL ---------- */
function openModal(content) {
  document.getElementById("modalContent").innerHTML = content;
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}
document.getElementById("modal").addEventListener("click", e => {
  if (e.target.id === "modal") closeModal();
});

/* ---------- HELPERS ---------- */
function localDateKey(d) {
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}
function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-PK", { dateStyle: "short", timeStyle: "short" });
}
function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m])
  );
}

/* init preview */
updateVehiclePreview();
