// Utility: smooth scroll to section
function setupSmoothScroll() {
  document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-scroll-to");
      if (!target) return;
      const el = document.querySelector(target);
      if (!el) return;
      window.scrollTo({
        top: el.offsetTop - 70,
        behavior: "smooth",
      });
    });
  });
}

// VanillaTilt init
function setupTilt() {
  if (!window.VanillaTilt) return;
  const elements = document.querySelectorAll(".tilt");
  window.VanillaTilt.init(elements, {
    max: 15,
    speed: 400,
    glare: true,
    "max-glare": 0.3,
    scale: 1.02,
  });
}

// Scroll reveal with ScrollReveal or fallback to IntersectionObserver
function setupScrollReveal() {
  const elements = document.querySelectorAll("[data-sr]");

  if (window.ScrollReveal) {
    const sr = window.ScrollReveal({
      distance: "30px",
      duration: 800,
      easing: "cubic-bezier(0.19, 1, 0.22, 1)",
      cleanup: true,
    });

    elements.forEach((el) => {
      const origin = el.getAttribute("data-sr") || "bottom";
      const delay = Number(el.getAttribute("data-sr-delay") || 0);
      sr.reveal(el, {
        origin,
        delay,
        opacity: 0,
      });
    });
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => io.observe(el));
}

// Three.js background scene: rotating wireframe sphere + particles
function setupThreeBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 16;

  const sphereGeometry = new THREE.SphereGeometry(5, 48, 48);
  const sphereMaterial = new THREE.MeshBasicMaterial({
    color: 0x7b5cff,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphere.position.set(-4, 1, -6);
  scene.add(sphere);

  const particlesGeometry = new THREE.BufferGeometry();
  const count = 900;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 40;
  }
  particlesGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );
  const particlesMaterial = new THREE.PointsMaterial({
    color: 0x00e0ff,
    size: 0.05,
    transparent: true,
    opacity: 0.7,
  });
  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(particles);

  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  resize();
  window.addEventListener("resize", resize);

  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("pointermove", (event) => {
    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = -(event.clientY / window.innerHeight) * 2 + 1;
    mouseX = x;
    mouseY = y;
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    sphere.rotation.y = elapsed * 0.12;
    sphere.rotation.x = Math.sin(elapsed * 0.15) * 0.15;

    particles.rotation.y = elapsed * 0.02;

    camera.position.x += (mouseX * 2.4 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 1.4 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();
}

// Projects modal
function setupProjectsModal() {
  const backdrop = document.querySelector("[data-modal-backdrop]");
  const closeBtn = document.querySelector("[data-modal-close]");
  const content = document.querySelector("[data-modal-content]");
  if (!backdrop || !closeBtn || !content) return;

  const descriptionByProject = {
    "project-1": {
      title: "SkillSwap — платформа для обмена навыками",
      text:
        "SkillSwap — это платформа, где пользователи обмениваются навыками и знаниями. " +
        "У каждого есть профиль с доступными навыками и интересами, а встроенный поиск " +
        "помогает фильтровать людей по навыкам, местоположению и рейтингу. " +
        "Есть личные чаты для общения и система рейтингов и отзывов, которая помогает " +
        "оценить качество обмена. Бэкенд реализован на Django (Python).",
      tags: ["Django", "Python", "Chat", "Ratings"],
    },
    "project-2": {
      title: "SMART Мебель — лендинг компании по мебели на заказ",
      text:
        "SMART Мебель — лендинг для компании по производству и продаже мебели на заказ. " +
        "Сайт принимает заявки от клиентов (имя, телефон, комментарий) и отправляет их " +
        "в админ-панель, где менеджер может просматривать и обрабатывать запросы. " +
        "Есть каталог мебели с разделами (кухни, офис, шкафы-купе), портфолио работ, " +
        "отзывы клиентов и страницы заявки/благодарности. Бэкенд реализован на Flask " +
        "с базой SQLite/PostgreSQL, есть интеграция с WhatsApp и Instagram, экспорт " +
        "заявок в CSV/HTML и защита от спама.",
      tags: ["Flask", "Landing", "Admin", "Analytics"],
    },
  };

  function openModal(projectId) {
    const data = descriptionByProject[projectId];
    if (!data) return;

    content.innerHTML = "";
    const title = document.createElement("h3");
    title.textContent = data.title;
    const text = document.createElement("p");
    text.textContent = data.text;
    const meta = document.createElement("div");
    meta.className = "modal-meta";
    data.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tag;
      meta.appendChild(span);
    });

    content.appendChild(title);
    content.appendChild(text);
    content.appendChild(meta);

    backdrop.classList.add("is-open");
  }

  function closeModal() {
    backdrop.classList.remove("is-open");
  }

  document.querySelectorAll(".project-card").forEach((card) => {
    const projectId = card.getAttribute("data-project");
    const btn = card.querySelector(".project-open");
    if (!projectId || !btn) return;
    btn.addEventListener("click", () => openModal(projectId));
  });

  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// Footer year
function setupYear() {
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}

// Simple GSAP entrance for hero if available
function setupGsapHero() {
  if (!window.gsap) return;
  const tl = gsap.timeline();
  tl.from(".hero-tagline", { y: 20, opacity: 0, duration: 0.4 })
    .from(
      ".hero-title",
      { y: 30, opacity: 0, duration: 0.5, ease: "power3.out" },
      "-=0.1"
    )
    .from(
      ".hero-subtitle",
      { y: 20, opacity: 0, duration: 0.4, ease: "power3.out" },
      "-=0.2"
    )
    .from(
      ".hero-actions .btn",
      {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.1,
        ease: "power3.out",
      },
      "-=0.15"
    )
    .from(
      ".hero-card",
      {
        y: 24,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
      },
      "-=0.25"
    );
}

document.addEventListener("DOMContentLoaded", () => {
  setupSmoothScroll();
  setupTilt();
  setupScrollReveal();
  setupThreeBackground();
  setupProjectsModal();
  setupYear();
  setupGsapHero();
});


