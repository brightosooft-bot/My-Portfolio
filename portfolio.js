'use strict';
const one = (sel, node = document) => node.querySelector(sel);
const all = (sel, node = document) => Array.from(node.querySelectorAll(sel));

const theme = one('.theme');
function showTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label = 'Switch to ' + (dark ? 'light' : 'dark') + ' theme';
  theme.setAttribute('aria-label', label);
  theme.title = label;
  one('use', theme).setAttribute('href', dark ? '#icon-sun' : '#icon-moon');
  one('meta[name="theme-color"]').content = dark ? '#281629' : '#fff7f9';
}
showTheme();
theme.addEventListener('click', () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode;
  try { localStorage.setItem('saba-theme', mode); } catch {}
  showTheme();
});
const menu = one('.menu'), nav = one('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  one('use', menu).setAttribute('href', open ? '#icon-close' : '#icon-menu');
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
});
const anchors = all('nav a, .nav-actions a');
const sections = anchors.map(a => one(a.hash));
let current = '';
function updateLocation() {
  const point = Math.min(220, innerHeight * .32);
  const atEnd = Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= point).at(-1) || sections[0];
  if (active.id === current) return;
  current = active.id;
  for (const a of anchors) {
    if (a.hash === '#' + current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateLocation, {passive:true});
window.addEventListener('resize', () => {
  if (innerWidth > 970) toggleMenu(false);
  updateLocation();
});
updateLocation();

all('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
  all('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item===btn)));
  const kind = btn.dataset.filter;
  all('.project').forEach(card => { card.hidden = kind !== 'all' && card.dataset.type !== kind; });
  one('#commissions').hidden = kind==='web';
  const count = all('.project:not([hidden])').length;
  one('#filter-result').textContent = count + ' project' + (count===1?'':'s') + ' shown' + (kind==='web' ? '.' : ', plus four Fiverr collaborations.');
}));
all('[data-dialog]').forEach(btn => btn.addEventListener('click', () => {
  const dlg = document.getElementById(btn.dataset.dialog);
  if (dlg.id==='gallery') showPage(0);
  if (dlg.id==='palette') note.textContent='';
  dlg.showModal();
}));
all('dialog').forEach(dlg => {
  one('.close',dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => {
    const r=dlg.getBoundingClientRect();
    if (e.target===dlg && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dlg.close();
  });
});

const book = [
  {img:'art2.jpg', text:'Quiet beginnings', alt:'A boy studies the ripples he makes in a pool of water.'},
  {img:'art8.jpg', text:'Reaching for a dream', alt:'The boy lifts one hand into a sweeping sepia sky.'},
  {img:'art16.jpg', text:'A world in color', alt:'The boy opens his arms as the hills and sky fill with color.'}
];
let page=0;
function showPage(index) {
  page = (index+book.length)%book.length;
  const image=one('#gallery img');
  image.src='images/'+book[page].img;
  image.alt=book[page].alt;
  one('#gallery figcaption').textContent=book[page].text;
  one('.counter').textContent=(page+1)+' of '+book.length;
}
one('.previous').addEventListener('click', () => showPage(page-1));
one('.next').addEventListener('click', () => showPage(page+1));
one('#gallery').addEventListener('keydown', event => {
  if (event.key==='ArrowLeft') showPage(page-1);
  if (event.key==='ArrowRight') showPage(page+1);
});

const colors=['#622560','#B93E75','#F26B92','#FF9D89','#FFDAA3'];
const fixed=colors.map(()=>false);
const note=one('.palette-note');
const iconRef = fixed => '#icon-' + (fixed?'lock':'unlock');
const elements = colors.map((color, i) => {
  const tile=document.createElement('div');
  tile.className='swatch';
  tile.innerHTML='<button class="hex" type="button"></button><button type="button" class="hold" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#icon-unlock"/></svg></button>';
  const copy=one('.hex',tile), lock=one('.hold',tile);
  lock.setAttribute('aria-label','Lock shade '+(i+1));
  lock.addEventListener('click', () => {
    fixed[i]=!fixed[i];
    lock.setAttribute('aria-pressed', String(fixed[i]));
    one('use',lock).setAttribute('href',iconRef(fixed[i]));
    note.textContent=fixed.every(Boolean) ? 'Unlock a shade to generate new colors.' : ('Shade '+(i+1)+(fixed[i]?' locked.':' unlocked.'));
  });
  copy.addEventListener('click',async () => {
    const value=colors[i];
    try { await navigator.clipboard.writeText(value); note.textContent='Copied '+value; }
    catch {
      const range=document.createRange();
      range.selectNodeContents(copy);
      const sel=window.getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      note.textContent='Color selected. Use Copy to save '+value+'.';
    }
  });
  one('.swatches').append(tile);
  return copy;
});
function renderColors() {
  elements.forEach((el,i) => {
    el.textContent=colors[i];
    el.setAttribute('aria-label','Copy '+colors[i]);
    el.style.setProperty('--sample', colors[i]);
  });
}
renderColors();
function toHex(h,s,l) {
  const a=s*Math.min(l,1-l);
  function channel(n) {
    const k=(n+h/30)%12;
    return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
  }
  return ('#'+channel(0)+channel(8)+channel(4)).toUpperCase();
}
one('.generate').addEventListener('click', () => {
  if (fixed.every(Boolean)) { note.textContent='Unlock a shade to generate new colors.'; return; }
  const h=Math.random()*360;
  const step=(6+Math.random()*22)*(Math.random()<.5?-1:1);
  const sat=.48+Math.random()*.38;
  for (let i=0;i<colors.length;i++) {
    if (!fixed[i]) colors[i]=toHex((360+h+step*i)%360,sat,.22+.16*i);
  }
  renderColors();
  note.textContent='New palette ready.';
});
one('.export').addEventListener('click', () => {
  const parts=colors.map((hex,i)=>'<rect x="'+i*200+'" width="200" height="300" fill="'+hex+'"/><text x="'+(i*200+100)+'" y="340" text-anchor="middle" font-family="sans-serif" font-size="23" fill="#282128">'+hex+'</text>');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="370" viewBox="0 0 1000 370"><rect width="1000" height="370" fill="white"/>'+parts.join('')+'</svg>';
  const target=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const a=document.createElement('a');
  a.href=target; a.download='Palette_Lab.svg';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(target), 4000);
  note.textContent='SVG prepared for download.';
});

