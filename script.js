// ----- State -----
const state = {
  points: 0,
  cps: 0,
  clickValue: 1,
  prestige: 0,
  upgrades: { autoClick:0, clickMultiplier:0, particleBoost:0, superClick:0, farm:0, factory:0 },
  xp: 0,
  level: 1,
  stars: 0,
  particlesStyle: 0,
  skinIndex: 0,
  unlocks: [],
  ownedSkins: [0],         // default skin owned
  ownedParticles: [0]      // default particle owned
};

// ----- Elements -----
const counterEl = document.getElementById("counter");
const perSecEl = document.getElementById("perSec");
const clicker = document.getElementById("clicker");
const mainImage = document.getElementById("mainImage");
const upload = document.getElementById("upload");
const uploadLabel = document.getElementById("uploadLabel");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const totalMuted = document.getElementById("totalMuted");
const prestigeBtn = document.getElementById("prestigeBtn");
const prestigeLevel = document.getElementById("prestigeLevel");
const shop = document.getElementById("shop");
const achievementsList = document.getElementById("achievementsList");
const floatingContainer = document.getElementById("floating-container");
const particlesContainer = document.getElementById("particles-container");
const goldenContainer = document.getElementById("golden-container");
const toastContainer = document.getElementById("toast-container");
const xpFill = document.getElementById('xpFill');
const levelEl = document.getElementById('level');
const starsEl = document.getElementById('stars');
const unlockFeed = document.getElementById('unlockFeed');

const skinBtn = document.getElementById('skinBtn');
const starShopBtn = document.getElementById('starShopBtn');
const skinMenu = document.getElementById('skinMenu');
const skinContent = document.getElementById('skinContent');
const skinClose = document.getElementById('skinClose');
const starShopMenu = document.getElementById('starShopMenu');
const starShopContent = document.getElementById('starShopContent');
const starShopClose = document.getElementById('starShopClose');

