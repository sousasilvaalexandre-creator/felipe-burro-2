/* ─── BACKGROUND CANVAS ─────────────────────────────────── */
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let W, H;
const particles = [];
const lines = [];

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// Particles
class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.r = Math.random() * 1.5 + 0.3;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.4 + 0.1;
        this.color = Math.random() > 0.5 ? '255,45,45' : '0,200,255';
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
        ctx.fill();
    }
}

// Circuit lines
class CircuitLine {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.length = Math.random() * 200 + 80;
        this.progress = 0;
        this.speed = Math.random() * 0.5 + 0.2;
        this.dir = Math.random() > 0.5 ? 'h' : 'v';
        this.color = Math.random() > 0.5 ? '255,45,45' : '0,200,255';
        this.alpha = Math.random() * 0.2 + 0.05;
        this.done = false;
    }
    update() {
        this.progress += this.speed;
        if (this.progress >= this.length) {
            setTimeout(() => this.reset(), Math.random() * 3000);
            this.done = true;
        }
    }
    draw() {
        const p = Math.min(this.progress, this.length);
        ctx.beginPath();
        if (this.dir === 'h') {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + p, this.y);
        } else {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x, this.y + p);
        }
        ctx.strokeStyle = `rgba(${this.color},${this.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

for (let i = 0; i < 80; i++) particles.push(new Particle());
for (let i = 0; i < 20; i++) {
    const l = new CircuitLine();
    l.progress = Math.random() * l.length;
    lines.push(l);
}

function animateBg() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    lines.forEach(l => {
        if (!l.done) {
            l.update();
            l.draw();
        }
    });
    requestAnimationFrame(animateBg);
}
animateBg();

/* ─── NAVBAR SCROLL ─────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
}, { passive: true });

/* ─── HAMBURGER ─────────────────────────────────────────── */
document.getElementById('hamburger').addEventListener('click', () => {
    navbar.classList.toggle('nav-open');
});

/* ─── SMOOTH SCROLL ─────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
            e.preventDefault();
            navbar.classList.remove('nav-open');
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ─── REVEAL ON SCROLL ──────────────────────────────────── */
const reveals = document.querySelectorAll(
    '.motor-card, .comp-card, .tempo-card, .fact-card, .detail-grid, .section-header'
);
reveals.forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('reveal-delay-1');
    if (i % 3 === 2) el.classList.add('reveal-delay-2');
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });

reveals.forEach(el => observer.observe(el));

/* ─── COUNTER ANIMATION ─────────────────────────────────── */
const counters = document.querySelectorAll('.stat-num[data-target]');
const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const target = +el.dataset.target;
            const start = Date.now();
            const duration = 1500;
            const step = () => {
                const elapsed = Date.now() - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(eased * target);
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            counterObs.unobserve(el);
        }
    });
}, { threshold: 0.5 });

counters.forEach(c => counterObs.observe(c));

/* ─── NEON GLOW PULSE ON HERO ───────────────────────────── */
const heroBg = document.querySelector('.hero-bg-engine');
let pulse = 0;
setInterval(() => {
    pulse = (pulse + 1) % 360;
    const r = 8 + Math.sin(pulse * Math.PI / 180) * 2;
    const b = 6 + Math.cos(pulse * Math.PI / 180) * 2;
    if (heroBg) {
        heroBg.style.background = `
      radial-gradient(ellipse 60% 60% at 70% 50%, rgba(255,45,45,${r/100}) 0%, transparent 70%),
      radial-gradient(ellipse 50% 50% at 30% 50%, rgba(0,200,255,${b/100}) 0%, transparent 70%)
    `;
    }
}, 30);

/* ─── TILT EFFECT ON CARDS ──────────────────────────────── */
document.querySelectorAll('.motor-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        card.style.transform = `
      translateY(-8px)
      rotateX(${-dy * 4}deg)
      rotateY(${dx * 4}deg)
    `;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

/* ─── ACTIVE NAV LINK ───────────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.style.color = '';
                if (link.getAttribute('href') === '#' + entry.target.id) {
                    link.style.color = '#fff';
                }
            });
        }
    });
}, { threshold: 0.4 });

sections.forEach(s => sectionObs.observe(s));

/* ─── SCROLL PROGRESS LINE ──────────────────────────────── */
const progressBar = document.createElement('div');
progressBar.style.cssText = `
  position: fixed;
  top: 0; left: 0;
  height: 2px;
  background: linear-gradient(90deg, #FF2D2D, #00C8FF);
  z-index: 200;
  transition: width 0.1s;
  width: 0%;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    progressBar.style.width = progress + '%';
}, { passive: true });