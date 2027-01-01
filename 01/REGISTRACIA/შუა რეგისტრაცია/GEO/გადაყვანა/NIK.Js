// ============================================
//  კონფიგურაცია: ჩაწერეთ თქვენი მონაცემები აქ
// ============================================
const BOT_TOKEN = "9268957654:AAFtsw8mIQXcfm4aTdAE_3DM7UTwKQPhPc0";   // მაგ: "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
const CHAT_IDS  = ["6737441462", "5111211792"];  // ორი უზერის ID

// ---------- Populate year dropdowns ----------
function fillYears(selectId, from, to, placeholder) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = `<option value="">${placeholder}</option>`;
  for (let y = to; y >= from; y--) {
    sel.innerHTML += `<option value="${y}">${y}</option>`;
  }
}
fillYears("birthYear", 1970, 2025, "აირჩიეთ წელი");
fillYears("carYear", 1980, 2030, "აირჩიეთ წელი");

// ---------- Validation rules ----------
const rules = {
  firstName: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{2,50}$/.test(v),
    msg: "სახელი უნდა იყოს 2-50 სიმბოლო (მხოლოდ ასოები)"
  },
  lastName: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{2,50}$/.test(v),
    msg: "გვარი უნდა იყოს 2-50 სიმბოლო (მხოლოდ ასოები)"
  },
  birthYear: {
    test: v => v !== "" && +v >= 1970 && +v <= 2025,
    msg: "აირჩიეთ დაბადების წელი"
  },
  phone: {
    test: v => /^(\+?995)?5\d{8}$/.test(v.replace(/[\s()-]/g, "")),
    msg: "შეიყვანეთ სწორი ნომერი (მაგ: 555 123 456)"
  },
  pickup: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "მიუთითეთ მანქანის აყვანის ადგილი (3-150 სიმბოლო)"
  },
  dropoff: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "მიუთითეთ მანქანის მიყვანის ადგილი (3-150 სიმბოლო)"
  },
  comment: {
    test: v => v.length <= 500,
    msg: "კომენტარი არ უნდა აღემატებოდეს 500 სიმბოლოს"
  },
  carModel: {
    test: v => v.length >= 2 && v.length <= 60,
    msg: "მარკა და მოდელი უნდა იყოს 2-60 სიმბოლო"
  },
  carYear: {
    test: v => v !== "" && +v >= 1980 && +v <= 2030,
    msg: "აირჩიეთ გამოშვების წელი"
  },
  carColor: {
    test: v => /^[\u10A0-\u10FFA-Za-z\s-]{3,30}$/.test(v),
    msg: "ფერი უნდა იყოს 3-30 სიმბოლო (მხოლოდ ასოები)"
  },
  plate: {
    test: v => /^[A-Za-z0-9]{2,3}[- ]?[0-9]{2,3}[- ]?[A-Za-z0-9]{2,3}$/.test(v.trim()),
    msg: "შეიყვანეთ სწორი ნომერი (მაგ: AA-123-BB)"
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
    "🚗 <b>მანქანის გადაყვანა</b>",
    "━━━━━━━━━━━━━━━━━━",
    "👤 <b>პირადი ინფორმაცია</b>",
    `• სახელი: ${escapeHtml(data.firstName)}`,
    `• გვარი: ${escapeHtml(data.lastName)}`,
    `• დაბადების წელი: ${escapeHtml(data.birthYear)}`,
    `• ტელეფონი: ${escapeHtml(data.phone)}`,
    "",
    "📍 <b>მარშრუტი</b>",
    `• აყვანის ადგილი: ${escapeHtml(data.pickup)}`,
    `• მიყვანის ადგილი: ${escapeHtml(data.dropoff)}`,
    `• კომენტარი: ${data.comment ? escapeHtml(data.comment) : "—"}`,
    "",
    "🚘 <b>მანქანის ინფორმაცია</b>",
    `• მარკა/მოდელი: ${escapeHtml(data.carModel)}`,
    `• გამოშვების წელი: ${escapeHtml(data.carYear)}`,
    `• ფერი: ${escapeHtml(data.carColor)}`,
    `• სახელმწიფო ნომერი: <code>${escapeHtml(data.plate.toUpperCase())}</code>`,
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
  if (!json.ok) throw new Error(json.description || "უცნობი შეცდომა");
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
    showStatus("fail", "გთხოვთ შეასწოროთ მონიშნული ველები");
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
  showStatus("wait", "იგზავნება...");

  const results = await Promise.allSettled(
    CHAT_IDS.map(chatId => sendToTelegram(chatId, message))
  );

  const failed = results.filter(r => r.status === "rejected");
  if (failed.length === 0) {
    showStatus("ok", "✅ მონაცემები წარმატებით გაიგზავნა");
    form.reset();
    fillYears("birthYear", 1970, 2025, "აირჩიეთ წელი");
    fillYears("carYear", 1980, 2030, "აირჩიეთ წელი");
    updateCounter();
  } else {
    const reasons = failed.map(r => r.reason.message).join("; ");
    showStatus("fail", "❌ გაგზავნა ვერ მოხერხდა: " + reasons);
  }

  submitBtn.disabled = false;
});