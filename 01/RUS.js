/* =====================================================================
   script.js — вся логика сайта TURBO

   Структура (сверху вниз):
   1. Данные: эксперты, отзывы, FAQ
   2. Функции отрисовки: вставляют карточки в HTML
   3. Меню (burger, мобильное)
   4. Выпадающий список языка
   5. FAQ аккордеон
   6. Тень шапки при прокрутке
   7. Изображения
   8. Запуск (DOMContentLoaded)

   Чтобы добавить нового эксперта, отзыв или вопрос,
   просто добавьте объект в соответствующий массив.
   ===================================================================== */


/* ---------- 1. Данные ---------- */

// Автоассистенты
const experts = [
  { name: "Давид Шония", count: "500+" },
  { name: "Ираклий Модебадзе", count: "300+" },
  { name: "Сосо Гелашвили", count: "300+" },
];

// Отзывы: это примеры, замените их реальными отзывами
const reviews = [
  { name: "Ница Лорткипанидзе", stars: 5, text: "Действительно очень крутой сервис. Не хотелось выходить из дома, да и времени не было. Одним звонком забрали машину, сделали и привезли домой. Всё быстро и без проблем." },
  { name: "Дито Дучидзе", stars: 5, text: "Очень понравился сервис. Здорово, что есть такой надёжный сервис, обязательно ещё воспользуюсь." },
  { name: "Лексо Чаргейшвили", stars: 4, text: "Машина была оставлена на другом конце города, никак не получалось её перегнать. Этот сервис меня выручил: я позвонил, проблему решили, машину привезли прямо домой. Доволен." },
  { name: "Александре Угрехелидзе", stars: 5, text: "Если, как и у меня, нет ни времени, ни желания ходить по мастерским, вам это точно подойдёт. Всё быстро и без проблем." },
];

// FAQ: вопрос (q) и ответ (a)
const faqs = [
  {
    q: "Как работает TURBO?",
    a: "Вы оставляете заявку, приезжает наш опытный сотрудник и отвозит автомобиль к мастеру.",
  },
  {
    q: "Сколько времени занимает ремонт?",
    a: "Срок зависит от сложности повреждения. После диагностики мы сообщим точные сроки.",
  },
  {
    q: "Что происходит после подачи заявки?",
    a: "После подачи заявки с вами свяжется наш сотрудник и подтвердит детали.",
  },
];


/* ---------- 2. Функции отрисовки ---------- */

// Карточки экспертов
function renderExperts() {
  const grid = document.getElementById("expertsGrid");
  if (!grid) return; // если элемента нет, функция останавливается

  grid.innerHTML = experts
    .map(
      (e) => `
      <article class="expert">
        <div class="expert__avatar">${e.name.charAt(0)}</div>
        <div class="expert__stars">★★★★★</div>
        <h3 class="expert__name">${e.name}</h3>
        <p class="expert__count">${e.count} отремонтированных автомобилей</p>
        <a href="#login" class="btn btn--primary">Забронировать эксперта</a>
      </article>`
    )
    .join("");
}

// Карточки отзывов
function renderReviews() {
  const grid = document.getElementById("reviewsGrid");
  if (!grid) return;

  grid.innerHTML = reviews
    .map(
      (r) => `
      <div class="review">
        <div class="review__stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
        <p class="review__text">${r.text}</p>
        <p class="review__name">${r.name}</p>
      </div>`
    )
    .join("");
}

// Элементы FAQ
function renderFaq() {
  const list = document.getElementById("faqList");
  if (!list) return;

  list.innerHTML = faqs
    .map(
      (f) => `
      <div class="faq__item">
        <button class="faq__question" type="button" aria-expanded="false">${f.q}</button>
        <div class="faq__answer"><p>${f.a}</p></div>
      </div>`
    )
    .join("");
}


/* ---------- 3. Мобильное меню (burger) ---------- */
function setupBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  // Нажатие на burger открывает или закрывает меню
  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.classList.toggle("is-active", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // Нажатие на ссылку закрывает меню
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.classList.remove("is-active");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}


