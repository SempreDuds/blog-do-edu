(() => {
  const main = document.querySelector('#content');
  const content = main && main.querySelector('.content');
  if (!content) return;
  const progress = document.querySelector('.journal-reading-progress');
  const bar = progress.querySelector('span');
  const status = document.querySelector('#edu-reader-status');
  const focusToggle = document.querySelector('#edu-focus-toggle');
  const disclosure = document.querySelector('#edu-reader-disclosure');
  const trigger = disclosure && disclosure.querySelector('summary');
  const exitFocus = document.querySelector('#edu-focus-exit');
  const play = document.querySelector('#edu-speak');
  const stop = document.querySelector('#edu-stop');
  let font = 18, raf = 0;
  try { const n = Number(localStorage.getItem('edu-reader-font')); if (n >= 16 && n <= 28) font = n; } catch (_) {}
  function applyFont() { main.style.setProperty('--edu-reader-font', `${font}px`); main.querySelectorAll('[data-reader-font]').forEach(b => { b.disabled = (b.dataset.readerFont === '-1' && font <= 16) || (b.dataset.readerFont === '1' && font >= 28); }); update(); }
  function update() {
    const r = content.getBoundingClientRect();
    const height = Math.max(1, r.height - window.innerHeight + 95);
    const pct = r.bottom <= window.innerHeight ? 100 : Math.round(Math.min(1, Math.max(0, (95 - r.top) / height)) * 100);
    bar.style.width = `${pct}%`;
    progress.setAttribute('aria-valuenow', String(pct));
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }
  applyFont(); addEventListener('scroll', schedule, {passive:true}); addEventListener('resize', schedule); if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(content);
  main.querySelectorAll('[data-reader-font]').forEach(b => b.addEventListener('click', () => { const change = Number(b.dataset.readerFont); font = change === 0 ? 18 : Math.max(16, Math.min(28, font + change * 2)); try { localStorage.setItem('edu-reader-font', font); } catch (_) {} applyFont(); status.textContent = `Tamanho da fonte: ${font}`; }));
  function setFocus(on) { document.body.classList.toggle('edu-focus-mode', on); focusToggle.setAttribute('aria-pressed', String(on)); focusToggle.textContent = on ? 'Sair do modo leitura' : 'Modo leitura'; exitFocus.hidden = !on; schedule(); }
  focusToggle.addEventListener('click', () => { const on = !document.body.classList.contains('edu-focus-mode'); setFocus(on); if (on && disclosure) { disclosure.open = false; trigger?.focus({preventScroll:true}); } });
  exitFocus.addEventListener('click', () => {setFocus(false); (trigger || focusToggle).focus({preventScroll:true});});
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('edu-focus-mode')) setFocus(false); });
  const synth = window.speechSynthesis;
  if (!synth || !('SpeechSynthesisUtterance' in window)) { play.disabled = true; play.textContent = 'Narração indisponível'; return; }
  let active = false, paused = false, generation = 0, pending = [];
  function reset(message) { active = paused = false; pending = []; play.textContent = '▶ Ouvir matéria'; play.setAttribute('aria-pressed', 'false'); stop.hidden = true; status.textContent = message || ''; }
  function cancel(message) { ++generation; synth.cancel(); reset(message); }
  function chunks(text) { let rest = text.replace(/\s+/g,' ').trim(); const out = []; while(rest.length > 240){ let n=rest.lastIndexOf('. ',240); if(n<80)n=rest.lastIndexOf(' ',240); if(n<1)n=240; else n++; out.push(rest.slice(0,n).trim()); rest=rest.slice(n).trim(); } if(rest)out.push(rest);return out; }
  function start(){
    cancel(''); const id = generation;
    const title = main.querySelector('h1').innerText;
    const plain = content.innerText;
    const parts = chunks(`${title}. ${plain}`);
    if (!parts.length) return;
    let voices = synth.getVoices(); const voice = voices.find(v=>v.lang.toLowerCase() === 'pt-br' && v.localService) || voices.find(v=>v.lang.toLowerCase() === 'pt-br') || voices.find(v=>v.lang.toLowerCase().startsWith('pt'));
    active = true; paused = false; play.textContent = 'Ⅱ Pausar'; play.setAttribute('aria-pressed','true'); stop.hidden = false; status.textContent = 'Narração em andamento.';
    pending = parts.map((part,i)=>{const u = new SpeechSynthesisUtterance(part);u.lang='pt-BR';if(voice)u.voice=voice;u.rate=1;u.onend=()=>{if(id===generation&&i===parts.length-1)reset('Narração concluída.');};u.onerror=e=>{if(id===generation){++generation;synth.cancel();reset(e.error==='canceled'?'':'Não foi possível iniciar a narração neste navegador.');}};return u;});
    pending.forEach(u=>synth.speak(u));
  }
  play.addEventListener('click',()=>{if(!active){start();return;} if(paused){synth.resume();paused=false;play.textContent='Ⅱ Pausar';status.textContent='Narração em andamento.';}else{synth.pause();paused=true;play.textContent='▶ Continuar';status.textContent='Narração pausada.';}});
  stop.addEventListener('click',()=>cancel('Narração encerrada.'));
  addEventListener('pagehide',()=>{if(active)cancel('');});
})();
