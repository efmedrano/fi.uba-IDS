document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'hexmap') resizeHexCanvas();
  });
});

const hexCanvas = document.getElementById('hexCanvas');
const hexCtx    = hexCanvas.getContext('2d');

const TERRAIN = {
  grass:    { fill: '#2d5a27', stroke: '#3a7a33', label: '' },
  forest:   { fill: '#1a3d1a', stroke: '#2a5a2a', label: '🌲' },
  mountain: { fill: '#4a4a4a', stroke: '#666',    label: '⛰' },
  water:    { fill: '#1a3a6a', stroke: '#2a5a8a', label: '' },
  desert:   { fill: '#6b5520', stroke: '#8a7030', label: '' },
  snow:     { fill: '#4a5a6a', stroke: '#7090a0', label: '❄' },
};
const COLS = 24, ROWS = 18;

function genMap() {
  const map = [];
  for (let r = 0; r < ROWS; r++) {
    map[r] = [];
    for (let c = 0; c < COLS; c++) {
      const v = Math.sin(c*0.6+r*0.4)*Math.cos(r*0.5-c*0.3) + Math.sin(c*0.2+r*1.1)*0.5;
      let terrain;
      if (c < 3 || c > COLS-4)      terrain = 'water';
      else if (v > 1.0)             terrain = 'mountain';
      else if (v > 0.5)             terrain = 'forest';
      else if (v < -0.9)            terrain = 'desert';
      else if (r < 2 || r > ROWS-3) terrain = 'snow';
      else                          terrain = 'grass';
      map[r][c] = terrain;
    }
  }
  return map;
}

const hexMap = genMap();
let HEX_SIZE = 34, viewX = 0, viewY = 0;
let dragging = false, dragStart = {x:0,y:0}, viewStart = {x:0,y:0};
let selectedHex = null;

function hexCenter(col, row, s) {
  const w = 2*s, h = Math.sqrt(3)*s;
  return { x: col*w*0.75+w/2, y: row*h+(col%2===0?0:h/2)+h/2 };
}
function hexCorners(cx, cy, s) {
  const pts = [];
  for (let i=0;i<6;i++) { const a=(Math.PI/180)*60*i; pts.push({x:cx+s*Math.cos(a),y:cy+s*Math.sin(a)}); }
  return pts;
}
function lighten(hex, amt) {
  const n=parseInt(hex.replace('#',''),16);
  return `rgb(${Math.min(255,(n>>16)+amt)},${Math.min(255,((n>>8)&0xff)+amt)},${Math.min(255,(n&0xff)+amt)})`;
}

function drawHexMap() {
  const w=hexCanvas.width, h=hexCanvas.height, s=HEX_SIZE;
  hexCtx.clearRect(0,0,w,h);
  hexCtx.fillStyle='#0a1520'; hexCtx.fillRect(0,0,w,h);
  for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
    const {x:cx,y:cy}=hexCenter(c,r,s);
    const sx=cx+viewX, sy=cy+viewY;
    if (sx<-s*2||sx>w+s*2||sy<-s*2||sy>h+s*2) continue;
    const corners=hexCorners(sx,sy,s-1), t=TERRAIN[hexMap[r][c]];
    hexCtx.beginPath(); hexCtx.moveTo(corners[0].x,corners[0].y);
    corners.forEach(p=>hexCtx.lineTo(p.x,p.y)); hexCtx.closePath();
    const grad=hexCtx.createRadialGradient(sx,sy-s*.2,1,sx,sy,s);
    grad.addColorStop(0,lighten(t.fill,30)); grad.addColorStop(1,t.fill);
    hexCtx.fillStyle=grad; hexCtx.fill();
    hexCtx.strokeStyle=t.stroke; hexCtx.lineWidth=1; hexCtx.stroke();
    if (selectedHex&&selectedHex.c===c&&selectedHex.r===r) {
      hexCtx.beginPath(); hexCtx.moveTo(corners[0].x,corners[0].y);
      corners.forEach(p=>hexCtx.lineTo(p.x,p.y)); hexCtx.closePath();
      hexCtx.strokeStyle='#f0c040'; hexCtx.lineWidth=3; hexCtx.stroke();
    }
    if (t.label&&s>20) { hexCtx.font=`${Math.floor(s*.55)}px serif`; hexCtx.textAlign='center'; hexCtx.textBaseline='middle'; hexCtx.fillText(t.label,sx,sy); }
    if (s>=36) { hexCtx.fillStyle='rgba(255,255,255,.35)'; hexCtx.font='9px sans-serif'; hexCtx.textAlign='center'; hexCtx.textBaseline='middle'; hexCtx.fillText(`${c},${r}`,sx,sy+s*.55); }
  }
}