/* ---------- 4. Выпадающий список языка ---------- */
function setupLanguage() {
  const wrap = document.getElementById("langSwitch");
  const btn = document.getElementById("langBtn");
  const code = document.getElementById("langCode");
  if (!wrap || !btn) return;

  // Нажатие на кнопку открывает меню
  btn.addEventListener("click", (e) => {
    e.stopPropagation(); // чтобы клик по document сразу не закрыл меню
    const isOpen = wrap.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  // Выбор языка
  wrap.querySelectorAll("[data-lang]").forEach((option) => {
    option.addEventListener("click", () => {
      const lang = option.dataset.lang;
      code.textContent = lang;

      // Выбранный язык выделяется
      wrap.querySelectorAll("[data-lang]").forEach((o) => o.classList.remove("is-current"));
      option.classList.add("is-current");

      wrap.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });

  // Клик вне меню закрывает его
  document.addEventListener("click", () => {
    wrap.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
}


/* ---------- 5. FAQ аккордеон ---------- */
// Одновременно открыт только один вопрос
function setupFaq() {
  const list = document.getElementById("faqList");
  if (!list) return;

  // Делегирование событий: один обработчик на все вопросы
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq__question");
    if (!btn) return;

    const item = btn.parentElement;
    const isOpen = item.classList.contains("is-open");

    // Закрываем все вопросы
    list.querySelectorAll(".faq__item").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".faq__answer").style.maxHeight = "0";
      el.querySelector(".faq__question").setAttribute("aria-expanded", "false");
    });

    // Если был закрыт, открываем его
    if (!isOpen) {
      const answer = item.querySelector(".faq__answer");
      item.classList.add("is-open");
      answer.style.maxHeight = answer.scrollHeight + "px"; // точная высота по тексту
      btn.setAttribute("aria-expanded", "true");
    }
  });
}


/* ---------- 6. Тень шапки при прокрутке ---------- */
function setupHeaderShadow() {
  const header = document.querySelector(".header");
  if (!header) return;

  // При прокрутке больше 10px появляется тень
  window.addEventListener("scroll", () => {
    header.style.boxShadow = window.scrollY > 10 ? "0 0.2rem 0.8rem rgba(0, 0, 0, 0.06)" : "none";
  });
}


/* ---------- 7. Изображения: где что показывать ---------- */

/*
   Здесь указано, какое фото где появляется.
   - file:   путь к файлу (папка images/ и имя файла)
   - target: CSS-селектор элемента, в который вставляется изображение
   - place:  "start" = в начало блока, "end" = в конец
   Если файла нет, изображение просто не отображается, остаётся текущий дизайн.
*/
const IMAGES = {
  hero:   { file: "images/hero.png",  target: ".hero__visual",   place: "start" },
  why:    { file: "images/why.png",   target: ".why__text",      place: "end" },
  steps: [
    { file: "images/step1.png", target: ".step:nth-child(1)", place: "start" },
    { file: "images/step2.png", target: ".step:nth-child(2)", place: "start" },
    { file: "images/step3.png", target: ".step:nth-child(3)", place: "start" },
  ],
  videos: [
    { file: "images/video1.png", target: ".video:nth-child(1)", place: "start" },
    { file: "images/video2.png", target: ".video:nth-child(2)", place: "start" },
    { file: "images/video3.png", target: ".video:nth-child(3)", place: "start" },
    { file: "images/video4.png", target: ".video:nth-child(4)", place: "start" },
    { file: "images/video5.png", target: ".video:nth-child(5)", place: "start" },
  ],
};

// Вставка одного изображения в элемент target
function placeImage(item) {
  const el = document.querySelector(item.target);
  if (!el) return; // если блока нет, пропускаем

  const img = document.createElement("img");
  img.src = item.file;
  img.alt = "";
  img.className = "photo";

  // Файл не найден → удаляем изображение, старый дизайн остаётся
  img.onerror = () => img.remove();

  if (item.place === "start") {
    el.prepend(img);
  } else {
    el.append(img);
  }
}

// Вставка всех изображений
function setupImages() {
  placeImage(IMAGES.hero);
  placeImage(IMAGES.why);
  IMAGES.steps.forEach(placeImage);
  IMAGES.videos.forEach(placeImage);
}


/* ---------- 8. Запуск ---------- */
// Когда DOM готов, все функции начинают работать
document.addEventListener("DOMContentLoaded", () => {
  renderExperts();
  renderReviews();
  renderFaq();
  setupBurger();
  setupLanguage();
  setupFaq();
  setupHeaderShadow();
  setupImages();
});
