const canvas = document.querySelector("#starfield");
const ctx = canvas.getContext("2d");
const pointer = { x: 0, y: 0, active: false };
const stars = [];
let width = 0;
let height = 0;
let pixelRatio = 1;

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  buildStars();
}

function buildStars() {
  stars.length = 0;
  const count = Math.floor((width * height) / 11200);

  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.25,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawStarfield(time = 0) {
  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = "screen";

  for (const star of stars) {
    star.x += star.vx;
    star.y += star.vy;

    if (star.x < -20) star.x = width + 20;
    if (star.x > width + 20) star.x = -20;
    if (star.y < -20) star.y = height + 20;
    if (star.y > height + 20) star.y = -20;

    const pulse = 0.45 + Math.sin(time * 0.0018 + star.phase) * 0.35;
    ctx.beginPath();
    ctx.fillStyle = `rgba(242, 199, 92, ${0.2 + pulse * 0.35})`;
    ctx.arc(star.x, star.y, star.radius + pulse * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  drawConstellations();
  requestAnimationFrame(drawStarfield);
}

function drawConstellations() {
  const maxDistance = pointer.active ? 150 : 96;

  for (let i = 0; i < stars.length; i += 1) {
    for (let j = i + 1; j < stars.length; j += 1) {
      const a = stars[i];
      const b = stars[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.hypot(dx, dy);

      if (distance < maxDistance) {
        const opacity = (1 - distance / maxDistance) * 0.16;
        ctx.strokeStyle = `rgba(159, 245, 198, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (pointer.active) {
      const star = stars[i];
      const dx = star.x - pointer.x;
      const dy = star.y - pointer.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 220) {
        const opacity = (1 - distance / 220) * 0.3;
        ctx.strokeStyle = `rgba(255, 122, 61, ${opacity})`;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }
  }
}

function animateCounters() {
  const counters = document.querySelectorAll("[data-count-to]");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        const target = Number(element.dataset.countTo);
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / 1200, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = Math.round(target * eased).toString();

          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(element);
      }
    },
    { threshold: 0.45 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function bindTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");

  for (const card of cards) {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 9}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }
}

function bindCommandPalette() {
  const dialog = document.querySelector("#commandDialog");
  const feed = document.querySelector("[data-command-feed]");
  const openButtons = document.querySelectorAll("[data-open-command]");
  const closeButton = document.querySelector("[data-close-command]");
  const runButton = document.querySelector("[data-run-sequence]");
  const lines = [
    ["VECTOR", "Trajectory corridor synchronized with live telemetry."],
    ["THERMAL", "Heat signature compressed below orange threshold."],
    ["CREW", "Operator focus window is clean for the next 11 minutes."],
    ["RELEASE", "Launch surface is stable. Ship it while the sky is open."]
  ];

  function renderFeed() {
    feed.innerHTML = "";
    lines.forEach(([label, message], index) => {
      window.setTimeout(() => {
        const row = document.createElement("div");
        row.className = "command-line";
        row.innerHTML = `<strong>${label}</strong> · ${message}`;
        feed.append(row);
      }, index * 170);
    });
  }

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      dialog.showModal();
      renderFeed();
    });
  });

  closeButton.addEventListener("click", () => dialog.close());
  runButton.addEventListener("click", renderFeed);

  window.addEventListener("keydown", (event) => {
    const wantsCommand = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

    if (wantsCommand) {
      event.preventDefault();
      dialog.showModal();
      renderFeed();
    }
  });
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

resizeCanvas();
drawStarfield();
animateCounters();
bindTiltCards();
bindCommandPalette();
