/* =====================================================================
   script.js — CARU საიტის ყველა ლოგიკა

   სტრუქტურა (ზედა-ქვემოთ):
   1. მონაცემები: ექსპერტები, კომენტარები, FAQ, ენები
   2. რენდერის ფუნქციები: ბარათებს HTML-ში ჩასვამს
   3. მენიუ (burger, მობილური)
   4. ენის dropdown
   5. FAQ აკორდეონი
   6. ჰედერის ჩრდილი სქროლისას
   7. გაშვება (DOMContentLoaded)

   ახალი ექსპერტის/კომენტარის/კითხვის დასამატებლად უბრალოდ
   შესაბამის მასივში ჩაამატე ობიექტი.
   ===================================================================== */


/* ---------- 1. მონაცემები ---------- */

// ავტოასისტენტები
const experts = [
  { name: "დავით შონია", count: "500+" },
  { name: "ირაკლი მოდებბბბაძე", count: "300+" },
  { name: "სოსო გელაშვილი", count: "300+" },
];

// კომენტარები: ნიმუშია, ჩაანაცვლე რეალური შეფასებებით
const reviews = [
  { name: "ნიცა ლორთქიფანიძე", stars: 5, text: "მართლა ძალიან მაგარი სერვისია. სახლიდან გასვლა მეზარებოდა თან არც მქონდა დრო. ერთი ზარით წაიყვანეს მანქანა, გააკეთეს და სახლთან მომიყვანეს. ყველაფერი სწრაფად და უპრობლემოდ გაკეთდა." },
  { name: "დიტო დუჩიძე", stars: 5, text: "ძალიან მომეწონა მომსახურეობა. კარგია რომ ასეთი სანდო სერვისი არსებობს აუცილებლად კიდევ ვისარგებლებ." },
  { name: "ლექსო ჩარგეიშვილი", stars: 4, text: "მანქანა ქალაქის მეორე ბოლოში მყავდა დატოვებული, ვერა და ვერ მოვახერხე წამოყვანა. ამ სერვისმა მიშველა დავრეკე და პრობლემაც მომიგვარეს, პირდაპირ სახლთან მომიყვანეს მანქანა. კმაყოფილი ვარ." },
  { name: "ალექსანდრე უგრეხელიძე", stars: 5, text: "ჩემსავით თუ არც დრო გაქვთ და არც ხელოსნებთან სიარულის თავი, ზუსტად თქვენთვისაა. სწრაფად და უპრობლემოდ მოაგვარებს ყველაფერი." },
];

// FAQ: კითხვა (q) და პასუხი (a)
const faqs = [
  {
    q: "როგორ მუშაობს ტურბო?",
    a: "აკეთებ განაცხადს, მოდის ჩვენი გამოცდილი თანამშრომელი და მიყავს მანქანა ხელოსანთან.",
  },
  {
    q: "რამდენი ხანი სჭირდება შეკეთებას?",
    a: "დრო დამოკიდებულია დაზიანების სირთულეზე. დიაგნოსტიკის შემდეგ გაცნობებთ ზუსტ ვადას.",
  },
  {
    q: "რა ხდება განცხადების გკეთების შემდეგ?",
    a: "განცხადების გკეთების შემდეგ დაგიკავშსსირდებათ ჩვენი თანამშრომელი და დაადასტურებს დეტალებს.",
  },
];


/* ---------- 2. რენდერის ფუნქციები ---------- */

// ექსპერტების ბარათები
function renderExperts() {
  const grid = document.getElementById("expertsGrid");
  if (!grid) return; // თუ ელემენტი არ არსებობს, აჩერებს ფუნქციას

  grid.innerHTML = experts
    .map(
      (e) => `
      <article class="expert">
        <div class="expert__avatar">${e.name.charAt(0)}</div>
        <div class="expert__stars">★★★★★</div>
        <h3 class="expert__name">${e.name}</h3>
        <p class="expert__count">${e.count} შეკეთებული მანქანა</p>
        <a href="#login" class="btn btn--primary">დაჯავშნეთ ექსპერტი</a>
      </article>`
    )
    .join("");
}

// კომენტარების ბარათები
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

// FAQ ელემენტები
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


/* ---------- 3. მობილური მენიუ (burger) ---------- */
function setupBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  // burger-ზე დაჭერით მენიუ იხსნება ან იკეტება
  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.classList.toggle("is-active", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // ლინკზე დაჭერისას მენიუ იკეტება
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.classList.remove("is-active");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}