function pixelToHex(px, py, s) {
  const w=2*s, h=Math.sqrt(3)*s;
  const col=Math.round((px-w/2)/(w*.75));
  const cc=Math.max(0,Math.min(COLS-1,col));
  const row=Math.round((py-h/2-(cc%2===0?0:h/2))/h);
  return {c:cc, r:Math.max(0,Math.min(ROWS-1,row))};
}

function resizeHexCanvas() {
  hexCanvas.width=hexCanvas.parentElement.clientWidth;
  hexCanvas.height=hexCanvas.parentElement.clientHeight;
  drawHexMap();
}

hexCanvas.addEventListener('mousedown', e=>{ dragging=true; dragStart={x:e.clientX,y:e.clientY}; viewStart={x:viewX,y:viewY}; });
hexCanvas.addEventListener('mousemove', e=>{ if(!dragging)return; viewX=viewStart.x+(e.clientX-dragStart.x); viewY=viewStart.y+(e.clientY-dragStart.y); drawHexMap(); });
hexCanvas.addEventListener('mouseup', e=>{
  const dx=Math.abs(e.clientX-dragStart.x), dy=Math.abs(e.clientY-dragStart.y);
  dragging=false;
  if (dx<4&&dy<4) {
    const rect=hexCanvas.getBoundingClientRect();
    const h=pixelToHex(e.clientX-rect.left-viewX, e.clientY-rect.top-viewY, HEX_SIZE);
    selectedHex=h;
    document.getElementById('hexInfo').textContent=`Hexágono (${h.c},${h.r}) — ${hexMap[h.r][h.c].charAt(0).toUpperCase()+hexMap[h.r][h.c].slice(1)}`;
    drawHexMap();
  }
});
hexCanvas.addEventListener('mouseleave', ()=>{ dragging=false; });
hexCanvas.addEventListener('touchstart', e=>{ const t=e.touches[0]; dragging=true; dragStart={x:t.clientX,y:t.clientY}; viewStart={x:viewX,y:viewY}; },{passive:true});
hexCanvas.addEventListener('touchmove', e=>{ if(!dragging)return; const t=e.touches[0]; viewX=viewStart.x+(t.clientX-dragStart.x); viewY=viewStart.y+(t.clientY-dragStart.y); drawHexMap(); },{passive:true});
hexCanvas.addEventListener('touchend', ()=>{ dragging=false; });
document.getElementById('zoomIn').addEventListener('click',  ()=>{ HEX_SIZE=Math.min(70,HEX_SIZE+6); drawHexMap(); });
document.getElementById('zoomOut').addEventListener('click', ()=>{ HEX_SIZE=Math.max(16,HEX_SIZE-6); drawHexMap(); });
document.getElementById('resetView').addEventListener('click', ()=>{ HEX_SIZE=34; viewX=0; viewY=0; selectedHex=null; document.getElementById('hexInfo').textContent='Clic en un hexágono para seleccionarlo'; drawHexMap(); });
window.addEventListener('resize', resizeHexCanvas);
resizeHexCanvas();

/* === Character Sheet === */
const ATTR_NAMES = ['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'];
const attrVals = {};
function roll4d6() { const d=[1,2,3,4].map(()=>Math.ceil(Math.random()*6)); d.sort((a,b)=>a-b); return d.slice(1).reduce((s,v)=>s+v,0); }
function modifier(v) { const m=Math.floor((v-10)/2); return m>=0?`+${m}`:String(m); }
function buildAttrsGrid() {
  const grid=document.getElementById('attrsGrid'); grid.innerHTML='';
  ATTR_NAMES.forEach(name=>{
    const val=attrVals[name]||roll4d6(); attrVals[name]=val;
    const card=document.createElement('div'); card.className='attr-card';
    card.innerHTML=`<div class="attr-name">${name}</div><div class="attr-val">${val}</div><div class="attr-mod">${modifier(val)} mod</div>`;
    grid.appendChild(card);
  });
  updateSummary();
}
function updateSummary() {
  const name=document.getElementById('charName').value||'Sin nombre';
  const race=document.getElementById('charRace').value;
  const cls=document.getElementById('charClass').value;
  const level=document.getElementById('charLevel').value;
  const hp=(parseInt(level)*8)+Math.floor((attrVals['Constitución']-10)/2)*parseInt(level);
  document.getElementById('charSummary').innerHTML=
    `<strong style="color:var(--gold)">${name}</strong> — ${race} ${cls}, Nivel ${level}<br>` +
    `HP: <strong>${Math.max(1,hp)}</strong> &nbsp;|&nbsp; FUE: <strong>${attrVals['Fuerza']}</strong> &nbsp;|&nbsp; DES: <strong>${attrVals['Destreza']}</strong>`;
}
document.getElementById('rollAll').addEventListener('click',()=>{ ATTR_NAMES.forEach(n=>{attrVals[n]=roll4d6();}); buildAttrsGrid(); });
['charName','charRace','charClass','charLevel'].forEach(id=>document.getElementById(id).addEventListener('input',updateSummary));
document.getElementById('saveChar').addEventListener('click',()=>{ updateSummary(); alert('Personaje guardado localmente.'); });
buildAttrsGrid();