// ----- Skins & Particles -----
const skinList = [
  {name:"Default", svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="#F3C677"/><circle cx="70" cy="80" r="10" fill="#7A3E2A"/><circle cx="120" cy="110" r="8" fill="#7A3E2A"/><circle cx="140" cy="70" r="7" fill="#7A3E2A"/></svg>`, cost:0},
  {name:"Blue Cookie", svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="#60a5fa"/><circle cx="70" cy="80" r="10" fill="#3b82f6"/><circle cx="120" cy="110" r="8" fill="#2563eb"/><circle cx="140" cy="70" r="7" fill="#1d4ed8"/></svg>`, cost:2},
  {name:"Green Cookie", svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="#22c55e"/><circle cx="70" cy="80" r="10" fill="#16a34a"/><circle cx="120" cy="110" r="8" fill="#15803d"/><circle cx="140" cy="70" r="7" fill="#166534"/></svg>`, cost:5},
  {name:"Purple Cookie", svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="#a78bfa"/><circle cx="70" cy="80" r="10" fill="#7c3aed"/><circle cx="120" cy="110" r="8" fill="#6d28d9"/><circle cx="140" cy="70" r="7" fill="#5b21b6"/></svg>`, cost:8},
  {name:"Red Cookie", svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="#f87171"/><circle cx="70" cy="80" r="10" fill="#ef4444"/><circle cx="120" cy="110" r="8" fill="#dc2626"/><circle cx="140" cy="70" r="7" fill="#b91c1c"/></svg>`, cost:10}
];

const particleList = [
  {name:"Sparkles", symbol:"✨", cost:0},
  {name:"Stars", symbol:"⭐", cost:2},
  {name:"Hearts", symbol:"❤️", cost:5},
  {name:"Fire", symbol:"🔥", cost:8},
  {name:"Leaves", symbol:"🍃", cost:10}
];

// ----- Upgrades -----
const upgradeDefs = {
  autoClick: {name: "Auto-clicker", baseCost: 50, growth: 1.15, desc: "Clicks once per second", unlock:1},
  clickMultiplier: {name: "Click Multiplier", baseCost: 25, growth: 1.2, desc: "+1 click value", unlock:1},
  particleBoost: {name: "Particle Boost", baseCost: 100, growth: 1.3, desc: "+5 particles", unlock:5},
  superClick: {name: "Super Click", baseCost: 150, growth: 1.4, desc: "+2 click power", unlock:10},
  farm: {name: "Farm", baseCost: 500, growth: 1.25, desc: "+5 CPS", unlock:5},
  factory: {name: "Factory", baseCost: 2000, growth: 1.3, desc: "+20 CPS", unlock:15}
};

const starUpgrades = [
  {name:"Super Multiplier", cost:2, desc:"+5 click value"},
  {name:"Mega Farm", cost:5, desc:"+50 CPS"}
];

function upgradeCost(key){ 
  const u = upgradeDefs[key]; 
  return Math.floor(u.baseCost * Math.pow(u.growth, state.upgrades[key])); 
}

// ----- Render Shop -----
function renderShop(){
  shop.innerHTML = "";
  for(let key in upgradeDefs){
    const u = upgradeDefs[key];
    if(state.level < u.unlock) continue;
    const cost = upgradeCost(key);
    const btn = document.createElement('button');
    btn.textContent = `Buy (${cost})`;
    btn.disabled = state.points < cost;
    btn.addEventListener('click',()=>buyUpgrade(key));
    const row = document.createElement('div'); row.className='row';
    row.innerHTML = `<div><strong>${u.name}</strong><br><small class="muted">${u.desc}</small></div>`;
    row.appendChild(btn);
    shop.appendChild(row);
  }
}

// ----- Render -----
function render(){
  counterEl.textContent = Math.floor(state.points);
  calcCPS();
  perSecEl.textContent = state.cps + ' per second';
  prestigeLevel.textContent = state.prestige;
  levelEl.textContent = state.level;
  starsEl.textContent = state.stars;
  xpFill.style.width = Math.min(100,(state.xp / levelThreshold(state.level))*100) + '%';
  renderShop();
}

// ----- CPS -----
function calcCPS(){
  state.cps = state.upgrades.autoClick*1 + state.upgrades.farm*5 + state.upgrades.factory*20;
}

// ----- Buy Upgrade -----
function buyUpgrade(key){
  const cost = upgradeCost(key);
  if(state.points >= cost){
    state.points -= cost;
    state.upgrades[key]++;
    if(key==='clickMultiplier') state.clickValue++;
    if(key==='superClick') state.clickValue+=2;
    addUnlockFeed(`Bought ${upgradeDefs[key].name}`);
    render();
  }
}

// ----- Floating & Particles -----
function handleClick(e){
  const rect = clicker.getBoundingClientRect();
  const x = (e.clientX!==undefined)?(e.clientX-rect.left):(rect.width/2);
  const y = (e.clientY!==undefined)?(e.clientY-rect.top):(rect.height/2);

  const gain = state.clickValue + state.upgrades.superClick*2;
  state.points += gain*(1+state.prestige*0.5);
  state.xp += Math.max(1,Math.floor(gain));
  checkLevelUp();
  floatingText('+'+gain,x,y);
  spawnParticles(x,y);
  clicker.style.transform='scale(0.95)';
  setTimeout(()=>clicker.style.transform='',80);
  render();
}
clicker.addEventListener('click',handleClick);

// ----- Floating Text -----
function floatingText(txt, x, y){
  const el = document.createElement('div'); 
  el.className='floating'; 
  el.textContent=txt;
  floatingContainer.appendChild(el);
  requestAnimationFrame(()=>{
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(4, Math.min(x-w/2, clicker.clientWidth-w-4))+'px';
    el.style.top = Math.max(4, Math.min(y-h/2, clicker.clientHeight-h-4))+'px';
  });
  setTimeout(()=>el.remove(),1000);
}

// ----- Spawn Particles -----
function spawnParticles(x, y){
  const count = 10 + state.upgrades.particleBoost*5;
  for(let i=0;i<count;i++) createParticle(x,y);
}

function createParticle(x, y){
  const p = document.createElement('img');
  if(state.skinIndex !== null && uploadLabel.textContent!=='Upload Image'){
    p.src = mainImage.src;
  } else {
    const particleSymbol = particleList[state.particlesStyle].symbol;
    p.src = 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg"><text y="1em" font-size="24">${particleSymbol}</text></svg>`);
  }
  p.className='particle';
  const size = 10 + Math.random()*20;
  p.style.width = size+'px'; 
  p.style.height = size+'px';
  p.style.position='absolute'; 
  p.style.left = (x-size/2)+'px'; 
  p.style.top = (y-size/2)+'px';
  particlesContainer.appendChild(p);
  const angle=Math.random()*Math.PI*2;
  const dist=40+Math.random()*60;
  const dx=Math.cos(angle)*dist;
  const dy=Math.sin(angle)*dist-(Math.random()*20);
  const rot=(Math.random()*720-360);
  requestAnimationFrame(()=>{
    p.style.transition='transform 700ms cubic-bezier(.16,.82,.29,1), opacity 700ms linear';
    p.style.transform=`translate(${dx}px,${dy}px) rotate(${rot}deg) scale(0.9)`;
    p.style.opacity='0';
  });
  setTimeout(()=>p.remove(),800);
}