/* ---------- 4. ენის dropdown ---------- */
function setupLanguage() {
  const wrap = document.getElementById("langSwitch");
  const btn = document.getElementById("langBtn");
  const code = document.getElementById("langCode");
  if (!wrap || !btn) return;

  // ღილაკზე დაჭერით მენიუ იხსნება
  btn.addEventListener("click", (e) => {
    e.stopPropagation(); // რომ document-ის click არ დაიხუროს მაშინვე
    const isOpen = wrap.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  // ენის არჩევა
  wrap.querySelectorAll("[data-lang]").forEach((option) => {
    option.addEventListener("click", () => {
      const lang = option.dataset.lang;
      code.textContent = lang;

      // მონიშნული ენა გამოიყოფა
      wrap.querySelectorAll("[data-lang]").forEach((o) => o.classList.remove("is-current"));
      option.classList.add("is-current");

      wrap.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });

  // გარეთ დაწკაპუნებისას იკეტება
  document.addEventListener("click", () => {
    wrap.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
}


/* ---------- 5. FAQ აკორდეონი ---------- */
// ერთდროულად მხოლოდ ერთი კითხვა იხსნება
function setupFaq() {
  const list = document.getElementById("faqList");
  if (!list) return;

  // event delegation: ერთი მსმენელი ყველა კითხვაზე
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq__question");
    if (!btn) return;

    const item = btn.parentElement;
    const isOpen = item.classList.contains("is-open");

    // ყველა კითხვის დახურვა
    list.querySelectorAll(".faq__item").forEach((el) => {
      el.classList.remove("is-open");
      el.querySelector(".faq__answer").style.maxHeight = "0";
      el.querySelector(".faq__question").setAttribute("aria-expanded", "false");
    });

    // თუ დახურული იყო, ახლა იხსნება
    if (!isOpen) {
      const answer = item.querySelector(".faq__answer");
      item.classList.add("is-open");
      answer.style.maxHeight = answer.scrollHeight + "px"; // ზუსტი სიმაღლე ტექსტის მიხედვით
      btn.setAttribute("aria-expanded", "true");
    }
  });
}


/* ---------- 6. ჰედერის ჩრდილი სქროლისას ---------- */
function setupHeaderShadow() {
  const header = document.querySelector(".header");
  if (!header) return;

  // 10px-ზე მეტად ჩამოსქროლვისას ჩრდილი ჩნდება
  window.addEventListener("scroll", () => {
    header.style.boxShadow = window.scrollY > 10 ? "0 0.2rem 0.8rem rgba(0, 0, 0, 0.06)" : "none";
  });
}


/* ---------- 7. სურათები: სად რა ჩანს ---------- */

/*
   📷 აქ წერ, რომელი ფოტო სად ჩნდება.
   - file:   ფაილის გზა (საქაღალდე images/ და შენი სახელი)
   - target: CSS selector იმ ელემენტის, რომელშიც სურათი ჩაჯდება
   - place:  "start" = ბლოკის დასაწყისში, "end" = ბოლოში
   ფაილი თუ არ არსებობს, ჩანს ის დიზაინი, რაც უკვე გაქვს (ფოტო უბრალოდ არ გამოჩნდება).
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

// ერთი სურათის ჩასმა target ელემენტში
function placeImage(item) {
  const el = document.querySelector(item.target);
  if (!el) return; // თუ ბლოკი არ არსებობს, გამოტოვებს

  const img = document.createElement("img");
  img.src = item.file;
  img.alt = "";
  img.className = "photo";

  // ფაილი ვერ მოიძებნა → სურათს ვშლით და ძველი დიზაინი რჩება
  img.onerror = () => img.remove();

  if (item.place === "start") {
    el.prepend(img);
  } else {
    el.append(img);
  }
}

// ყველა სურათის ჩასმა (ერთი ფუნქცია ყველაფრისთვის)
function setupImages() {
  placeImage(IMAGES.hero);
  placeImage(IMAGES.why);
  IMAGES.steps.forEach(placeImage);
  IMAGES.videos.forEach(placeImage);
}


/* ---------- 8. გაშვება ---------- */
// DOM მზად რომ იყოს, ყველა ფუნქცია იწყებს მუშაობას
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
