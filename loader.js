/* DILUX — opening curtain. Once per session, hands over as soon as the page is ready. */
(function () {
  var el = document.getElementById('dlx-ldr');
  if (!el) return;
  var root = document.documentElement;
  if (root.classList.contains('dlx-skip')) { el.remove(); return; }
  var bar = el.querySelector('.dlx-ldr__bar i');
  var pct = el.querySelector('.dlx-ldr__pct');
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var done = false, shown = 0, iv;
  function set(p) { if (p < shown) return; shown = p; bar.style.width = p + '%'; pct.textContent = Math.round(p); }
  var imgs = [].slice.call(document.images), total = imgs.length;
  function tick() {
    var n = 0;
    for (var i = 0; i < imgs.length; i++) if (imgs[i].complete && imgs[i].naturalWidth > 0) n++;
    set(total ? Math.min(92, (n / total) * 92) : 45);
  }
  for (var i = 0; i < imgs.length; i++) { if (imgs[i].complete) continue; imgs[i].addEventListener('load', tick); imgs[i].addEventListener('error', tick); }
  iv = setInterval(tick, 120); tick();
  function close() {
    if (done) return;
    done = true; clearInterval(iv); set(100);
    try { sessionStorage.setItem('dilux:opened', '1'); } catch (e) {}
    if (window.gsap && !rm) {
      window.gsap.timeline({ onComplete: function () { el.remove(); } })
        .to('.dlx-ldr__pct', { opacity: 0, duration: .2 }, 0)
        .to('.dlx-ldr__bar', { opacity: 0, duration: .2 }, 0)
        .to('.dlx-ldr__mark', { y: -8, opacity: 0, duration: .45, ease: 'power2.inOut' }, .05)
        .to(el, { yPercent: -100, duration: .7, ease: 'power3.inOut' }, .2);
    } else {
      el.style.transition = 'opacity .35s linear'; el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 380);
    }
  }
  function ready() { if (document.fonts && document.fonts.ready) document.fonts.ready.then(close); else close(); }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  setTimeout(close, 12000);
})();
