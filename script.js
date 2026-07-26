/* ==========================================================================
   1. Interactive Parallax Starfield Canvas
   ========================================================================= */
const canvas = document.getElementById("starsCanvas");
const ctx = canvas.getContext("2d");

let stars = [];
let mouseX = 0;
let mouseY = 0;
let targetMouseX = 0;
let targetMouseY = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  stars = [];

  const starCount = Math.min(180, Math.floor((canvas.width * canvas.height) / 8000));
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.2,
      speedY: Math.random() * 0.4 + 0.1,
      depth: Math.random() * 0.8 + 0.2,
      glowSpeed: Math.random() * 0.05 + 0.01,
      glowVal: Math.random() * Math.PI
    });
  }
}

function animateStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  mouseX += (targetMouseX - mouseX) * 0.08;
  mouseY += (targetMouseY - mouseY) * 0.08;

  stars.forEach(star => {
    star.glowVal += star.glowSpeed;
    const opacity = 0.4 + Math.sin(star.glowVal) * 0.5;

    const currentX = (star.x + mouseX * star.depth * 0.05) % canvas.width;
    const currentY = (star.y + star.speedY + mouseY * star.depth * 0.05) % canvas.height;

    ctx.beginPath();
    ctx.arc(currentX < 0 ? currentX + canvas.width : currentX, currentY < 0 ? currentY + canvas.height : currentY, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.shadowBlur = star.r > 1.2 ? 6 : 0;
    ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
    ctx.fill();

    star.y += star.speedY;
    if (star.y > canvas.height) {
      star.y = 0;
      star.x = Math.random() * canvas.width;
    }
  });

  requestAnimationFrame(animateStars);
}

window.addEventListener("mousemove", (e) => {
  targetMouseX = (e.clientX - window.innerWidth / 2);
  targetMouseY = (e.clientY - window.innerHeight / 2);
});

resizeCanvas();
animateStars();
window.addEventListener("resize", resizeCanvas);


/* ==========================================================================
   2. Ambient Music Controller
   ========================================================================== */

const musicBtn = document.getElementById("musicBtn");
const bgMusic = document.getElementById("bgMusic");
const musicIcon = musicBtn.querySelector(".music-icon");

bgMusic.volume = 0.35;
bgMusic.preload = "auto";

let audioUnlocked = false;

function updateMusicButton() {
  if (bgMusic.paused) {
    musicBtn.classList.remove("playing");
    musicIcon.innerText = "♪";
    musicBtn.setAttribute("aria-label", "Play Background Music");
  } else {
    musicBtn.classList.add("playing");
    musicIcon.innerText = "❚❚";
    musicBtn.setAttribute("aria-label", "Pause Background Music");
  }
}

async function playMusic() {
  try {
    await bgMusic.play();
    audioUnlocked = true;
    updateMusicButton();
  } catch (error) {
    console.log("Browser is waiting for user interaction before playing audio.");
    updateMusicButton();
  }
}

function pauseMusic() {
  bgMusic.pause();
  updateMusicButton();
}

/* Try playing immediately when the website loads */
window.addEventListener("load", () => {
  playMusic();
});

/*
   Mobile browsers may block autoplay with sound.
   Start it immediately after the first touch, click or key press.
*/
async function unlockMusic(event) {
  if (event.target.closest("#musicBtn")) return;

  if (bgMusic.paused && !audioUnlocked) {
    await playMusic();
  }

  if (!bgMusic.paused) {
    removeUnlockListeners();
  }
}

function removeUnlockListeners() {
  document.removeEventListener("pointerdown", unlockMusic);
  document.removeEventListener("touchstart", unlockMusic);
  document.removeEventListener("keydown", unlockMusic);
}

document.addEventListener("pointerdown", unlockMusic);
document.addEventListener("touchstart", unlockMusic, { passive: true });
document.addEventListener("keydown", unlockMusic);

/* Music control button */
musicBtn.addEventListener("click", async (event) => {
  event.stopPropagation();

  if (bgMusic.paused) {
    await playMusic();
  } else {
    pauseMusic();
  }
});

bgMusic.addEventListener("play", updateMusicButton);
bgMusic.addEventListener("pause", updateMusicButton);
bgMusic.addEventListener("ended", updateMusicButton);


/* ==========================================================================
   3. Paginated Fullscreen Transitions (GSAP)
   ========================================================================== */