// ----- Auto Click -----
setInterval(()=>{
  if(state.cps>0){
    state.points+=state.cps;
    handleClick({
      clientX: clicker.getBoundingClientRect().left + Math.random()*clicker.clientWidth,
      clientY: clicker.getBoundingClientRect().top + Math.random()*clicker.clientHeight
    });
    render();
  }
},1000);

// ----- Unlock Feed -----
function addUnlockFeed(msg){
  const div = document.createElement('div'); 
  div.textContent=msg;
  unlockFeed.prepend(div);
  if(unlockFeed.children.length>20) unlockFeed.lastChild.remove();
}

// ----- Leveling -----
function levelThreshold(lvl){ return 50 + lvl*50; }

function checkLevelUp(){
  while(state.xp >= levelThreshold(state.level)){
    state.xp -= levelThreshold(state.level);
    state.level++;
    addUnlockFeed(`Level up! Level ${state.level}`);
    if(state.level%5===0){
      state.stars++;
      addUnlockFeed(`Gained 1 Star! Total: ${state.stars}`);
      unlockNewUpgrades();
    }
  }
}

// ----- Unlocks -----
function unlockNewUpgrades(){
  for(let key in upgradeDefs){
    if(!state.unlocks.includes(key) && state.level>=upgradeDefs[key].unlock){
      state.unlocks.push(key);
      addUnlockFeed(`Unlocked upgrade: ${upgradeDefs[key].name}`);
    }
  }
}

// ----- Save / Load -----
function save(){ 
  const toSave = {...state, imageData: mainImage.src};
  localStorage.setItem('super_cookie_clicker', JSON.stringify(toSave));
  totalMuted.textContent = 'Saved: yes';
}
function load(){
  try{
    const raw = localStorage.getItem('super_cookie_clicker');
    if(raw){ 
      const s = JSON.parse(raw); 
      Object.assign(state, s); 
      if(s.imageData) mainImage.src=s.imageData; 
    }
  }catch(e){}
  ensureDefaultImage(); 
  render();
}
saveBtn.addEventListener('click', save);
setInterval(save,10000);

// ----- Reset / Upload -----
function ensureDefaultImage(){ 
  if(!mainImage.src || !mainImage.src.startsWith('data:')){
    mainImage.src='data:image/svg+xml;utf8,'+encodeURIComponent(skinList[0].svg);
  }
}
upload.addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  const reader = new FileReader();
  reader.onload=()=>{ 
    mainImage.src=reader.result; 
    uploadLabel.textContent='Reset Image'; 
    save(); 
  };
  reader.readAsDataURL(f);
});
uploadLabel.addEventListener('click', ()=>{
  if(uploadLabel.textContent==='Reset Image'){
    mainImage.src='data:image/svg+xml;utf8,'+encodeURIComponent(skinList[0].svg);
    uploadLabel.textContent='Upload Image'; 
    save();
  }
});

// ----- Golden Cookie -----
function spawnGolden(){
  const rect = clicker.getBoundingClientRect();
  const g = document.createElement('div');
  g.className='golden';
  g.textContent='✨';
  g.style.left=(Math.random()*rect.width)+'px';
  g.style.top=(Math.random()*rect.height)+'px';
  clicker.appendChild(g);
  g.addEventListener('click', ()=>{
    state.points += 100*(1+state.prestige);
    toast('Golden Cookie! +100');
    g.remove(); 
    render();
  });
  setTimeout(()=>g.remove(),8000);
}
setInterval(()=>{if(Math.random()<0.05) spawnGolden();},10000);

// ----- Toast -----
function toast(msg){
  const t=document.createElement('div'); 
  t.className='toast'; 
  t.textContent=msg;
  toastContainer.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateY(-30px)'; },1500);
  setTimeout(()=>t.remove(),2000);
}

// ----- Prestige -----
prestigeBtn.addEventListener('click', ()=>{
  if(state.points>=20000){
    state.points=0; state.cps=0; state.clickValue=1;
    state.upgrades={ autoClick:0, clickMultiplier:0, particleBoost:0, superClick:0, farm:0, factory:0 };
    state.prestige++; toast('Ascended! Prestige ' + state.prestige);
    render();
  }
});

// ----- Reset Game -----
resetBtn.addEventListener('click', ()=>{
  if(confirm("Are you sure you want to reset the game? All progress will be lost.")){
    // Reset state
    state.points = 0;
    state.cps = 0;
    state.clickValue = 1;
    state.prestige = 0;
    state.upgrades = { autoClick:0, clickMultiplier:0, particleBoost:0, superClick:0, farm:0, factory:0 };
    state.xp = 0;
    state.level = 1;
    state.stars = 0;
    state.particlesStyle = 'sparkles';
    state.skinIndex = 0;
    state.unlocks = [];

    // Reset main image
    mainImage.src = 'data:image/svg+xml;utf8,'+encodeURIComponent(skinList[0].svg);
    uploadLabel.textContent = 'Upload Image';
    upload.value = '';

    // Clear unlock feed
    unlockFeed.innerHTML = '';

    // Clear local storage
    localStorage.removeItem('super_cookie_clicker');

    toast("Game has been reset!");
    render();
  }
});


