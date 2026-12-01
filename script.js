// ===== Safe storage helper =====
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};

// ===== Live clock =====
function tick(){
  const c = document.getElementById('clock');
  if(!c) return;
  const d = new Date();
  c.textContent = d.toLocaleDateString('en-MY',{weekday:'long',day:'numeric',month:'long',year:'numeric'}) + ' | ' + d.toLocaleTimeString('en-MY');
}
tick();
setInterval(tick,1000);

// ===== Notification (toast) =====
function toast(msg){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),3000);
}

// ===== Greeting based on time (index only) =====
if(document.body.dataset.greet){
  const h = new Date().getHours();
  const g = h<12 ? 'Good morning' : h<18 ? 'Good afternoon' : 'Good evening';
  setTimeout(()=>toast(g + '! Welcome to my website.'),800);
}

// ===== Dark mode =====
const nav = document.getElementById('menu');
const themeBtn = document.createElement('button');
themeBtn.id = 'themeBtn';
themeBtn.setAttribute('aria-label','Toggle dark mode');
if(nav) nav.appendChild(themeBtn);

function applyTheme(dark){
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? '\u2600\uFE0F Light' : '\uD83C\uDF19 Dark';
}
applyTheme(store.get('theme') === 'dark');

themeBtn.addEventListener('click', ()=>{
  const dark = !document.body.classList.contains('dark');
  applyTheme(dark);
  store.set('theme', dark ? 'dark' : 'light');
  toast(dark ? 'Dark mode on' : 'Light mode on');
});

// ===== Back-to-top button =====
const topBtn = document.createElement('button');
topBtn.id = 'topBtn';
topBtn.textContent = '\u2191';
topBtn.setAttribute('aria-label','Back to top');
document.body.appendChild(topBtn);
topBtn.addEventListener('click', ()=>window.scrollTo({top:0,behavior:'smooth'}));

// ===== Scroll progress bar =====
const bar = document.createElement('div');
bar.id = 'progress';
document.body.appendChild(bar);

window.addEventListener('scroll', ()=>{
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  topBtn.classList.toggle('show', window.scrollY > 300);
});

// ===== Visitor counter (footer) =====
const footer = document.querySelector('footer');
if(footer){
  let n = parseInt(store.get('visits') || '0', 10) + 1;
  store.set('visits', n);
  const p = document.createElement('p');
  p.id = 'counter';
  p.textContent = 'You have visited this website ' + n + ' time' + (n>1 ? 's' : '') + '.';
  footer.appendChild(p);
}

// ===== Typing effect (index only) =====
const typing = document.getElementById('typing');
if(typing){
  const words = ['Diploma in Information Management student','Club President','Public Speaker','Programme Organiser'];
  let w = 0, i = 0, del = false;
  (function type(){
    const word = words[w];
    typing.textContent = word.substring(0,i);
    if(!del && i < word.length){ i++; setTimeout(type,90); }
    else if(!del){ del = true; setTimeout(type,1400); }
    else if(i > 0){ i--; setTimeout(type,45); }
    else { del = false; w = (w+1) % words.length; setTimeout(type,300); }
  })();
}

// ===== Random quote button (index only) =====
const qBtn = document.getElementById('quoteBtn');
if(qBtn){
  const quotes = [
    'Small steps every day lead to big success.',
    'Believe you can and you are halfway there.',
    'Dream big, work hard, stay humble.',
    'Success is the sum of small efforts repeated daily.',
    'Be the change you wish to see.'
  ];
  qBtn.addEventListener('click', ()=>{
    document.getElementById('quoteText').textContent = quotes[Math.floor(Math.random()*quotes.length)];
  });
}

// ===== Gallery lightbox =====
(function(){
  function initGallery(){
    const lightbox = document.getElementById('lightbox');
    if(!lightbox) return;

    const images = document.querySelectorAll('.gallery img');
    const lbImg = document.getElementById('lbImg');
    const close = document.getElementById('lbClose');
    const next = document.getElementById('lbNext');
    const prev = document.getElementById('lbPrev');

    if(!lbImg || !close || !next || !prev || images.length === 0) return;

    let current = 0;

    function show(i){
      current = (i + images.length) % images.length;
      lbImg.src = images[current].src;
      lbImg.alt = images[current].alt;
    }

    function openLb(i){
      show(i);
      lightbox.classList.add('open');
    }

    function closeLb(){
      lightbox.classList.remove('open');
    }

    images.forEach((img, i) => {
      img.addEventListener('click', () => openLb(i));
    });

    close.addEventListener('click', closeLb);
    next.addEventListener('click', () => show(current + 1));
    prev.addEventListener('click', () => show(current - 1));

    lightbox.addEventListener('click', e => {
      if(e.target === lightbox) closeLb();
    });

    document.addEventListener('keydown', e => {
      if(!lightbox.classList.contains('open')) return;
      if(e.key === 'Escape') closeLb();
      if(e.key === 'ArrowRight') show(current + 1);
      if(e.key === 'ArrowLeft') show(current - 1);
    });
  }

  initGallery();

  document.addEventListener('pagechange', initGallery);
})();

// ===== Soft navigation (lagu tak putus) =====
(function(){
  const KEEP = '#toast, #lightbox, .music-player, .bubbles, script';

  function swapContent(doc){
    const nav = document.getElementById('menu');
    const foot = document.querySelector('footer');

    // buang kandungan lama (antara nav dan footer), kecuali benda yang kekal
    let n = nav.nextElementSibling;
    while(n && n !== foot){
      const next = n.nextElementSibling;
      if(!n.matches(KEEP)) n.remove();
      n = next;
    }

    
    const newNav = doc.getElementById('menu');
    const newFoot = doc.querySelector('footer');
    let m = newNav.nextElementSibling;
    while(m && m !== newFoot){
      if(!m.matches(KEEP)) foot.before(document.importNode(m, true));
      m = m.nextElementSibling;
    }
  }

  async function go(href, push){
    try{
      const res = await fetch(href);
      if(!res.ok) throw new Error('fail');
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');

      swapContent(doc);
      document.title = doc.title;
      const fresh = [...doc.querySelectorAll('#menu a')];
      document.querySelectorAll('#menu a').forEach((a, i) =>
        a.classList.toggle('on', !!fresh[i] && fresh[i].classList.contains('on')));

      if(push) history.pushState(null, '', href);
      window.scrollTo(0, 0);
      document.dispatchEvent(new Event('pagechange'));
    }catch(err){
      location.href = href; }
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('#menu a');
    if(!a || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if(url.origin !== location.origin || url.protocol === 'file:') return;
    e.preventDefault();
    go(url.href, true);
  });

  window.addEventListener('popstate', () => go(location.href, false));
})();