let isTransitioning = false;

function goToScene(targetId) {
  if (isTransitioning) return;

  // Try to play background music on user gesture scene navigation
  if (bgMusic && bgMusic.paused) {
    playMusic();
  }

  const currentScene = document.querySelector(".scene.active");
  const targetScene = document.getElementById(targetId);
  
  if (!targetScene || currentScene === targetScene) return;

  isTransitioning = true;
  document.body.style.pointerEvents = "none";

  const tl = gsap.timeline({
    onComplete: () => {
      isTransitioning = false;
      document.body.style.pointerEvents = "auto";
    }
  });

  // 1. Transition out current page elements
  if (currentScene) {
    tl.to(currentScene, {
      opacity: 0,
      scale: 0.95,
      rotateX: -4,
      duration: 0.45,
      ease: "power2.inOut",
      onComplete: () => {
        currentScene.classList.remove("active");
        gsap.set(currentScene, { clearProps: "all" });
      }
    });
  }

  // 2. Prep target scene
  tl.call(() => {
    targetScene.classList.add("active");
    gsap.set(targetScene, {
      opacity: 0,
      scale: 1.05,
      rotateX: 4
    });
  });

  // 3. Transition in target page
  tl.to(targetScene, {
    opacity: 1,
    scale: 1,
    rotateX: 0,
    duration: 0.6,
    ease: "power2.out",
    onStart: () => {
      // Trigger animations for the new active scene
      triggerSceneAnimations(targetId);
    }
  });
}

function triggerSceneAnimations(sceneId) {
  const sceneEl = document.getElementById(sceneId);
  if (!sceneEl) return;

  // Global resets
  gsap.killTweensOf(sceneEl.querySelectorAll("*"));

  if (sceneId === "giftScene") {
    isBoxOpening = false;

    const giftIntro = document.getElementById("giftIntro");
    const giftBox = document.getElementById("giftBox");
    const questionCard = document.getElementById("questionCard");
    const noBtn = document.getElementById("noBtn");

    if (giftIntro) {
      giftIntro.style.display = "block";
      giftIntro.style.opacity = 1;
      giftIntro.style.transform = "translateY(0px)";
    }
    if (giftBox) {
      giftBox.style.display = "block";
      gsap.set(giftBox, { clearProps: "all" });
    }
    if (questionCard) {
      questionCard.style.display = "none";
      questionCard.style.opacity = 0;
      questionCard.style.transform = "scale(0.8)";
    }
    if (noBtn) {
      noBtn.style.position = "";
      noBtn.style.left = "";
      noBtn.style.top = "";
    }

    gsap.fromTo(sceneEl.querySelectorAll(".gift-intro-content > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
    );
    gsap.fromTo(sceneEl.querySelector(".gift-box-wrapper"),
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.9, ease: "back.out(1.3)", delay: 0.2 }
    );
  }
  else if (sceneId === "intro") {
    gsap.fromTo(sceneEl.querySelectorAll(".intro-content > *"),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: "power2.out" }
    );
  } 
  else if (sceneId === "journey") {
    // Reveal text headers
    gsap.fromTo(sceneEl.querySelectorAll(".journey-header > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
    );
    // Reveal earth globe
    gsap.fromTo(sceneEl.querySelector(".earth-container"),
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1, ease: "power2.out" }
    );
    // Reveal quotes
    gsap.fromTo(sceneEl.querySelectorAll(".journey-details > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: "power2.out", delay: 0.3 }
    );
    // Run curved flight path sequence
    setTimeout(animateFlight, 600);
  } 
  else if (sceneId === "garden") {
    // Stagger cards in
    gsap.fromTo(sceneEl.querySelectorAll(".garden-header > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
    );
    gsap.fromTo(sceneEl.querySelectorAll(".memory-card-wrap"),
      { opacity: 0, y: 40, rotateX: 10 },
      { opacity: 1, y: 0, rotateX: 0, duration: 0.8, stagger: 0.12, ease: "power2.out", delay: 0.2 }
    );
  } 
  else if (sceneId === "duas") {
    // Stagger lanterns in
    gsap.fromTo(sceneEl.querySelectorAll(".duas-header > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
    );
    // This animation programmatically runs and fades in the lanterns completely
    gsap.fromTo(sceneEl.querySelectorAll(".lantern-wrap"),
      { opacity: 0, y: 50, scale: 0.8 },
      { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.15, ease: "back.out(1.5)", delay: 0.2 }
    );
    gsap.fromTo(sceneEl.querySelector(".dua-display-container"),
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", delay: 0.6 }
    );
  } 
  else if (sceneId === "letter") {
    gsap.fromTo(sceneEl.querySelectorAll(".letter-header > *"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }
    );
    gsap.fromTo(sceneEl.querySelector(".envelope-scene"),
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1, ease: "power2.out", delay: 0.3 }
    );
  } 
  else if (sceneId === "final") {
    gsap.fromTo(sceneEl.querySelectorAll(".final-content > *"),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.2, ease: "power2.out" }
    );
  }
}