/* === Combat Simulator === */
let combatState = null;
function initCombat() {
  combatState={p1:{name:'Personaje 1',hp:30,maxHp:30,atk:6,def:3},p2:{name:'Monstruo',hp:25,maxHp:25,atk:5,def:2},round:0,over:false};
  updateCombatUI();
  document.getElementById('combatLog').innerHTML='<p class="log-msg">El combate aún no comenzó.</p>';
}
function updateCombatUI() {
  const {p1,p2}=combatState;
  document.getElementById('hp1').style.width=`${Math.max(0,(p1.hp/p1.maxHp)*100)}%`;
  document.getElementById('hp2').style.width=`${Math.max(0,(p2.hp/p2.maxHp)*100)}%`;
  document.getElementById('hp1Text').textContent=`HP: ${Math.max(0,p1.hp)} / ${p1.maxHp}`;
  document.getElementById('hp2Text').textContent=`HP: ${Math.max(0,p2.hp)} / ${p2.maxHp}`;
}
function rollD20(){return Math.ceil(Math.random()*20);}
function rollDmg(atk){return Math.ceil(Math.random()*atk)+Math.floor(atk/2);}
function doAttack(atk,def) {
  const roll=rollD20();
  if (roll===1) return {type:'miss',roll,dmg:0};
  if (roll===20) {const dmg=rollDmg(atk.atk)*2; def.hp-=Math.max(0,dmg-def.def); return {type:'crit',roll,dmg};}
  if (roll+atk.atk>12+def.def) {const dmg=rollDmg(atk.atk); def.hp-=Math.max(0,dmg-def.def); return {type:'hit',roll,dmg};}
  return {type:'miss',roll,dmg:0};
}
function addLog(msg,cls=''){const p=document.createElement('p');p.className=`log-msg ${cls}`;p.textContent=msg;const log=document.getElementById('combatLog');log.appendChild(p);log.scrollTop=log.scrollHeight;}
document.getElementById('nextRound').addEventListener('click',()=>{
  if (!combatState) initCombat();
  if (combatState.over) return;
  combatState.round++; addLog(`── Ronda ${combatState.round} ──`);
  const a1=doAttack(combatState.p1,combatState.p2);
  if(a1.type==='miss') addLog(`${combatState.p1.name} falla (d20:${a1.roll}).`,'miss');
  else if(a1.type==='crit') addLog(`¡CRÍTICO! ${combatState.p1.name} inflige ${a1.dmg} daño!`,'crit');
  else addLog(`${combatState.p1.name} impacta por ${a1.dmg} (d20:${a1.roll}).`,'hit');
  if (combatState.p2.hp<=0){addLog(`💀 ${combatState.p2.name} derrotado. ¡Victoria!`,'dead');combatState.over=true;updateCombatUI();document.getElementById('nextRound').disabled=true;return;}
  const a2=doAttack(combatState.p2,combatState.p1);
  if(a2.type==='miss') addLog(`${combatState.p2.name} falla (d20:${a2.roll}).`,'miss');
  else if(a2.type==='crit') addLog(`¡CRÍTICO! ${combatState.p2.name} inflige ${a2.dmg} daño!`,'crit');
  else addLog(`${combatState.p2.name} impacta por ${a2.dmg} (d20:${a2.roll}).`,'hit');
  if (combatState.p1.hp<=0){addLog(`💀 ${combatState.p1.name} cayó. ¡Derrota!`,'dead');combatState.over=true;document.getElementById('nextRound').disabled=true;}
  updateCombatUI();
});
document.getElementById('resetCombat').addEventListener('click',()=>{document.getElementById('nextRound').disabled=false;initCombat();});
initCombat();