// ============================================
//  Configuration: enter your data here
// ============================================
const BOT_TOKEN = "9084890427:AAG-borrxuD4PtPkLFVq2aNmZokOMgJpjTI";   // e.g. "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
const CHAT_IDS  = ["6737441462", "5111211792"];  // two user IDs

// ---------- Populate year dropdowns ----------
function fillYears(selectId, from, to, placeholder) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = `<option value="">${placeholder}</option>`;
  for (let y = to; y >= from; y--) {
    sel.innerHTML += `<option value="${y}">${y}</option>`;
  }
}
fillYears("birthYear", 1970, 2025, "Select year");
fillYears("carYear", 1980, 2030, "Select year");

// ---------- Validation rules ----------
const rules = {
  firstName: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{2,50}$/.test(v),
    msg: "First name must be 2–50 characters (letters only)"
  },
  lastName: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{2,50}$/.test(v),
    msg: "Last name must be 2–50 characters (letters only)"
  },
  birthYear: {
    test: v => v !== "" && +v >= 1970 && +v <= 2025,
    msg: "Select your birth year"
  },
  phone: {
    test: v => /^(\+?995)?5\d{8}$/.test(v.replace(/[\s()-]/g, "")),
    msg: "Enter a valid phone number (e.g. 555 123 456)"
  },
  pickup: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "Enter the pickup location (3–150 characters)"
  },
  dropoff: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "Enter the drop-off location (3–150 characters)"
  },
  comment: {
    test: v => v.length <= 500,
    msg: "Comment must not exceed 500 characters"
  },
  carModel: {
    test: v => v.length >= 2 && v.length <= 60,
    msg: "Make and model must be 2–60 characters"
  },
  carYear: {
    test: v => v !== "" && +v >= 1980 && +v <= 2030,
    msg: "Select the production year"
  },
  carColor: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{3,30}$/.test(v),
    msg: "Color must be 3–30 characters (letters only)"
  },
  plate: {
    test: v => /^[A-Za-z0-9]{2,3}[- ]?[0-9]{2,3}[- ]?[A-Za-z0-9]{2,3}$/.test(v.trim()),
    msg: "Enter a valid plate number (e.g. AA-123-BB)"
  }
};

function validateField(id) {
  const el = document.getElementById(id);
  const errBox = el.parentElement.querySelector(".error");
  const ok = rules[id].test(el.value.trim());
  el.classList.toggle("invalid", !ok);
  errBox.textContent = ok ? "" : rules[id].msg;
  return ok;
}

Object.keys(rules).forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("blur", () => validateField(id));
  el.addEventListener("input", () => {
    if (el.classList.contains("invalid")) validateField(id);
  });
});

// ---------- Comment counter ----------
const commentEl = document.getElementById("comment");
const commentCount = document.getElementById("commentCount");

function updateCounter() {
  commentCount.textContent = commentEl.value.length;
}
commentEl.addEventListener("input", updateCounter);

// ---------- Helpers ----------
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildMessage(data) {
  const now = new Date().toLocaleString("ka-GE");
  return [
    "🚗 <b>Vehicle transfer</b>",
    "━━━━━━━━━━━━━━━━━━",
    "👤 <b>Personal information</b>",
    `• First name: ${escapeHtml(data.firstName)}`,
    `• Last name: ${escapeHtml(data.lastName)}`,
    `• Birth year: ${escapeHtml(data.birthYear)}`,
    `• Phone: ${escapeHtml(data.phone)}`,
    "",
    "📍 <b>Route</b>",
    `• Pickup location: ${escapeHtml(data.pickup)}`,
    `• Drop-off location: ${escapeHtml(data.dropoff)}`,
    `• Comment: ${data.comment ? escapeHtml(data.comment) : "—"}`,
    "",
    "🚘 <b>Vehicle information</b>",
    `• Make/model: ${escapeHtml(data.carModel)}`,
    `• Production year: ${escapeHtml(data.carYear)}`,
    `• Color: ${escapeHtml(data.carColor)}`,
    `• Plate number: <code>${escapeHtml(data.plate.toUpperCase())}</code>`,
    "━━━━━━━━━━━━━━━━━━",
    `🕒 ${now}`
  ].join("\n");
}

async function sendToTelegram(chatId, text) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "HTML" })
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.description || "Unknown error");
  return json;
}

// ---------- Submit ----------
const form = document.getElementById("form");
const statusBox = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");

function showStatus(type, text) {
  statusBox.className = "status " + type;
  statusBox.textContent = text;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  let firstInvalid = null;
  Object.keys(rules).forEach(id => {
    const ok = validateField(id);
    if (!ok && !firstInvalid) firstInvalid = id;
  });

  if (firstInvalid) {
    document.getElementById(firstInvalid).focus();
    showStatus("fail", "Please correct the highlighted fields");
    return;
  }

  const data = {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    birthYear: document.getElementById("birthYear").value,
    phone: document.getElementById("phone").value.trim(),
    pickup: document.getElementById("pickup").value.trim(),
    dropoff: document.getElementById("dropoff").value.trim(),
    comment: commentEl.value.trim(),
    carModel: document.getElementById("carModel").value.trim(),
    carYear: document.getElementById("carYear").value,
    carColor: document.getElementById("carColor").value.trim(),
    plate: document.getElementById("plate").value.trim()
  };

  const message = buildMessage(data);

  submitBtn.disabled = true;
  showStatus("wait", "Sending...");

  const results = await Promise.allSettled(
    CHAT_IDS.map(chatId => sendToTelegram(chatId, message))
  );

  const failed = results.filter(r => r.status === "rejected");
  if (failed.length === 0) {
    showStatus("ok", "✅ Data sent successfully");
    form.reset();
    fillYears("birthYear", 1970, 2025, "Select year");
    fillYears("carYear", 1980, 2030, "Select year");
    updateCounter();
  } else {
    const reasons = failed.map(r => r.reason.message).join("; ");
    showStatus("fail", "❌ Sending failed: " + reasons);
  }

  submitBtn.disabled = false;
});
