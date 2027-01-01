// ============================================
//  Настройки: укажите здесь свои данные
// ============================================
const BOT_TOKEN = "9243314537:AAEVzHvCyX_EFYcRHiSpiL31Tlf19gQ-b5Y";   // напр.: "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
const CHAT_IDS  = ["6737441462", "5111211792"];  // ID двух пользователей

// Допустимые буквы для имён, фамилий и цвета: кириллица, грузинский, латиница
const LETTERS = "\\u0400-\\u04FF\\u10A0-\\u10FFA-Za-z";

// ---------- Заполнение выпадающих списков с годами ----------
function fillYears(selectId, from, to, placeholder) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = `<option value="">${placeholder}</option>`;
  for (let y = to; y >= from; y--) {
    sel.innerHTML += `<option value="${y}">${y}</option>`;
  }
}
fillYears("birthYear", 1970, 2025, "Выберите год");
fillYears("carYear", 1980, 2030, "Выберите год");

// ---------- Правила проверки ----------
const nameRe = new RegExp(`^[${LETTERS}\\s-]{2,50}$`);
const colorRe = new RegExp(`^[${LETTERS}\\s-]{3,30}$`);

const rules = {
  firstName: {
    test: v => nameRe.test(v),
    msg: "Имя должно содержать от 2 до 50 символов (только буквы)"
  },
  lastName: {
    test: v => nameRe.test(v),
    msg: "Фамилия должна содержать от 2 до 50 символов (только буквы)"
  },
  birthYear: {
    test: v => v !== "" && +v >= 1970 && +v <= 2025,
    msg: "Выберите год рождения"
  },
  phone: {
    test: v => /^(\+?995)?5\d{8}$/.test(v.replace(/[\s()-]/g, "")),
    msg: "Введите корректный номер (напр.: 555 123 456)"
  },
  pickup: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "Укажите место подачи автомобиля (от 3 до 150 символов)"
  },
  dropoff: {
    test: v => v.length >= 3 && v.length <= 150,
    msg: "Укажите место доставки автомобиля (от 3 до 150 символов)"
  },
  comment: {
    test: v => v.length <= 500,
    msg: "Комментарий не должен превышать 500 символов"
  },
  carModel: {
    test: v => v.length >= 2 && v.length <= 60,
    msg: "Марка и модель должны содержать от 2 до 60 символов"
  },
  carYear: {
    test: v => v !== "" && +v >= 1980 && +v <= 2030,
    msg: "Выберите год выпуска"
  },
  carColor: {
    test: v => colorRe.test(v),
    msg: "Цвет должен содержать от 3 до 30 символов (только буквы)"
  },
  plate: {
    test: v => /^[A-Za-z0-9]{2,3}[- ]?[0-9]{2,3}[- ]?[A-Za-z0-9]{2,3}$/.test(v.trim()),
    msg: "Введите корректный номер (напр.: AA-123-BB)"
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

// ---------- Счётчик комментария ----------
const commentEl = document.getElementById("comment");
const commentCount = document.getElementById("commentCount");

function updateCounter() {
  commentCount.textContent = commentEl.value.length;
}
commentEl.addEventListener("input", updateCounter);

// ---------- Вспомогательные функции ----------
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildMessage(data) {
  const now = new Date().toLocaleString("ru-RU");
  return [
    "🚗 <b>Перегон автомобиля</b>",
    "━━━━━━━━━━━━━━━━━━",
    "👤 <b>Личная информация</b>",
    `• Имя: ${escapeHtml(data.firstName)}`,
    `• Фамилия: ${escapeHtml(data.lastName)}`,
    `• Год рождения: ${escapeHtml(data.birthYear)}`,
    `• Телефон: ${escapeHtml(data.phone)}`,
    "",
    "📍 <b>Маршрут</b>",
    `• Место подачи: ${escapeHtml(data.pickup)}`,
    `• Место доставки: ${escapeHtml(data.dropoff)}`,
    `• Комментарий: ${data.comment ? escapeHtml(data.comment) : "—"}`,
    "",
    "🚘 <b>Информация об автомобиле</b>",
    `• Марка/модель: ${escapeHtml(data.carModel)}`,
    `• Год выпуска: ${escapeHtml(data.carYear)}`,
    `• Цвет: ${escapeHtml(data.carColor)}`,
    `• Гос. номер: <code>${escapeHtml(data.plate.toUpperCase())}</code>`,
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
  if (!json.ok) throw new Error(json.description || "Неизвестная ошибка");
  return json;
}

// ---------- Отправка ----------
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
    showStatus("fail", "Пожалуйста, исправьте отмеченные поля");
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
  showStatus("wait", "Отправка...");

  const results = await Promise.allSettled(
    CHAT_IDS.map(chatId => sendToTelegram(chatId, message))
  );

  const failed = results.filter(r => r.status === "rejected");
  if (failed.length === 0) {
    showStatus("ok", "✅ Данные успешно отправлены");
    form.reset();
    fillYears("birthYear", 1970, 2025, "Выберите год");
    fillYears("carYear", 1980, 2030, "Выберите год");
    updateCounter();
  } else {
    const reasons = failed.map(r => r.reason.message).join("; ");
    showStatus("fail", "❌ Не удалось отправить: " + reasons);
  }

  submitBtn.disabled = false;
});