// ----- Skins & Star Shop Menus -----
skinBtn.addEventListener('click', ()=>{ skinMenu.style.display='block'; renderSkinMenu(); });
skinClose.addEventListener('click', ()=>{ skinMenu.style.display='none'; });
starShopBtn.addEventListener('click', ()=>{ starShopMenu.style.display='block'; renderStarShopMenu(); });
starShopClose.addEventListener('click', ()=>{ starShopMenu.style.display='none'; });

// ----- Star Shop -----
function renderStarShopMenu(){
  starShopContent.innerHTML = '';
  starUpgrades.forEach((u,i)=>{
    const container = document.createElement('div');
    container.className = 'star-upgrade-row';

    const name = document.createElement('div');
    name.innerHTML = `<strong>${u.name}</strong><br><small class="muted">${u.desc}</small>`;

    const btn = document.createElement('button');
    btn.textContent = `Buy (${u.cost}⭐)`;
    btn.disabled = state.stars < u.cost;
    btn.addEventListener('click', ()=>{
      if(state.stars >= u.cost){
        state.stars -= u.cost;
        // Apply upgrade effect
        if(u.name.includes('Multiplier')) state.clickValue += 5;
        if(u.name.includes('Farm')) state.upgrades.farm += 10;
        toast(`Purchased ${u.name} (-${u.cost}⭐)`);
        render();
        renderStarShopMenu();
      }
    });

    container.appendChild(name);
    container.appendChild(btn);
    starShopContent.appendChild(container);
  });
}

// ----- Adjust close buttons -----
skinClose.style.lineHeight='24px';
starShopClose.style.lineHeight='24px';

// ----- Render Skin Menu -----
function renderSkinMenu(){
  skinContent.innerHTML='';
  
  skinList.forEach((s,i)=>{
    const container=document.createElement('div');
    container.style.display='inline-block';
    container.style.textAlign='center';

    const img=document.createElement('img');
    img.src='data:image/svg+xml;utf8,'+encodeURIComponent(s.svg);
    if(!state.ownedSkins.includes(i) && state.stars<s.cost) img.classList.add('locked');
    img.title=s.name;

    img.addEventListener('click', ()=>{
      if(state.ownedSkins.includes(i)){
        state.skinIndex=i;
        mainImage.src='data:image/svg+xml;utf8,'+encodeURIComponent(s.svg);
        toast(`Selected skin: ${s.name}`);
      } else if(state.stars>=s.cost){
        state.stars -= s.cost;
        state.ownedSkins.push(i);
        state.skinIndex=i;
        mainImage.src='data:image/svg+xml;utf8,'+encodeURIComponent(s.svg);
        toast(`Purchased skin: ${s.name} (-${s.cost}⭐)`);
      }
      render();
      renderSkinMenu();
    });

    const costTag=document.createElement('span');
    costTag.className='skin-cost';
    costTag.textContent=`Cost: ${s.cost}⭐`;
    container.appendChild(img);
    container.appendChild(costTag);
    skinContent.appendChild(container);
  });

  particleList.forEach((p,i)=>{
    const container=document.createElement('div');
    container.style.display='inline-block';
    container.style.textAlign='center';

    const span=document.createElement('span');
    span.textContent=p.symbol;
    span.className='particle-preview';
    if(!state.ownedParticles.includes(i) && state.stars<p.cost) span.classList.add('locked');
    span.title=`${p.name} (${p.cost}⭐)`;

    span.addEventListener('click', ()=>{
      if(state.ownedParticles.includes(i)){
        state.particlesStyle=i;
        toast(`Selected particle: ${p.name}`);
      } else if(state.stars>=p.cost){
        state.stars -= p.cost;
        state.ownedParticles.push(i);
        state.particlesStyle=i;
        toast(`Purchased particle: ${p.name} (-${p.cost}⭐)`);
      }
      render();
      renderSkinMenu();
    });

    const costTag=document.createElement('span');
    costTag.className='skin-cost';
    costTag.textContent=`Cost: ${p.cost}⭐`;
    container.appendChild(span);
    container.appendChild(costTag);
    skinContent.appendChild(container);
  });
}

// ----- Init -----
function init(){ 
  ensureDefaultImage(); 
  load(); 
  render(); 
}
init();
