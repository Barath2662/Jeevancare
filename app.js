/* ============================================
   Jeevancare.mca — Animations & 3D
   GSAP + ScrollTrigger + Three.js
   ============================================ */

(function () {
  'use strict';

  // ─── Three.js: Hero Particle System ───
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create particle geometry — medical cross shape + scattered particles
    const particleCount = 1800;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const accentColor = new THREE.Color(0x00d4aa);
    const purpleColor = new THREE.Color(0x7b61ff);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      if (i < 300) {
        // DNA helix shape
        const t = (i / 300) * Math.PI * 6;
        const radius = 1.2;
        const strand = i % 2 === 0 ? 1 : -1;
        positions[i3] = Math.cos(t) * radius * strand;
        positions[i3 + 1] = (i / 300) * 6 - 3;
        positions[i3 + 2] = Math.sin(t) * radius * strand;
      } else {
        // Scattered background particles
        positions[i3] = (Math.random() - 0.5) * 16;
        positions[i3 + 1] = (Math.random() - 0.5) * 12;
        positions[i3 + 2] = (Math.random() - 0.5) * 10;
      }

      // Color gradient from teal to purple
      const mixFactor = Math.random();
      const color = accentColor.clone().lerp(purpleColor, mixFactor);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = i < 300 ? Math.random() * 3 + 2 : Math.random() * 2 + 0.5;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse interaction
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Animation loop
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.003;

      particles.rotation.y = time * 0.3 + mouseX * 0.1;
      particles.rotation.x = Math.sin(time * 0.5) * 0.1 + mouseY * 0.05;

      // Subtle floating motion for DNA particles
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < 300; i++) {
        const i3 = i * 3;
        pos[i3] += Math.sin(time + i * 0.1) * 0.002;
        pos[i3 + 2] += Math.cos(time + i * 0.1) * 0.002;
      }
      geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }
    animate();

    // Resize handler
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ─── Typing Effect ───
  function initTypingEffect() {
    const textEl = document.getElementById('typingText');
    if (!textEl) return;

    const phrases = [
      '"உங்கள் மருந்து நேரம் — காலை 8am" 💊',
      '"आपकी दवा का समय — सुबह 8 बजे" 💊',
      '"Your medication time — 8am" 💊',
      '"நான் உங்கள் பக்கம் இருக்கிறேன்" 💚',
      '"मैं आपके साथ हूँ" 💚',
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 60;

    function type() {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        textEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 30;
      } else {
        textEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 60;
      }

      if (!isDeleting && charIndex === current.length) {
        typingSpeed = 2000; // pause at end
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 400;
      }

      setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1200);
  }

  // ─── Navbar scroll effect ───
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('mobileToggle');
    const links = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });

    if (toggle && links) {
      toggle.addEventListener('click', () => {
        links.classList.toggle('active');
      });

      // Close menu on link click
      links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          links.classList.remove('active');
        });
      });
    }
  }

  // ─── GSAP Scroll Animations ───
  function initScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // General reveals — fade up
    gsap.utils.toArray('.reveal').forEach((el, i) => {
      gsap.fromTo(el,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
          delay: i % 4 * 0.1,
        }
      );
    });

    // Reveal left
    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, x: -80 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Reveal right
    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, x: 80 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Reveal scale
    gsap.utils.toArray('.reveal-scale').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, scale: 0.85 },
        {
          opacity: 1,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Staggered feature cards
    ScrollTrigger.batch('.feature-card', {
      onEnter: batch => {
        gsap.fromTo(batch,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
        );
      },
      start: 'top 90%',
    });

    // Staggered step cards
    ScrollTrigger.batch('.step-card', {
      onEnter: batch => {
        gsap.fromTo(batch,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out' }
        );
      },
      start: 'top 88%',
    });

    // Staggered testimonials
    ScrollTrigger.batch('.testimonial-card', {
      onEnter: batch => {
        gsap.fromTo(batch,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
        );
      },
      start: 'top 88%',
    });

    // Timeline bar fill animation
    const timelineFill = document.getElementById('timelineFill');
    if (timelineFill) {
      gsap.to(timelineFill, {
        width: '100%',
        duration: 2.5,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: timelineFill,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    }

    // Chat messages stagger in
    ScrollTrigger.create({
      trigger: '#chatMessages',
      start: 'top 80%',
      onEnter: () => {
        gsap.fromTo('#chatMessages .msg',
          { opacity: 0, y: 20, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.3, ease: 'back.out(1.2)' }
        );
      },
    });

    // Hero sequence
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
      .fromTo('.hero-badge', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7 })
      .fromTo('.hero-title', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
      .fromTo('.hero-subtitle', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
      .fromTo('.hero-typing', { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.3')
      .fromTo('.hero-actions', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.2');
  }

  // ─── Stat Counter Animation ───
  function initCounters() {
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target);
          const suffix = el.dataset.suffix || '';
          let current = 0;
          const duration = 2000;
          const increment = target / (duration / 16);

          function updateCounter() {
            current += increment;
            if (current >= target) {
              current = target;
              el.textContent = target + suffix;
              return;
            }
            el.textContent = Math.floor(current) + suffix;
            requestAnimationFrame(updateCounter);
          }

          updateCounter();
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => observer.observe(el));
  }

  // ─── Smooth scroll for anchor links ───
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ─── Initialize Everything ───
  document.addEventListener('DOMContentLoaded', () => {
    initHeroCanvas();
    initTypingEffect();
    initNavbar();
    initSmoothScroll();
    initCounters();

    // Small delay for GSAP to ensure DOM is fully painted
    requestAnimationFrame(() => {
      initScrollAnimations();
    });
  });

})();
