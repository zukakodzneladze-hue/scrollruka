// Georgia Scrollytelling — Vanilla JavaScript + GSAP ScrollTrigger
// ახალი ფუნქციები: სქროლვისას ფერთა ცვლილება, რუკის zoom და მარკერების ინტერაქცია.

document.addEventListener("DOMContentLoaded", () => {
  // 1. სლაიდშოუ
  const slides = [...document.querySelectorAll(".slide")];
  const count = document.querySelector(".slide-count");
  const next = document.querySelector(".slide-next");
  const prev = document.querySelector(".slide-prev");
  let currentSlide = 0;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === currentSlide));
    if (count) count.innerHTML = `${String(currentSlide + 1).padStart(2, "0")} <i>/</i> ${String(slides.length).padStart(2, "0")}`;
    if (window.gsap && slides[currentSlide]) {
      gsap.fromTo(slides[currentSlide].querySelector(".slide-caption"),
        { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .65, ease: "power2.out" });
    }
  }
  next?.addEventListener("click", () => showSlide(currentSlide + 1));
  prev?.addEventListener("click", () => showSlide(currentSlide - 1));

  // 2. რუკის ადგილების მონაცემები
  const places = {
    kazbegi: { name:"ყაზბეგი", region:"მცხეთა-მთიანეთი", description:"კავკასიონის მთებით გარშემორტყმული მხარე, სადაც გერგეტის სამება საქართველოს ერთ-ერთ ყველაზე ცნობილ ხედს ქმნის.", image:"https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=900&q=85" },
    mestia: { name:"მესტია", region:"სვანეთი", description:"სვანეთის ისტორიული ცენტრი, რომელიც შუა საუკუნეების კოშკებითა და დრამატული მთის პეიზაჟებით არის ცნობილი.", image:"https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=900&q=85" },
    tbilisi: { name:"თბილისი", region:"თბილისი", description:"საქართველოს დედაქალაქი — ძველი უბნების, აივნების, თანამედროვე არქიტექტურისა და მრავალფეროვანი კულტურის შეხვედრის ადგილი.", image:"https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=85" },
    batumi: { name:"ბათუმი", region:"აჭარა", description:"შავი ზღვის სანაპირო ქალაქი, სადაც ზღვისპირა ბულვარი, ძველი არქიტექტურა და თანამედროვე ცათამბჯენები ერთმანეთს ერწყმის.", image:"https://images.unsplash.com/photo-1569949381669-ecf31ae8e613?auto=format&fit=crop&w=900&q=85" },
    signagi: { name:"სიღნაღი", region:"კახეთი", description:"კახეთის პატარა ქალაქი ალაზნის ველის ხედებით, ვიწრო ქუჩებითა და ისტორიული გალავნით.", image:"https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=900&q=85" },
    mtskheta: { name:"მცხეთა", region:"მცხეთა-მთიანეთი", description:"საქართველოს ერთ-ერთი უძველესი ქალაქი და მნიშვნელოვანი სულიერი ცენტრი; აქ მდებარეობს ჯვრის მონასტერი და სვეტიცხოველი.", image:"https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=900&q=85" }
  };

  const placeName = document.getElementById("place-name");
  const placeRegion = document.getElementById("place-region");
  const placeDescription = document.getElementById("place-description");
  const placePhoto = document.getElementById("place-photo");
  const svg = document.querySelector(".georgia-map");
  const markers = [];

  function selectPlace(key) {
    const place = places[key];
    if (!place) return;
    placeName.textContent = place.name;
    placeRegion.textContent = place.region;
    placeDescription.textContent = place.description;
    placePhoto.style.backgroundImage = `url("${place.image}")`;
    markers.forEach(marker => {
      const selected = marker.dataset.place === key;
      marker.classList.toggle("selected", selected);
      marker.setAttribute("aria-pressed", String(selected));
    });
    if (window.gsap) gsap.fromTo(".place-card", { y: 10, opacity: .7 }, { y: 0, opacity: 1, duration: .4, ease:"power2.out" });
  }

  // HTML-ში არსებული მარკერის ჩანაცვლება სრულფასოვანი SVG ჯგუფით.
  document.querySelectorAll("button-marker").forEach(marker => {
    const key = marker.dataset.place;
    const cx = Number(marker.getAttribute("cx"));
    const cy = Number(marker.getAttribute("cy"));
    const label = marker.getAttribute("label") || places[key]?.name || key;
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("class", "map-marker");
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-label", `${label}-ის ნახვა`);
    group.setAttribute("aria-pressed", "false");
    group.dataset.place = key;
    const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    halo.setAttribute("cx", cx); halo.setAttribute("cy", cy); halo.setAttribute("r", "17");
    halo.setAttribute("fill", "#bd8140"); halo.setAttribute("opacity", ".13");
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", cx); dot.setAttribute("cy", cy); dot.setAttribute("r", "8");
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", cx + 14); text.setAttribute("y", cy - 12); text.textContent = label;
    group.append(halo, dot, text);
    marker.replaceWith(group);
    group.addEventListener("click", () => selectPlace(key));
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectPlace(key); }
    });
    markers.push(group);
  });

  // რუკაზე წყვეტილი მარშრუტის ხაზი.
  if (svg) {
    const route = document.createElementNS("http://www.w3.org/2000/svg", "path");
    route.setAttribute("class", "map-route");
    route.setAttribute("d", "M190 185 Q260 130 360 160 Q390 210 355 270 Q405 270 445 250 M355 270 Q330 245 335 245 M355 270 Q220 340 105 315");
    const markerGroup = svg.querySelector(".map-markers");
    svg.insertBefore(route, markerGroup);
  }
  selectPlace("kazbegi");

  // რუკის გადიდება / დაპატარავება.
  let zoom = 1;
  const zoomIn = document.querySelector(".map-zoom-in");
  const zoomOut = document.querySelector(".map-zoom-out");
  const reset = document.querySelector(".map-reset");
  function applyZoom() {
    if (window.gsap) gsap.to(svg, { scale: zoom, duration: .35, ease: "power2.out" });
    else svg.style.transform = `scale(${zoom})`;
  }
  zoomIn?.addEventListener("click", () => { zoom = Math.min(1.45, +(zoom + .1).toFixed(2)); applyZoom(); });
  zoomOut?.addEventListener("click", () => { zoom = Math.max(.8, +(zoom - .1).toFixed(2)); applyZoom(); });
  reset?.addEventListener("click", () => { zoom = 1; applyZoom(); });

  // 3. GSAP / ScrollTrigger
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-content > *", { y:35, opacity:0, duration:1, stagger:.15, ease:"power3.out", delay:.2 });
    gsap.to(".hero-image", { scale:1, ease:"none", scrollTrigger:{ trigger:".hero", start:"top top", end:"bottom top", scrub:true } });
    gsap.from(".section-heading > *", { y:35, opacity:0, stagger:.15, duration:.8, scrollTrigger:{ trigger:".intro", start:"top 70%" } });

    // თითოეული სექცია საკუთარ ფერთა პალიტრას რთავს.
    const themes = [
      { selector:".hero", theme:"default" },
      { selector:".intro", theme:"mountains" },
      { selector:".history", theme:"history" },
      { selector:".map-section", theme:"map" },
      { selector:".footer", theme:"ending" }
    ];
    themes.forEach(({selector, theme}) => ScrollTrigger.create({
      trigger:selector, start:"top 55%", end:"bottom 45%",
      onEnter:()=>document.body.dataset.theme=theme,
      onEnterBack:()=>document.body.dataset.theme=theme
    }));

    gsap.utils.toArray(".timeline-item").forEach(item => ScrollTrigger.create({
      trigger:item, start:"top 68%", end:"bottom 35%",
      onEnter:()=>item.classList.add("is-active"), onEnterBack:()=>item.classList.add("is-active"),
      onLeave:()=>item.classList.remove("is-active"), onLeaveBack:()=>item.classList.remove("is-active")
    }));
    gsap.to(".history-progress span", { width:"100%", ease:"none", scrollTrigger:{ trigger:".history", start:"top top", end:"bottom bottom", scrub:true } });
    gsap.from(".map-copy > *", { y:30, opacity:0, stagger:.12, duration:.7, scrollTrigger:{ trigger:".map-section", start:"top 65%" } });
    gsap.from(".georgia-map", { scale:.9, opacity:0, duration:1, ease:"power2.out", scrollTrigger:{ trigger:".map-section", start:"top 65%" } });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  } else {
    console.warn("GSAP ვერ ჩაიტვირთა. შეამოწმე ინტერნეტკავშირი.");
  }
});
