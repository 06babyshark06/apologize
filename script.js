const WEB3FORMS_ACCESS_KEY = "bf8ff39f-2dd2-437c-b61e-c147cb6edc1d";

// --- Background Heart Floating Animation ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let hearts = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class FloatingHeart {
  constructor() {
    this.reset(true);
  }

  reset(initial = false) {
    this.x = Math.random() * canvas.width;
    this.y = initial ? Math.random() * canvas.height : canvas.height + 20;
    this.size = Math.random() * 15 + 10; // 10px to 25px
    this.speedY = Math.random() * 1.2 + 0.6;
    this.speedX = Math.sin(Math.random() * Math.PI * 2) * 0.5;
    this.opacity = Math.random() * 0.5 + 0.2;
    this.opacitySpeed = 0.002;
    this.scale = Math.random() * 0.6 + 0.4;
    this.swingSpeed = Math.random() * 0.02 + 0.01;
    this.swingAngle = Math.random() * Math.PI * 2;
  }

  update() {
    this.y -= this.speedY;
    this.swingAngle += this.swingSpeed;
    this.x += Math.sin(this.swingAngle) * 0.8;

    // Slowly fade out near the top
    if (this.y < canvas.height * 0.2) {
      this.opacity -= 0.008;
    }

    if (this.y < -20 || this.opacity <= 0 || this.x < -20 || this.x > canvas.width + 20) {
      this.reset();
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, this.scale);
    ctx.beginPath();
    ctx.fillStyle = `rgba(255, 94, 126, ${this.opacity})`;
    
    // Heart Drawing Path
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
    ctx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
    ctx.fill();
    ctx.restore();
  }
}

// Initialize floating hearts
const numHearts = Math.min(50, Math.floor(window.innerWidth / 15));
for (let i = 0; i < numHearts; i++) {
  hearts.push(new FloatingHeart());
}

function animateBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  hearts.forEach(heart => {
    heart.update();
    heart.draw();
  });
  
  requestAnimationFrame(animateBackground);
}
animateBackground();


// --- Heart Confetti Explosion Animation ---
const confettiCanvas = document.getElementById('confetti-canvas');
const cCtx = confettiCanvas.getContext('2d');
let confettis = [];
let isConfettiActive = false;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfettiCanvas);
resizeConfettiCanvas();

class HeartConfetti {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 18 + 8;
    this.speedX = (Math.random() - 0.5) * 12;
    this.speedY = (Math.random() - 0.7) * 15 - 5;
    this.gravity = 0.3;
    this.opacity = 1;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 10;
    
    // Warm pinks, roses, peaches
    const colors = [
      '#ff5e7e', '#ff7b90', '#ff9aa2', '#ffb7b2', '#ff4066', '#ffd3b6'
    ];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.speedY += this.gravity;
    this.rotation += this.rotationSpeed;
    this.opacity -= 0.012;

    return this.opacity > 0;
  }

  draw() {
    cCtx.save();
    cCtx.translate(this.x, this.y);
    cCtx.rotate((this.rotation * Math.PI) / 180);
    cCtx.beginPath();
    cCtx.fillStyle = this.color;
    cCtx.globalAlpha = this.opacity;
    
    // Heart Path
    cCtx.moveTo(0, 0);
    cCtx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
    cCtx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
    cCtx.fill();
    cCtx.restore();
  }
}

function spawnConfettiExplosion() {
  isConfettiActive = true;
  // Spawn a burst of hearts from multiple locations or center
  const centerX = confettiCanvas.width / 2;
  const centerY = confettiCanvas.height / 2;
  
  for (let i = 0; i < 100; i++) {
    confettis.push(new HeartConfetti(centerX, centerY + 100));
  }
  
  // Also add some random sidebar explosions
  for (let i = 0; i < 30; i++) {
    confettis.push(new HeartConfetti(confettiCanvas.width * 0.2, confettiCanvas.height * 0.7));
    confettis.push(new HeartConfetti(confettiCanvas.width * 0.8, confettiCanvas.height * 0.7));
  }
}

function animateConfetti() {
  if (!isConfettiActive && confettis.length === 0) return;
  
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  
  confettis = confettis.filter(c => {
    const keep = c.update();
    if (keep) c.draw();
    return keep;
  });
  
  if (confettis.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    isConfettiActive = false;
  }
}


// --- Music Player Logic ---
const musicBtn = document.getElementById('music-btn');
const musicIcon = musicBtn.querySelector('.music-icon');
const bgMusic = document.getElementById('bg-music');

bgMusic.volume = 0.36;

let musicStarted = false;