// Reset state and return to top
function restartJourney() {
  // Reset gift scene
  const giftBox = document.getElementById("giftBox");
  const giftIntro = document.getElementById("giftIntro");
  const questionCard = document.getElementById("questionCard");
  const noBtn = document.getElementById("noBtn");

  isBoxOpening = false;
  if (giftBox) {
    giftBox.classList.remove("shaking");
    const lid = giftBox.querySelector(".gift-lid");
    if (lid) gsap.set(lid, { clearProps: "all" });
    gsap.set(giftBox, { clearProps: "all" });
  }
  if (giftIntro) {
    giftIntro.style.display = "block";
    giftIntro.style.opacity = 1;
    giftIntro.style.transform = "translateY(0px)";
  }
  if (questionCard) {
    questionCard.style.display = "none";
    questionCard.style.opacity = 0;
    questionCard.style.transform = "scale(0.8)";
  }
  if (noBtn) {
    noBtn.style.position = "";
    noBtn.style.left = "";
    noBtn.style.top = "";
  }

  // Envelope reset
  const envelope = document.getElementById("envelopeWrapper").querySelector(".envelope");
  const paper = document.getElementById("paperLetter");
  const finalBtn = document.getElementById("finalBtn");
  
  envelope.classList.remove("open");
  paper.removeAttribute("style");
  finalBtn.style.opacity = 0;
  finalBtn.style.pointerEvents = "none";
  finalBtn.style.transform = "translateY(20px)";

  // Lanterns reset
  document.querySelectorAll(".lantern-wrap").forEach(l => l.classList.remove("active"));
  document.getElementById("duaText").innerText = "Select a floating lantern to read the dua...";
  document.getElementById("duaSubtext").innerText = "";

  goToScene("giftScene");
}


/* ==========================================================================
   4. Scene 2: 3D Flight Arc Path Animation
   ========================================================================== */
function animateFlight() {
  const pathGlow = document.getElementById("flightPathGlow");
  const plane = document.getElementById("plane");
  if (!pathGlow || !plane) return;

  const pathLength = pathGlow.getTotalLength();

  gsap.set(pathGlow, {
    strokeDasharray: pathLength,
    strokeDashoffset: pathLength
  });
  
  gsap.set(plane, { opacity: 0, scale: 0.5 });

  gsap.to(pathGlow, {
    strokeDashoffset: 0,
    duration: 3,
    ease: "power2.out"
  });

  const flightObj = { progress: 0 };
  
  gsap.to(flightObj, {
    progress: 1,
    duration: 3,
    ease: "power2.out",
    onStart: () => {
      gsap.to(plane, { opacity: 1, scale: 1, duration: 0.3 });
    },
    onUpdate: () => {
      const currentLength = flightObj.progress * pathLength;
      const point = pathGlow.getPointAtLength(currentLength);
      
      const lookAhead = Math.min(pathLength, currentLength + 2);
      const pointAhead = pathGlow.getPointAtLength(lookAhead);
      const angle = Math.atan2(pointAhead.y - point.y, pointAhead.x - point.x) * (180 / Math.PI);
      
      const earthEl = document.querySelector(".earth-3d");
      const scale = earthEl ? earthEl.offsetWidth / 400 : 1;
      
      gsap.set(plane, {
        left: point.x * scale,
        top: point.y * scale,
        rotation: angle + 45,
        transformOrigin: "center"
      });
    },
    onComplete: () => {
      gsap.to(plane, {
        opacity: 0.4,
        scale: 0.8,
        duration: 0.8
      });
    }
  });
}