// Derive time remaining from the clock so the timer stays accurate in a background tab.
const timeText=one('#countdown'), start=one('.start'), timerNote=one('.timer-note');
let duration=25*60, remaining=duration, deadline=0, tickId=null;
function drawTime() {
  const seconds=Math.ceil(remaining);
  timeText.textContent=[Math.floor(seconds/60),seconds%60].map(n => String(n).padStart(2,'0')).join(':');
  one('.timer-face').style.setProperty('--progress',remaining*100/duration+'%');
}
function pause() {
  clearInterval(tickId); tickId=null;
  start.textContent='Resume'; timerNote.textContent='Paused';
}
function tick() {
  remaining=Math.max(0,(deadline-Date.now())/1000);
  if (!remaining) {
    pause();
    timerNote.textContent=duration===1500?'Focus complete':'Break complete';
    start.textContent='Start again';
  }
  drawTime();
}
function resetTime() {
  pause(); remaining=duration;
  start.textContent='Start'; timerNote.textContent=duration===1500?'Ready to focus':'Ready for a break';
  drawTime();
}
start.addEventListener('click', () => {
  if (tickId!==null) {
    tick(); if (remaining>0) pause();
  } else {
    if (!remaining) remaining=duration;
    deadline=Date.now()+remaining*1000;
    start.textContent='Pause';timerNote.textContent=duration===1500?'Focus time':'Break time';
    tickId=setInterval(tick,200); tick();
  }
});
one('.reset').addEventListener('click',resetTime);
all('[data-duration]').forEach(btn=>btn.addEventListener('click', () => {
  if (btn.getAttribute('aria-pressed')==='true') return;
  all('[data-duration]').forEach(other => other.setAttribute('aria-pressed',String(btn===other)));
  duration=Number(btn.dataset.duration)*60;
  resetTime();
}));