function toggleMusic() {
  if (bgMusic.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
}

function playMusic() {
  bgMusic.play().then(() => {
    musicIcon.classList.remove('paused');
    musicStarted = true;
  }).catch((err) => {
    console.log("Autoplay was blocked by browser. Music will play on user interaction.", err);
  });
}

function pauseMusic() {
  bgMusic.pause();
  musicIcon.classList.add('paused');
}

musicBtn.addEventListener('click', toggleMusic);

// Play music on load if possible
window.addEventListener('DOMContentLoaded', () => {
  playMusic();
});

// Fallback: play on first click anywhere on document
document.addEventListener('click', () => {
  if (!musicStarted) {
    playMusic();
  }
}, { once: true });


// --- Flow and Screens Logic ---

const screenIntro = document.getElementById('screen-intro');
const screenApology = document.getElementById('screen-apology');
const screenHappy = document.getElementById('screen-happy');

const envelope = document.querySelector('.envelope');
const btnOpenEnvelope = document.getElementById('btn-open-envelope');
const apologyTextEl = document.getElementById('apology-text');
const choiceArea = document.getElementById('choice-area');

const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const btnRestart = document.getElementById('btn-restart');

// Letter Content
const letterText = `Chào cậu... 💖

Tớ viết những dòng này vì muốn gửi tới cậu lời xin lỗi chân thành nhất. Mấy ngày qua tớ lỡ làm cậu phiền lòng hoặc giận dỗi, trong lòng tớ cảm thấy bứt rứt lắm. 🥺

Tớ biết mình đôi lúc còn nói năng vụng về hoặc chưa khéo léo. Tớ rất trân trọng khoảng thời gian tụi mình trò chuyện, nên tớ thực sự không muốn làm cậu buồn chút nào cả.

Đừng giận tớ nữa nhé, cười một cái cho tớ xem nào! 🥰

- from antd63 -`;

// Opening the envelope & Transitioning to Apology screen
function handleEnvelopeOpen() {
  envelope.classList.add('open');
  
  // Start the background music on first interaction
  if (!musicStarted) {
    playMusic();
  }

  // Wait for opening animations to complete, then slide screen
  setTimeout(() => {
    screenIntro.classList.remove('active');
    screenApology.classList.add('active');
    
    // Wait for the transition to finish, then type out text
    setTimeout(() => {
      startTypewriter(letterText);
    }, 1000);
  }, 1200);
}

btnOpenEnvelope.addEventListener('click', handleEnvelopeOpen);
envelope.addEventListener('click', handleEnvelopeOpen);

// Typewriter Effect
let typewriterInterval = null;
function startTypewriter(text) {
  apologyTextEl.textContent = '';
  choiceArea.classList.add('hide');
  
  let i = 0;
  typewriterInterval = setInterval(() => {
    if (i < text.length) {
      apologyTextEl.textContent += text.charAt(i);
      i++;
      // Auto scroll down if inside the scrollable card
      const card = apologyTextEl.closest('.scrollable-card');
      if (card) {
        card.scrollTop = card.scrollHeight;
      }
    } else {
      clearInterval(typewriterInterval);
      // Reveal Choice Area smoothly
      choiceArea.classList.remove('hide');
      choiceArea.style.opacity = 0;
      const card = apologyTextEl.closest('.scrollable-card');
      setTimeout(() => {
        choiceArea.style.opacity = 1;
        
        // Scroll to the bottom smoothly to show the buttons automatically!
        if (card) {
          // Attempt to scroll target element into view first
          setTimeout(() => {
            choiceArea.scrollIntoView({ behavior: 'smooth', block: 'end' });
          }, 50);

          // Backup scroll to the absolute bottom + extra padding to ensure comfort on all viewports
          setTimeout(() => {
            card.scrollTo({
              top: card.scrollHeight + 150,
              behavior: 'smooth'
            });
          }, 150);
        }
      }, 50);
    }
  }, 55); // Speed of typing (55ms per char)
}

// --- Escape "No" Button Interaction ---
let yesScale = 1;
let noCount = 0;

function moveNoButton() {
  noCount++;
  const padding = 30;

  // Move the No button to body to escape the card's backdrop-filter stacking context and prevent card scrollbars
  if (btnNo.parentElement !== document.body) {
    const rect = btnNo.getBoundingClientRect();
    btnNo.style.left = `${rect.left}px`;
    btnNo.style.top = `${rect.top}px`;
    btnNo.style.position = 'fixed';
    btnNo.style.zIndex = '1000';
    btnNo.style.margin = '0';
    
    document.body.appendChild(btnNo);
    
    // Force DOM reflow to make the transition apply on the next coordinate change
    btnNo.offsetHeight;
  }

  // On the 5th hover, glide behind the Yes button and fade away
  if (noCount >= 5) {
    const yesRect = btnYes.getBoundingClientRect();
    
    // Center alignment coordinates
    const targetX = yesRect.left + (btnYes.offsetWidth - btnNo.offsetWidth) / 2;
    const targetY = yesRect.top + (btnYes.offsetHeight - btnNo.offsetHeight) / 2;
    
    btnNo.style.zIndex = '1'; // Under the Yes button (z-index: 10)
    btnNo.style.left = `${targetX}px`;
    btnNo.style.top = `${targetY}px`;
    btnNo.style.opacity = '0';
    btnNo.style.transform = 'scale(0.1)';
    btnNo.style.pointerEvents = 'none'; // Prevent further hover triggers
    return;
  }

  const btnWidth = btnNo.offsetWidth;
  const btnHeight = btnNo.offsetHeight;

  const maxX = window.innerWidth - btnWidth - padding;
  const maxY = window.innerHeight - btnHeight - padding;

  let randomX = padding;
  if (maxX > padding) {
    randomX = Math.floor(Math.random() * (maxX - padding)) + padding;
  } else if (window.innerWidth > btnWidth) {
    randomX = Math.max(0, (window.innerWidth - btnWidth) / 2);
  }

  let randomY = padding;
  if (maxY > padding) {
    randomY = Math.floor(Math.random() * (maxY - padding)) + padding;
  } else if (window.innerHeight > btnHeight) {
    randomY = Math.max(0, (window.innerHeight - btnHeight) / 2);
  }

  btnNo.style.left = `${randomX}px`;
  btnNo.style.top = `${randomY}px`;

  // Scale up the Yes button smoothly
  yesScale += 0.25;
  btnYes.style.transform = `scale(${yesScale})`;
  // Add a slight rotation for cute bounce look
  const rotateDeg = (Math.random() - 0.5) * 10;
  btnYes.style.transform += ` rotate(${rotateDeg}deg)`;
  
  // Caps growth to avoid taking over entire screen entirely, but lets it get big
  if (yesScale > 3) {
    btnYes.innerHTML = "Tin anh nhé 😚💕";
  }
}

btnNo.addEventListener('mouseover', moveNoButton);
btnNo.addEventListener('touchstart', (e) => {
  e.preventDefault();
  moveNoButton();
});


// --- Web3Forms Email Notification helper ---
function sendEmailNotification() {
  if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
    console.log("Web3Forms Access Key chưa được cấu hình. Bỏ qua gửi email.");
    return;
  }

  fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: "❤️ Hà Minh Châu đã đồng ý tin tưởng bạn! ❤️",
      from_name: "Thư Xin Lỗi",
      message: `Tin vui từ trang web xin lỗi! 🎉\n\nHà Minh Châu đã bấm nút "Đồng ý luôn! 🥰" lúc ${new Date().toLocaleString('vi-VN')}!\n\nHãy nhanh chóng nhắn tin hoặc gọi điện cho cô ấy nhé! 😉`
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log("Gửi email thông báo qua Web3Forms thành công!");
    } else {
      console.error("Gửi email qua Web3Forms thất bại:", data.message);
    }
  })
  .catch(error => {
    console.error("Lỗi khi kết nối Web3Forms API:", error);
  });
}

