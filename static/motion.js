(() => {
  'use strict';
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion-toggle');
  const intro = document.querySelector('.map-intro');
  const camera = document.querySelector('#map-camera');
  const marker = document.querySelector('#jaipur-marker');
  const national = document.querySelector('.map-national');
  const local = document.querySelector('.map-local');
  const indiaLabel = document.querySelector('#india-label');
  const chapters = [...document.querySelectorAll('.chapter')];
  const jx = Number(marker.dataset.x), jy = Number(marker.dataset.y);
  let enabled = !preference.matches;
  let saved;
  try { saved = sessionStorage.getItem('bachat-motion'); } catch (_) {}
  if (saved !== null && saved !== undefined) enabled = saved === 'on' && !preference.matches;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const smooth = (a,b,v) => { const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); };
  let queued = false;
  function frame() {
    queued = false;
    if (!enabled) return;
    const nav = parseFloat(getComputedStyle(root).getPropertyValue('--nav-height')) || 86;
    const rect = intro.getBoundingClientRect();
    const visibleHeight = document.querySelector('.map-stage').offsetHeight;
    const progress = clamp((nav-rect.top)/(rect.height-visibleHeight));
    const zoom = smooth(.06,.9,progress);
    const scale = 1 + 5.5*zoom;
    const tx = (500-jx*6.5)*zoom, ty = (470-jy*6.5)*zoom;
    camera.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`);
    marker.setAttribute('transform',`translate(${jx*scale+tx} ${jy*scale+ty})`);
    indiaLabel.style.opacity = 1-smooth(0,.35,progress);
    const n = 1-smooth(.18,.44,progress), l = smooth(.45,.7,progress);
    national.style.opacity = n;
    national.style.visibility = n < .01 ? 'hidden' : 'visible';
    national.style.transform = `translateY(${-20*(1-n)}px)`;
    local.style.opacity = l;
    local.style.visibility = l > .01 ? 'visible' : 'hidden';
    local.style.transform = `translateY(${22*(1-l)}px)`;
    for (const chapter of chapters) {
      const gate = chapter.querySelector('.chapter-gate');
      const r = gate.getBoundingClientRect();
      const stage = chapter.querySelector('.chapter-stage');
      const p = clamp((nav-r.top)/Math.max(1,r.height-stage.offsetHeight));
      const t = chapter.querySelector('.chapter-title');
      t.style.transform = `scale(${1+7*smooth(.08,1,p)})`;
      t.style.opacity = 1-smooth(.08,.78,p);
      chapter.querySelector('.chapter-hint').style.opacity = 1-smooth(0,.3,p);
    }
  }
  const schedule = () => { if (!queued && enabled) { queued=true; requestAnimationFrame(frame); } };
  const cards = [...document.querySelectorAll('.stat-card, .step, .chart-card, .status-card, .gap-metric')];
  cards.forEach((el,i) => { el.classList.add('reveal'); el.style.setProperty('--reveal-delay', `${i%4*65}ms`); });
  const numbers = [...document.querySelectorAll('.stat-number, .gap-value')];
  numbers.forEach(el => { el.dataset.final = el.textContent; });
  function count(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = 'true';
    const target = parseInt(el.dataset.final,10), start=performance.now();
    function step(now) {
      if (!enabled) { el.textContent=el.dataset.final; return; }
      const t=clamp((now-start)/1800);
      el.textContent=`${Math.round(target*(1-Math.pow(1-t,3)))}%`;
      if(t<1) requestAnimationFrame(step);
      else el.textContent=el.dataset.final;
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      if (enabled) entry.target.querySelectorAll('.stat-number, .gap-value').forEach(count);
      observer.unobserve(entry.target);
    }), {threshold:.12});
    cards.forEach(el => observer.observe(el));
  } else cards.forEach(el=>el.classList.add('is-visible'));
  function apply() {
    root.classList.toggle('motion-enabled',enabled);
    root.classList.toggle('motion-off',!enabled);
    toggle.textContent=enabled ? 'Motion: on' : 'Motion: off';
    toggle.setAttribute('aria-pressed',String(!enabled));
    toggle.setAttribute('aria-label', enabled ? 'Turn animations off' : 'Turn animations on');
    if (enabled) {
      numbers.forEach(el => {
        if (el.dataset.counted) return;
        if (el.closest('.is-visible')) count(el);
        else el.textContent='0%';
      });
    }
    if (!enabled) {
      camera.removeAttribute('transform');
      marker.setAttribute('transform',`translate(${jx} ${jy})`);
      indiaLabel.style.opacity=1;
      national.style.cssText=''; local.style.cssText='';
      numbers.forEach(el=>el.textContent=el.dataset.final);
    }
    schedule();
  }
  toggle.addEventListener('click',()=>{
    const anchor = [intro, document.querySelector('#story'), ...chapters].filter(el => el.getBoundingClientRect().top <= innerHeight/2).pop() || intro;
    enabled=!enabled;
    try { sessionStorage.setItem('bachat-motion',enabled?'on':'off'); } catch (_) {}
    apply();
    anchor.scrollIntoView({behavior:'instant', block:'start'});
  });
  preference.addEventListener('change',e=>{ enabled=!e.matches; apply(); });
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.fonts.ready.then(schedule);
  apply();
})();
