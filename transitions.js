(function(){
  const DURATION = 400;
  const el = document.getElementById('page-transition');

  function basename(path){ return (path || '').split('/').pop().split('?')[0].split('#')[0] || 'index.html'; }

  function getOrder(){
    return Array.from(document.querySelectorAll('.nav-links a')).map(a => {
      const href = a.getAttribute('href');
      return (href ? href.split('/').pop().split('?')[0].split('#')[0] : (location.pathname.split('/').pop() || 'index.html')) || 'index.html';
    });
  }

  function hide() { if (!el) return; el.classList.add('pt-hidden'); el.classList.remove('pt-animate'); el.removeAttribute('data-direction'); }
  function show(dir = 'forward') { if (!el) return; el.dataset.direction = dir; el.classList.remove('pt-hidden'); el.classList.remove('pt-animate'); void el.offsetWidth; el.classList.add('pt-animate'); }

  window.addEventListener('DOMContentLoaded', function(){ requestAnimationFrame(hide); });

  document.addEventListener('click', function(e){
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) return;
    if (!href.endsWith('.html')) return;

    const current = basename(location.pathname);
    const target = basename(href);
    if (current === target) return;

    e.preventDefault();

    const ORDER = getOrder();
    const currentIndex = ORDER.indexOf(current);
    const targetIndex = ORDER.indexOf(target);
    const dir = (targetIndex > currentIndex || currentIndex === -1 || targetIndex === -1) ? 'forward' : 'reverse';

    try { sessionStorage.setItem('pt-out', JSON.stringify({dir: dir, ts: Date.now()})); } catch (err) {}

    show(dir);
    setTimeout(()=> location.href = href, DURATION);
  }, true);

  window.addEventListener('pageshow', function(e){
    try {
      const raw = sessionStorage.getItem('pt-out');
      if (raw) {
        const obj = JSON.parse(raw);
        if (Date.now() - obj.ts < 2000) { sessionStorage.removeItem('pt-out'); return; }
      }
    } catch(ex) {}

    const ref = document.referrer;
    if (!ref) return;
    const refBase = basename(ref.split('/').pop());
    const current = basename(location.pathname);

    const ORDER = getOrder();
    const refIndex = ORDER.indexOf(refBase);
    const curIndex = ORDER.indexOf(current);
    if (refIndex === -1 || curIndex === -1 || refIndex === curIndex) return;

    const dir = (curIndex > refIndex) ? 'forward' : 'reverse';
    show(dir);
    el.classList.add('pt-entry');
    setTimeout(()=> { el.classList.remove('pt-entry'); hide(); }, Math.min(900, DURATION + 600));
  });

})();
