(function(){
  const el = document.getElementById('decodeText');
  if(!el) return;
  const target = "Akshay Anand";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*";
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReduced){ el.innerHTML = target + '<span class="cursor"></span>'; return; }

  let frame = 0;
  const totalFrames = 26;
  function render(){
    let out = "";
    for(let i=0;i<target.length;i++){
      if(frame > i * 2.2){
        out += target[i];
      } else {
        out += `<span class="glyph">${chars[Math.floor(Math.random()*chars.length)]}</span>`;
      }
    }
    el.innerHTML = out;
    frame++;
    if(frame < totalFrames){
      requestAnimationFrame(()=> setTimeout(render, 30));
    } else {
      el.innerHTML = target + '<span class="cursor"></span>';
    }
  }
  render();
})();

(function(){
  const el = document.getElementById('termWindow');
  if(!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = null, tx = 0, ty = 0;

  el.addEventListener('mousemove', (e)=>{
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tx = py * -6;
    ty = px * 8;
    if(!raf){
      raf = requestAnimationFrame(()=>{
        el.style.transform = `rotateX(${tx}deg) rotateY(${ty}deg) translateZ(0)`;
        el.style.boxShadow = `${-ty*2}px ${18 - tx}px 90px -30px rgba(0,0,0,0.65), 0 15px 40px -20px rgba(94,234,212,0.15), inset 0 1px 0 rgba(255,255,255,0.08)`;
        raf = null;
      });
    }
  });
  el.addEventListener('mouseleave', ()=>{
    el.style.transform = 'rotateX(0deg) rotateY(0deg)';
    el.style.boxShadow = '';
  });
})();

(function(){
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildField(el){
    const text = (el.getAttribute('data-text') || '').toUpperCase();
    el.innerHTML = '';
    return [...text].map(ch=>{
      const tile = document.createElement('span');
      tile.className = 'flap' + (ch===' ' ? ' space' : '');
      tile.innerHTML = '<span class="card front"></span><span class="card back"></span>';
      el.appendChild(tile);
      return { tile, ch, front: tile.querySelector('.front'), back: tile.querySelector('.back') };
    });
  }

  function spin(tile, front, back, target, index){
    if(prefersReduced){ front.textContent = target; return; }
    let steps = 7 + Math.floor(Math.random()*6);
    let step = 0;
    const startDelay = index * 65 + Math.random() * 70;
    setTimeout(function run(){
      const isLast = step >= steps;
      const nextChar = isLast ? target : glyphs[Math.floor(Math.random()*glyphs.length)];
      back.textContent = nextChar;
      tile.classList.add('flip');
      setTimeout(()=>{
        front.textContent = nextChar;
        tile.classList.remove('flip');
        step++;
        if(!isLast) setTimeout(run, 55 + step*4);
      }, 130);
    }, startDelay);
  }

  function runBoard(){
    document.querySelectorAll('.flap-field').forEach(el=>{
      const tiles = buildField(el);
      tiles.forEach((t, i)=>{
        if(t.ch === ' ') return;
        spin(t.tile, t.front, t.back, t.ch, i);
      });
    });
  }

  const boardEl = document.getElementById('board');
  if(boardEl){
    let triggered = false;
    setTimeout(()=>{
      if(!triggered){ triggered = true; runBoard(); }
    }, 950);
  }

  const timeEl = document.getElementById('boardTime');
  if(timeEl){
    function tick(){
      const now = new Date();
      const hh = String(now.getHours()).padStart(2,'0');
      const mm = String(now.getMinutes()).padStart(2,'0');
      const ss = String(now.getSeconds()).padStart(2,'0');
      timeEl.textContent = `${hh}:${mm}:${ss}`;
    }
    tick();
    setInterval(tick, 1000);
  }

  if(boardEl){
    boardEl.addEventListener('mouseenter', ()=> runBoard());
  }
})();


(function(){
  const statusText = document.getElementById('statusText');
  const statusDot = document.getElementById('statusDot');
  if(!statusText) return;

  const now = new Date();
  const hours = now.getHours();
  const day = now.getDay(); 
  const isWeekday = day >= 1 && day <= 5;

  let status, color;

  if(isWeekday && hours >= 9 && hours < 17){
    status = "IN TRANSIT";
    color = "#FF9F43";
  } else if(hours >= 17 && hours < 23){
    status = "NOW BOARDING"; 
    color = "#5EEAD4";
  } else if(!isWeekday && hours >= 9 && hours < 23){
    status = "NOW BOARDING"; 
    color = "#5EEAD4";
  } else {
    status = "ON STANDBY"; 
    color = "#7C8592";
  }

  statusText.textContent = status;
  if(statusDot){
    statusDot.style.background = color;
    statusDot.style.boxShadow = `0 0 8px ${color}`;
  }
})();

const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold:0.15 });
revealEls.forEach(el=> io.observe(el));

const tabs = document.querySelectorAll('.dock-item');
const sections = ['about','experience','education','certifications','stack','projects','contact'].map(id=>document.getElementById(id));

function updateActiveSection(){
  const line = window.innerHeight * 0.3; // reference line near top of viewport
  let current = sections[0];
  for(const s of sections){
    if(!s) continue;
    const rect = s.getBoundingClientRect();
    if(rect.top <= line){
      current = s;
    } else {
      break;
    }
  }
  if(current){
    tabs.forEach(t=>t.classList.remove('active'));
    const match = document.querySelector(`.dock-item[href="#${current.id}"]`);
    if(match) match.classList.add('active');
  }
}

let tickingActive = false;
window.addEventListener('scroll', ()=>{
  if(!tickingActive){
    requestAnimationFrame(()=>{ updateActiveSection(); tickingActive = false; });
    tickingActive = true;
  }
}, { passive:true });
updateActiveSection();


// macOS-style dock magnification
(function(){
  const dock = document.getElementById('dock');
  if(!dock || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = Array.from(dock.querySelectorAll('.dock-item'));
  const MAX_SCALE = 1.25;
  const SPREAD = 90; // px radius of influence

  function magnify(mouseX){
    items.forEach(item=>{
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(mouseX - center);
      const scale = dist > SPREAD ? 1 : 1 + (MAX_SCALE - 1) * (1 - dist / SPREAD);
      item.style.transform = `scale(${scale})`;
    });
  }

  function reset(){
    items.forEach(item=>{ item.style.transform = 'scale(1)'; });
  }

  dock.addEventListener('mousemove', (e)=> magnify(e.clientX));
  dock.addEventListener('mouseleave', reset);
})();