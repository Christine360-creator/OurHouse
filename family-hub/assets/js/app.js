
const configUrl = './config.json';
let config;
async function loadConfig(){ config = await (await fetch(configUrl)).json(); }
function startRotation(){
  const secs = config.rotationSeconds || 180;
  const pages = ['index.html','meal.html','photo.html'];
  let idx = pages.indexOf(window.location.pathname.split('/').pop());
  if(idx<0) idx = 0;
  setInterval(()=>{
    idx = (idx+1)%pages.length;
    window.location.href = pages[idx];
  }, secs*1000);
}
function startAutoRefresh(){
  const mins = config.autoRefreshMinutes || 60;
  setInterval(()=> location.reload(), mins*60*1000);
}

/* simple calendar month view from data/events.json */
async function renderCalendar(containerSelector){
  const data = await (await fetch(config.calendarFile)).json();
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  const firstDay = new Date(year,month,1);
  const startDay = firstDay.getDay(); // 0..6
  const daysInMonth = new Date(year,month+1,0).getDate();
  const container = document.querySelector(containerSelector);
  container.innerHTML = '';
  const title = document.createElement('div');
  title.style.fontWeight='700'; title.style.marginBottom='8px';
  title.textContent = now.toLocaleString(undefined,{month:'long',year:'numeric'});
  container.appendChild(title);
  const grid = document.createElement('div');
  grid.style.display='grid'; grid.style.gridTemplateColumns='repeat(7,1fr)'; grid.style.gap='6px';
  const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  weekdays.forEach(d=>{const el=document.createElement('div');el.style.textAlign='center';el.style.fontSize='12px';el.style.opacity=0.7;el.textContent=d;grid.appendChild(el)});
  for(let i=0;i<startDay;i++){ const el=document.createElement('div'); grid.appendChild(el) }
  for(let d=1; d<=daysInMonth; d++){
    const cell = document.createElement('div');
    cell.style.minHeight='80px'; cell.style.padding='6px'; cell.style.borderRadius='8px';
    cell.style.background = (d===now.getDate())? 'linear-gradient(180deg,#ffffff,rgba(255,255,255,0.6))' : 'transparent';
    const hd = document.createElement('div'); hd.textContent = d; hd.style.fontWeight='600'; cell.appendChild(hd);
    // events
    const dayStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    data.filter(e=>e.date===dayStr).forEach(ev=>{
      const evEl = document.createElement('div'); evEl.textContent = (ev.time?ev.time+' ':'')+ev.title; evEl.style.fontSize='12px'; evEl.style.marginTop='6px'; evEl.style.padding='6px'; evEl.style.borderRadius='6px'; evEl.style.background='rgba(30,127,174,0.08)'; evEl.style.color='#034F4F'; cell.appendChild(evEl);
    });
    grid.appendChild(cell);
  }
  container.appendChild(grid);
  // agenda (today)
  const agenda = document.createElement('div'); agenda.className='agenda';
  const todayStr = `${year}-${String(month+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const todays = data.filter(e=>e.date===todayStr);
  agenda.innerHTML = '<strong>Today</strong>';
  if(todays.length===0) agenda.innerHTML += '<div>No events</div>'; else { todays.forEach(t=> agenda.innerHTML += `<div>${t.time?t.time+' - ':''}${t.title}</div>`) }
  container.appendChild(agenda);
}

/* Photo carousel that reads /photos folder listing via config (works on GitHub Pages if files are present) */
let photoIndex = 0;
async function startCarousel(imgSelector, interval=6){
  const imgs = await getPhotoList();
  if(imgs.length===0) return;
  const el = document.querySelector(imgSelector);
  function show(i){ el.innerHTML=''; const im = document.createElement('img'); im.src = imgs[i]; el.appendChild(im); }
  show(photoIndex);
  setInterval(()=>{ photoIndex=(photoIndex+1)%imgs.length; show(photoIndex); }, interval*1000);
}

/* On static hosting we can't list folder contents without a server.
   We'll assume a simple manifest at /photos/manifest.json or auto-generate from config
*/
async function getPhotoList(){
  // try manifest first
  try{
    const m = await (await fetch('./photos/manifest.json')).json();
    return m.files.map(f=> './photos/' + f);
  }catch(e){
    // fallback to some defaults (placeholder svgs)
    return ['./photos/photo1.svg','./photos/photo2.svg','./photos/photo3.svg'];
  }
}

/* meal plan render */
async function renderMealPlan(containerSelector){
  const mp = await (await fetch(config.mealPlanFile)).json();
  const container = document.querySelector(containerSelector);
  container.innerHTML='';
  const grid = document.createElement('div'); grid.className='meal-grid';
  mp.weeks.forEach(w=>{
    const card = document.createElement('div'); card.className='meal-card'; const h = document.createElement('h3'); h.textContent=w.name; card.appendChild(h);
    const ul = document.createElement('ol');
    w.days.forEach(d=>{ const li = document.createElement('li'); li.textContent=d; ul.appendChild(li); })
    card.appendChild(ul);
    grid.appendChild(card);
  });
  container.appendChild(grid);
}

/* checklist list with localStorage */
function initChecklist(containerSelector){
  const key = 'family-hub-checklist';
  const data = JSON.parse(localStorage.getItem(key) || '[]');
  const container = document.querySelector(containerSelector);
  function render(){
    container.innerHTML='';
    data.forEach((item,i)=>{
      const row = document.createElement('div'); row.className='list-item';
      const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = item.done; cb.onchange=()=>{ data[i].done=cb.checked; save(); render(); };
      const txt = document.createElement('div'); txt.textContent=item.text; if(item.done) txt.style.textDecoration='line-through';
      const del = document.createElement('button'); del.textContent='✕'; del.onclick=()=>{ data.splice(i,1); save(); render(); };
      row.appendChild(cb); row.appendChild(txt); row.appendChild(del); container.appendChild(row);
    });
  }
  function save(){ localStorage.setItem(key, JSON.stringify(data)); }
  document.querySelector('#addListItem')?.addEventListener('click', ()=>{
    const v = document.querySelector('#newListItem').value.trim(); if(!v) return; data.push({text:v,done:false}); document.querySelector('#newListItem').value=''; save(); render();
  });
  render();
}

/* weather via open-meteo (no API key) */
async function renderWeather(containerSelector){
  const c = config.weather;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.latitude}&longitude=${c.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=${encodeURIComponent(c.timezone)}&forecast_days=${c.days||3}`;
  try{
    const res = await fetch(url);
    const j = await res.json();
    const container = document.querySelector(containerSelector);
    container.innerHTML = `<div><strong>Weather</strong></div>`;
    const list = document.createElement('div');
    j.daily.time.forEach((d,i)=>{
      const card = document.createElement('div'); card.style.padding='6px'; card.style.borderRadius='8px'; card.style.marginTop='6px'; card.style.background='rgba(0,0,0,0.02)';
      card.innerHTML = `<div style="font-weight:700">${d}</div><div>Max: ${j.daily.temperature_2m_max[i]}°C • Min: ${j.daily.temperature_2m_min[i]}°C</div>`;
      list.appendChild(card);
    });
    container.appendChild(list);
  }catch(e){
    console.warn(e);
  }
}

/* theme switcher */
function applyTheme(name){
  document.documentElement.setAttribute('data-theme', name);
  const root = document.documentElement;
  if(name==='halloween'){ root.style.setProperty('--primary','#d35400'); root.style.setProperty('--accent','#f39c12'); }
  else if(name==='christmas'){ root.style.setProperty('--primary','#1b5e20'); root.style.setProperty('--accent','#b71c1c'); }
  else { root.style.setProperty('--primary','#1e7fae'); root.style.setProperty('--accent','#3bb07a'); }
}

/* init for each page */
async function initCommon(){
  await loadConfig();
  startAutoRefresh();
  startRotation();
  applyTheme(config.themes.default || 'blue-green');
  // theme switcher
  document.querySelectorAll('[data-theme-switch]').forEach(b=> b.addEventListener('click', e=> applyTheme(e.target.dataset.theme)));
}

window.addEventListener('load', ()=>{
  // safe guard if no config.json
  fetch(configUrl).then(()=>initCommon()).catch(()=>console.warn('No config.json'));
});
