/* =====================================================================
   script.js — all logic for the CARU website

   Structure (top to bottom):
   1. Data: experts, reviews, FAQ, languages
   2. Render functions: insert cards into the HTML
   3. Menu (burger, mobile)
   4. Language dropdown
   5. FAQ accordion
   6. Header shadow on scroll
   7. Images: where each photo appears
   8. Startup (DOMContentLoaded)

   To add a new expert/review/question, just add an object
   to the matching array below.
   ===================================================================== */


/* ---------- 1. Data ---------- */

// Auto experts
const experts = [
  { name: "Davit Shonia", count: "500+" },
  { name: "Irakli Modebbbbadze", count: "300+" },
  { name: "Soso Gelashvili", count: "300+" },
];

// Reviews: sample data, replace with real reviews
const reviews = [
  { name: "Nica Lortkipanidze", stars: 5, text: "This is really a great service. I didn't feel like leaving the house and didn't have time either. With one call they picked up my car, fixed it, and brought it back to my home. Everything was done quickly and without any problems." },
  { name: "Dito Duchidze", stars: 5, text: "I really liked the service. It's good that such a reliable service exists. I will definitely use it again." },
  { name: "Lekso Chargeishvili", stars: 4, text: "My car was parked at the other end of the city and I couldn't manage to get it back. This service helped me out. I called, they solved the problem, and brought the car straight to my house. I'm satisfied." },
  { name: "Aleksandre Ugrekhelidze", stars: 5, text: "If you don't have time and don't want to go to mechanics yourself, this is exactly for you. Everything is taken care of quickly and without any problems." },
];

// FAQ: question (q) and answer (a)
const faqs = [
  {
    q: "How does Turbo work?",
    a: "You submit a request, our experienced team member comes, and takes your car to the mechanic.",
  },
  {
    q: "How long does the repair take?",
    a: "The time depends on how complex the damage is. After the diagnostics, we will inform you of the exact timeframe.",
  },
  {
    q: "What happens after I submit a request?",
    a: "After you submit a request, our team member will contact you and confirm the details.",
  },
];


/* ---------- 2. Render functions ---------- */

// Expert cards
function renderExperts() {
  const grid = document.getElementById("expertsGrid");
  if (!grid) return; // if the element doesn't exist, stop the function

  grid.innerHTML = experts
    .map(
      (e) => `
      <article class="expert">
        <div class="expert__avatar">${e.name.charAt(0)}</div>
        <div class="expert__stars">★★★★★</div>
        <h3 class="expert__name">${e.name}</h3>
        <p class="expert__count">${e.count} cars repaired</p>
        <a href="#login" class="btn btn--primary">Book an expert</a>
      </article>`
    )
    .join("");
}

// Review cards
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

// FAQ items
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


/* ---------- 3. Mobile menu (burger) ---------- */
function setupBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  // Clicking the burger opens or closes the menu
  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.classList.toggle("is-active", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // Clicking a link closes the menu
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.classList.remove("is-active");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}


/* ---------- 4. Language dropdown ---------- */
function setupLanguage() {
  const wrap = document.getElementById("langSwitch");
  const btn = document.getElementById("langBtn");
  const code = document.getElementById("langCode");
  if (!wrap || !btn) return;

  // Clicking the button opens the menu
  btn.addEventListener("click", (e) => {
    e.stopPropagation(); // so the document click doesn't close it immediately
    const isOpen = wrap.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  // Selecting a language
  wrap.querySelectorAll("[data-lang]").forEach((option) => {
    option.addEventListener("click", () => {
      const lang = option.dataset.lang;
      code.textContent = lang;

      // Highlight the selected language
      wrap.querySelectorAll("[data-lang]").forEach((o) => o.classList.remove("is-current"));
      option.classList.add("is-current");

      wrap.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });

  // Clicking outside closes the menu
  document.addEventListener("click", () => {
    wrap.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
}


/* ---------- 5. FAQ accordion ---------- */
// Only one question can be open at a time
function setupFaq() {
  const list = document.getElementById("faqList");
  if (!list) return;

  // Event delegation: one listener for all questions
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq__question");
    if (!btn) return;

    const item = btn.parentElement;
    const isOpen = item.classList.contains("is-open");

    // Close all questions
    list.querySelectorAll(".faq__item").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".faq__answer").style.maxHeight = "0";
      el.querySelector(".faq__question").setAttribute("aria-expanded", "false");
    });

    // If it was closed, open it now
    if (!isOpen) {
      const answer = item.querySelector(".faq__answer");
      item.classList.add("is-open");
      answer.style.maxHeight = answer.scrollHeight + "px"; // exact height based on the text
      btn.setAttribute("aria-expanded", "true");
    }
  });
}


/* ---------- 6. Header shadow on scroll ---------- */
function setupHeaderShadow() {
  const header = document.querySelector(".header");
  if (!header) return;

  // The shadow appears after scrolling more than 10px
  window.addEventListener("scroll", () => {
    header.style.boxShadow = window.scrollY > 10 ? "0 0.2rem 0.8rem rgba(0, 0, 0, 0.06)" : "none";
  });
}


/* ---------- 7. Images: where each one appears ---------- */

/*
   📷 Here you define which photo goes where.
   - file:   file path (the images/ folder and your file name)
   - target: CSS selector of the element the image will be placed in
   - place:  "start" = at the beginning of the block, "end" = at the end
   If the file doesn't exist, the existing design stays as it is (the photo simply won't show).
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

// Insert one image into the target element
function placeImage(item) {
  const el = document.querySelector(item.target);
  if (!el) return; // if the block doesn't exist, skip it

  const img = document.createElement("img");
  img.src = item.file;
  img.alt = "";
  img.className = "photo";

  // File not found → remove the image and keep the existing design
  img.onerror = () => img.remove();

  if (item.place === "start") {
    el.prepend(img);
  } else {
    el.append(img);
  }
}

// Insert all images (one function for everything)
function setupImages() {
  placeImage(IMAGES.hero);
  placeImage(IMAGES.why);
  IMAGES.steps.forEach(placeImage);
  IMAGES.videos.forEach(placeImage);
}


/* ---------- 8. Startup ---------- */
// Once the DOM is ready, all functions start running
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