// --- Happy Ending Transition ---
btnYes.addEventListener('click', () => {
  screenApology.classList.remove('active');
  screenHappy.classList.add('active');
  
  // Hide the No button immediately since it was appended to document.body
  btnNo.style.display = 'none';
  btnNo.style.opacity = '0';
  btnNo.style.visibility = 'hidden';
  btnNo.style.pointerEvents = 'none';
  btnNo.classList.add('hide');
  
  // Gửi email thông báo ngầm
  sendEmailNotification();
  
  // Make the music sound happier/play if paused
  if (bgMusic.paused) {
    playMusic();
  }

  // Trigger heart fireworks
  spawnConfettiExplosion();
  animateConfetti();
  
  // Set intervals to release small heart bursts periodically
  const burstInterval = setInterval(() => {
    if (screenHappy.classList.contains('active')) {
      for (let i = 0; i < 20; i++) {
        confettis.push(new HeartConfetti(
          Math.random() * confettiCanvas.width,
          confettiCanvas.height + 10
        ));
      }
      if (!isConfettiActive) {
        animateConfetti();
      }
    } else {
      clearInterval(burstInterval);
    }
  }, 1500);
});


// --- Restart Website ---
btnRestart.addEventListener('click', () => {
  // Fade screen back to start
  screenHappy.classList.remove('active');
  screenIntro.classList.add('active');

  // Reset variables and element styles
  envelope.classList.remove('open');
  apologyTextEl.textContent = '';
  choiceArea.classList.add('hide');

  // Restore No button back to flex group flow
  noCount = 0;
  const btnGroup = document.querySelector('.btn-group');
  if (btnGroup) {
    btnGroup.appendChild(btnNo);
  }
  btnNo.style.position = '';
  btnNo.style.left = '';
  btnNo.style.top = '';
  btnNo.style.zIndex = '';
  btnNo.style.margin = '';
  btnNo.style.opacity = '';
  btnNo.style.transform = '';
  btnNo.style.pointerEvents = '';
  btnNo.style.display = '';
  btnNo.style.visibility = '';
  btnNo.classList.remove('hide');

  // Restore Yes button scale and text
  yesScale = 1;
  btnYes.style.transform = 'scale(1)';
  btnYes.style.fontSize = '0.95rem';
  btnYes.innerHTML = "Có! 🥰";

  // Clean confetti canvas
  confettis = [];
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
});