/* ==========================================================================
   5. Scene 3: 3D Mouse Interactive Card Tilt
   ========================================================================== */
const cardWraps = document.querySelectorAll(".memory-card-wrap");

cardWraps.forEach((wrap) => {
  const card = wrap.querySelector(".memory-card");

  wrap.addEventListener("mousemove", (e) => {
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotX = ((y - centerY) / centerY) * -12;
    const rotY = ((x - centerX) / centerX) * 12;

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);

    gsap.to(card, {
      rotateX: rotX,
      rotateY: rotY,
      scale: 1.03,
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto"
    });
  });

  wrap.addEventListener("mouseleave", () => {
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.6,
      ease: "power2.out",
      overwrite: "auto"
    });
  });
});


/* ==========================================================================
   6. Scene 4: Floating Dua Board Interactivity
   ========================================================================== */
const duaSubtextMap = {
  protection: "Ya Allah, guide every step you take, keep you safe wherever you go, protect you from every hardship, and surround you with Your endless mercy. Fill your heart with peace, strengthen your faith, and bless every path You have written for you. Ameen Ya Rabb 🤲🤍.",
  acceptance: "Ya Allah, accept every sincere dua you make, fulfill the prayers that are best for you, grant you sabr in every trial, and bless your life with happiness, barakah, and contentment. May your heart always find comfort in Your mercy. Ameen 🤍✨.",
  peace: "Ya Allah, replace every worry with peace, every difficulty with ease, and every fear with hope. Fill your heart with tranquility, strengthen your trust in You, and let your days be filled with happiness and gratitude. Ameen Ya Rabb 🤲💜.",
  safety: "Ya Allah, watch over you wherever you are, protect you on every journey, keep you and your loved ones safe, and surround you with people who bring goodness into your life. May you always remain under Your care and protection. Ameen 🤍✨."
};

function showDua(id, mainText, element) {
  document.querySelectorAll(".lantern-wrap").forEach(l => l.classList.remove("active"));
  element.classList.add("active");

  const duaText = document.getElementById("duaText");
  const duaSubtext = document.getElementById("duaSubtext");
  
  const tl = gsap.timeline();
  tl.to([duaText, duaSubtext], { opacity: 0, y: 10, duration: 0.2 })
    .call(() => {
      duaText.innerText = mainText;
      duaSubtext.innerText = duaSubtextMap[id] || "";
    })
    .to([duaText, duaSubtext], { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
}


/* ==========================================================================
   7. Scene 5: Interactive 3D Envelope Unfolding
   ========================================================================== */
function openLetter() {
  const envelope = document.getElementById("envelopeWrapper").querySelector(".envelope");
  const paper = document.getElementById("paperLetter");
  const finalBtn = document.getElementById("finalBtn");

  if (envelope.classList.contains("open")) return;

  envelope.classList.add("open");

  if (bgMusic.paused) {
    playMusic();
  }

  const tl = gsap.timeline();
  
  tl.to(paper, {
    z: 10,
    duration: 0.3
  })
  .to(paper, {
    y: -200,
    z: 80,
    rotateX: -5,
    scale: 1.12,
    opacity: 1, // Fade in letter as it slides up out of the envelope
    duration: 1.2,
    ease: "back.out(1.2)",
    delay: 0.5
  })
  .to(finalBtn, {
    opacity: 1,
    y: 0,
    pointerEvents: "auto",
    duration: 0.8,
    ease: "power2.out"
  });
}

// Initialize gift scene elements on first run
window.addEventListener("DOMContentLoaded", () => {
  triggerSceneAnimations("giftScene");
});

/* ==========================================================================
   8. Gift Box & Runaway Button Interactions
   ========================================================================== */
let isBoxOpening = false;

function openGiftBox() {
  if (isBoxOpening) return;
  isBoxOpening = true;

  const giftBox = document.getElementById("giftBox");
  const giftIntro = document.getElementById("giftIntro");
  const questionCard = document.getElementById("questionCard");

  if (bgMusic && bgMusic.paused) {
    playMusic();
  }

  // Shaking animation
  giftBox.classList.add("shaking");

  setTimeout(() => {
    giftBox.classList.remove("shaking");

    const tl = gsap.timeline();
    
    // Lid flies off
    tl.to(giftBox.querySelector(".gift-lid"), {
      y: -150,
      rotationX: 180,
      rotationY: 45,
      scale: 0.8,
      opacity: 0,
      duration: 0.8,
      ease: "power2.inOut"
    });

    // Box body vanishes
    tl.to(giftBox, {
      scale: 0,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in"
    }, "-=0.3");

    tl.to(giftIntro, {
      opacity: 0,
      y: -20,
      duration: 0.4,
      onComplete: () => {
        giftIntro.style.display = "none";
      }
    }, "-=0.4");

    // Tiny confetti burst from center of box
    tl.call(() => {
      const rect = giftBox.getBoundingClientRect();
      fireConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);
    });

    // Reveal question card
    tl.call(() => {
      questionCard.style.display = "flex";
      gsap.to(questionCard, {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: "back.out(1.4)"
      });
      initRunawayButton();
    });
  }, 1000);
}

function initRunawayButton() {
  const noBtn = document.getElementById("noBtn");
  if (!noBtn) return;

  noBtn.addEventListener("mouseover", moveNoButton);
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    moveNoButton(e);
  });
}

