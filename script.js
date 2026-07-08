/* script.js
   Minimal behavioral fixes:
   - Wait for DOMContentLoaded so elements exist.
   - Defensive checks for required elements (prints console errors if missing).
   - Ensure overlay doesn't block the button until we intentionally activate it.
   - Clean, commented, and preserves the original visual effects/animations.
*/

(function() {
  // Helpful console trace to confirm script loaded
  // If you don't see this message in console, the script wasn't loaded.
  console.log('Valentine script loaded (before init)');

  // Run only after DOM is ready — this prevents getElementById from returning null
  document.addEventListener('DOMContentLoaded', () => {
    try {
      console.log('Valentine script initialized');

      // --------- Configurable values (edit easily) ----------
      const config = {
        starCount: 200,
        heartFloatBase: 6000,
        particleCount: 40,
        modalExtraHearts: 12,
      };

      // --------- DOM references (guarded) ----------
      const canvas = document.getElementById('bgCanvas');
      const openBtn = document.getElementById('openBtn');
      const overlay = document.getElementById('overlay');
      const modal = document.getElementById('loveModal');
      const closeBtn = modal ? modal.querySelector('#closeBtn') : null;
      const modalContent = modal ? modal.querySelector('.modal-content') : null;
      const bigHeart = document.getElementById('bigHeart');

      // sanity checks: if any critical element is missing, log and stop safely
      if (!canvas) {
        console.error('Missing element: #bgCanvas — script will stop.');
        return;
      }
      if (!openBtn) {
        console.error('Missing element: #openBtn — button event cannot be attached.');
        return;
      }
      if (!overlay) {
        console.error('Missing element: #overlay — overlay/close behavior may fail.');
        return;
      }
      if (!modal || !modalContent || !closeBtn) {
        console.error('Missing modal or modal parts (#loveModal, .modal-content, #closeBtn).');
        // We will continue, but modal open/close won't work until fixed.
      }

      // Canvas setup
      const ctx = canvas.getContext('2d');
      function resizeCanvas(){
        canvas.width = innerWidth * devicePixelRatio;
        canvas.height = innerHeight * devicePixelRatio;
        canvas.style.width = innerWidth + 'px';
        canvas.style.height = innerHeight + 'px';
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      }
      addEventListener('resize', resizeCanvas);
      resizeCanvas();

      // Minimal re-implementation of animations/emitters preserved from original
      // Star class (twinkling)
      let perfTime = 0;
      class Star {
        constructor(){
          this.reset(true);
        }
        reset(init=false){
          this.x = Math.random() * innerWidth;
          this.y = Math.random() * innerHeight;
          this.r = Math.random()*1.6 + 0.2;
          this.alpha = Math.random() * 0.9 + 0.1;
          this.twinkleSpeed = Math.random()*0.02 + 0.003;
        }
        update(){
          this.alpha += Math.sin(perfTime * this.twinkleSpeed) * 0.005;
          this.alpha = Math.min(1, Math.max(0.05, this.alpha));
          this.y -= 0.02;
          if (this.y < -10) this.reset();
        }
        draw(){
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,255,255,${this.alpha})`;
          ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
          ctx.fill();
        }
      }

      const stars = [];
      for (let i=0;i<config.starCount;i++) stars.push(new Star());

      // Particles near the big heart
      class Particle {
        constructor(x,y){
          this.x = x + (Math.random()-0.5)*80;
          this.y = y + (Math.random()-0.5)*80;
          this.vx = (Math.random()-0.5) * 1.2;
          this.vy = (Math.random()*-0.8) - 0.2;
          this.life = Math.random()*90 + 40;
          this.size = Math.random()*2.6 + 0.6;
          this.hue = 340 + Math.random()*20;
        }
        update(){
          this.x += this.vx;
          this.y += this.vy;
          this.vy -= 0.005;
          this.life--;
        }
        draw(){
          const alpha = Math.max(0, this.life / 140);
          ctx.beginPath();
          ctx.fillStyle = `hsla(${this.hue},90%,60%,${alpha})`;
          ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
          ctx.fill();
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,215,0,${alpha*0.05})`;
          ctx.arc(this.x, this.y, this.size*5, 0, Math.PI*2);
          ctx.fill();
        }
      }
      const particles = [];

      // Floating heart DOM spawn (keeps original behavior)
      function spawnFloatingHeart(x, y, size=20, duration=7000){
        const h = document.createElement('div');
        h.className = 'float-heart';
        h.style.left = x + 'px';
        h.style.top = y + 'px';
        h.style.width = size + 'px';
        h.style.height = size + 'px';
        const driftX = (Math.random()-0.5) * 60;
        const rotate = (Math.random()-0.5) * 60;
        const toY = y - (Math.random()*120 + 240);
        const start = performance.now();
        const animDuration = duration + Math.random()*2000 - 800;
        const initialOpacity = 0.95;
        document.body.appendChild(h);
        function animate(now){
          const t = (now - start) / animDuration;
          if (t >= 1) { h.remove(); return; }
          const eased = 1 - Math.pow(1 - t, 1.4);
          const curY = y + (toY - y) * eased;
          const curX = x + driftX * eased;
          h.style.transform = `translate(-50%,-50%) translate(${curX - x}px, ${curY - y}px) rotate(${rotate * eased}deg) scale(${1 - 0.18*eased})`;
          h.style.opacity = (initialOpacity * (1 - eased)).toString();
          requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
      }

      // Background decorative hearts
      setInterval(()=> {
        if (Math.random() < 0.5){
          const x = 40 + Math.random()*(innerWidth-80);
          const y = innerHeight + 12;
          spawnFloatingHeart(x,y,14, 8000 + Math.random()*5000);
        }
      }, 900);

      // Animation loop
      let lastTime = performance.now();
      function animate(now){
        const dt = now - lastTime;
        lastTime = now;
        perfTime += dt * 0.001;

        ctx.clearRect(0,0,innerWidth,innerHeight);

        // subtle vignette glow (keep visuals)
        const g = ctx.createRadialGradient(innerWidth*0.5, innerHeight*0.45, innerWidth*0.2, innerWidth*0.5, innerHeight*0.45, innerWidth*0.9);
        g.addColorStop(0, 'rgba(255,255,255,0.0)');
        g.addColorStop(1, 'rgba(0,0,0,0.06)');
        ctx.fillStyle = g;
        ctx.fillRect(0,0,innerWidth,innerHeight);

        for (let s of stars){ s.update(); s.draw(); }

        for (let i = particles.length - 1; i >= 0; i--){
          const p = particles[i];
          p.update();
          p.draw();
          if (p.life <= 0) particles.splice(i,1);
        }

        // emit particles near bigHeart if it exists
        if (bigHeart){
          const rect = bigHeart.getBoundingClientRect();
          const hx = rect.left + rect.width / 2;
          const hy = rect.top + rect.height / 2;
          if (Math.random() < 0.12){
            particles.push(new Particle(hx + (Math.random()-0.5)*20, hy + (Math.random()-0.5)*20));
          }
        }

        requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);

      // ---------- Button ripple + modal open ----------
      openBtn.addEventListener('click', (e) => {
        // ripple effect (non-critical)
        const rect = openBtn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height) * 1.6;
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
        openBtn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());

        // darken background slightly and make overlay accept clicks
        overlay.style.background = 'rgba(0,0,0,0.34)';
        overlay.style.pointerEvents = 'auto';
        // raise overlay above content but below modal (modal z-index is 10 in CSS)
        overlay.style.zIndex = '9';

        // show modal (use hidden attribute + CSS transitions)
        if (modal) {
          modal.hidden = false;
          // small timeout so CSS transitions can start from initial style
          requestAnimationFrame(() => {
            modal.classList.add('open');
            modalContent && modalContent.classList && modalContent.classList.add('open');
          });
        } else {
          console.warn('Modal element not found; cannot open.');
        }

        // spawn some hearts + particles when modal opens
        if (bigHeart) {
          const rect = bigHeart.getBoundingClientRect();
          const cx = rect.left + rect.width/2;
          const cy = rect.top + rect.height/2;
          for (let i=0;i<config.particleCount;i++) particles.push(new Particle(cx, cy));
        }
        for (let i=0;i<config.modalExtraHearts;i++){
          const x = innerWidth*0.1 + Math.random()*innerWidth*0.8;
          const y = innerHeight + 10 + Math.random()*120;
          setTimeout(()=>spawnFloatingHeart(x,y,14 + Math.random()*12, 5000 + Math.random()*4000), i*160);
        }

        // focus close button for accessibility
        setTimeout(()=> closeBtn && closeBtn.focus(), 300);
      });

      // Close function (smoothly hide)
      function closeModal(){
        // lower overlay and hide it after transition
        overlay.style.background = 'rgba(0,0,0,0)';
        overlay.style.pointerEvents = 'none';
        // lower z-index after transition delay so it doesn't block while fading out
        setTimeout(()=> overlay.style.zIndex = '0', 360);

        if (modal) {
          modal.classList.remove('open');
          modalContent && modalContent.classList && modalContent.classList.remove('open');
          setTimeout(()=> modal.hidden = true, 360);
        }
      }

      // Close button + overlay click + Esc key
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      overlay.addEventListener('click', closeModal);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
      });

      // quick emitter near big heart
      setInterval(()=> {
        if (Math.random() < 0.7 && bigHeart) {
          const rect = bigHeart.getBoundingClientRect();
          const x = rect.left + rect.width/2 + (Math.random()-0.5)*40;
          const y = rect.top + rect.height/2 + (Math.random()-0.5)*40;
          spawnFloatingHeart(x, y, 12 + Math.random()*8, 4200 + Math.random()*3000);
        }
      }, 800);

      // Accessibility: minimal focus-trap for modal
      if (modal){
        modal.addEventListener('keydown', (e) => {
          if (e.key === 'Tab'){
            const focusables = Array.from(modal.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.hasAttribute('disabled'));
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first){
              last.focus();
              e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === last){
              first.focus();
              e.preventDefault();
            }
          }
        });
      }

      // Optional music example (kept commented)
      /*
      const bgAudio = new Audio('audio/love.mp3');
      bgAudio.loop = true;
      bgAudio.volume = 0.5;
      openBtn.addEventListener('click', () => {
        bgAudio.play().catch(err => console.log('Audio play blocked', err));
      });
      */

    } catch (err) {
      // If anything unexpected throws, surface it to console so the user can see it.
      console.error('Unexpected error initializing Valentine script:', err);
    }
  }); // DOMContentLoaded
})();