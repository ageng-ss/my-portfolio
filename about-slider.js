document.addEventListener("DOMContentLoaded", () => {
  const slider = document.querySelector(".about-slider");

  if (!slider) {
    console.warn("About slider tidak ditemukan.");
    return;
  }

  const slides = slider.querySelectorAll(".slide");

  if (!slides.length) {
    console.warn("Tidak ada slide yang ditemukan.");
    return;
  }

  let currentSlide = 0;
  let autoSlide;

  const AUTO_SLIDE_INTERVAL = 5000;

  // Drag state
  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let dragDistance = 0;

  // =========================
  // SHOW SLIDE
  // =========================
  function showSlide(index) {
    if (index < 0) {
      currentSlide = slides.length - 1;
    } else if (index >= slides.length) {
      currentSlide = 0;
    } else {
      currentSlide = index;
    }

    slides.forEach((slide, i) => {
      slide.classList.toggle(
        "active",
        i === currentSlide
      );
    });
  }

  // =========================
  // NEXT SLIDE
  // =========================
  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  // =========================
  // PREVIOUS SLIDE
  // =========================
  function previousSlide() {
    showSlide(currentSlide - 1);
  }

  // =========================
  // AUTO SLIDE
  // =========================
  function startAutoSlide() {
    stopAutoSlide();

    autoSlide = setInterval(() => {
      nextSlide();
    }, AUTO_SLIDE_INTERVAL);
  }

  function stopAutoSlide() {
    if (autoSlide) {
      clearInterval(autoSlide);
      autoSlide = null;
    }
  }

  // =========================
  // MOUSE DOWN
  // =========================
  slider.addEventListener("mousedown", (event) => {
    isDragging = true;

    startX = event.clientX;
    currentX = event.clientX;

    dragDistance = 0;

    slider.classList.add("dragging");

    // Pause auto slider
    stopAutoSlide();

    event.preventDefault();
  });

  // =========================
  // MOUSE MOVE
  // =========================
  slider.addEventListener("mousemove", (event) => {
    if (!isDragging) return;

    currentX = event.clientX;

    dragDistance = currentX - startX;
  });

  // =========================
  // MOUSE UP
  // =========================
  slider.addEventListener("mouseup", () => {
    if (!isDragging) return;

    isDragging = false;

    slider.classList.remove("dragging");

    handleSwipe();

    startAutoSlide();
  });

  // =========================
  // MOUSE LEAVE
  // =========================
  slider.addEventListener("mouseleave", () => {
    if (!isDragging) return;

    isDragging = false;

    slider.classList.remove("dragging");

    handleSwipe();

    startAutoSlide();
  });

  // =========================
  // TOUCH START
  // =========================
  slider.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches[0].clientX;
      currentX = startX;

      dragDistance = 0;

      stopAutoSlide();
    },
    { passive: true }
  );

  // =========================
  // TOUCH MOVE
  // =========================
  slider.addEventListener(
    "touchmove",
    (event) => {
      currentX = event.touches[0].clientX;

      dragDistance = currentX - startX;
    },
    { passive: true }
  );

  // =========================
  // TOUCH END
  // =========================
  slider.addEventListener("touchend", () => {
    handleSwipe();

    startAutoSlide();
  });

  // =========================
  // HANDLE SWIPE
  // =========================
  function handleSwipe() {
    const threshold = 50;

    // Geser ke kiri
    if (dragDistance < -threshold) {
      nextSlide();
    }

    // Geser ke kanan
    else if (dragDistance > threshold) {
      previousSlide();
    }

    dragDistance = 0;
  }

  // =========================
  // PREVENT IMAGE DRAG
  // =========================
  const images = slider.querySelectorAll("img");

  images.forEach((image) => {
    image.addEventListener("dragstart", (event) => {
      event.preventDefault();
    });
  });

  // =========================
  // INITIALIZE
  // =========================
  showSlide(0);
  startAutoSlide();
});