function moveNoButton(e) {
  const noBtn = document.getElementById("noBtn");
  if (!noBtn) return;

  const btnWidth = noBtn.offsetWidth || 100;
  const btnHeight = noBtn.offsetHeight || 44;
  const padding = 80;
  
  const maxX = window.innerWidth - btnWidth - padding;
  const maxY = window.innerHeight - btnHeight - padding;
  
  let newX = Math.random() * maxX + padding / 2;
  let newY = Math.random() * maxY + padding / 2;
  
  const clientX = e.clientX || (e.touches && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0].clientY);
  
  if (clientX && clientY) {
    const dist = Math.hypot(newX - clientX, newY - clientY);
    if (dist < 150) {
      newX = (newX + 250) % maxX;
      newY = (newY + 250) % maxY;
      if (newX < padding / 2) newX = padding / 2;
      if (newY < padding / 2) newY = padding / 2;
    }
  }

  noBtn.style.position = "fixed";
  
  gsap.to(noBtn, {
    left: newX,
    top: newY,
    duration: 0.3,
    ease: "power2.out"
  });
}

function acceptSurprise() {
  fireConfetti(window.innerWidth / 2, window.innerHeight / 2, 120);
  setTimeout(() => {
    goToScene("intro");
  }, 500);
}

/* ==========================================================================
   9. Canvas Confetti Engine
   ========================================================================== */
let confettiCanvas = null;
let confettiCtx = null;
let confettiParticles = [];
let confettiAnimationId = null;

function initConfetti() {
  if (confettiCanvas) return;
  confettiCanvas = document.createElement("canvas");
  confettiCanvas.id = "confettiCanvas";
  confettiCanvas.style.position = "fixed";
  confettiCanvas.style.inset = "0";
  confettiCanvas.style.pointerEvents = "none";
  confettiCanvas.style.zIndex = "9999";
  document.body.appendChild(confettiCanvas);
  confettiCtx = confettiCanvas.getContext("2d");
  
  window.addEventListener("resize", () => {
    if (confettiCanvas) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
  });
}

function fireConfetti(x, y, count = 100) {
  initConfetti();
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  
  const colors = ["#ff3366", "#ffd700", "#33ccff", "#33ff99", "#ff99ff", "#ff6600"];
  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 15,
      vy: (Math.random() - 0.7) * 15 - 5,
      r: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? "circle" : "square",
      gravity: 0.2,
      friction: 0.98
    });
  }
  
  if (!confettiAnimationId) {
    animateConfetti();
  }
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.vx *= p.friction;
    p.vy *= p.friction;
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.opacity -= 0.01;
    
    if (p.opacity <= 0 || p.y > confettiCanvas.height) {
      confettiParticles.splice(i, 1);
      continue;
    }
    
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rotation * Math.PI / 180);
    confettiCtx.globalAlpha = p.opacity;
    confettiCtx.fillStyle = p.color;
    
    if (p.shape === "circle") {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.r, 0, Math.PI * 2);
      confettiCtx.fill();
    } else {
      confettiCtx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
    }
    
    confettiCtx.restore();
  }
  
  if (confettiParticles.length > 0) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimationId = null;
    if (confettiCanvas) {
      confettiCanvas.remove();
      confettiCanvas = null;
    }
  }
}
