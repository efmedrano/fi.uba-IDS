document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

const WHEEL_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const RED_NUMS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

function numColor(n) {
  if (n === 0) return '#155a28';
  return RED_NUMS.has(n) ? '#9b1c1c' : '#111';
}

const canvas = document.getElementById('rouletteCanvas');
const ctx    = canvas.getContext('2d');
const CX = canvas.width / 2, CY = canvas.height / 2;
const R_OUTER = 175, R_INNER = 90;
const SLICES = WHEEL_ORDER.length;
const SLICE_A = (2 * Math.PI) / SLICES;
let wheelAngle = 0;

function drawWheel(angle) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(CX, CY);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, R_OUTER + 6, 0, 2 * Math.PI);
  ctx.fillStyle = '#8B6914';
  ctx.fill();
  for (let i = 0; i < SLICES; i++) {
    const startA = i * SLICE_A - Math.PI / 2;
    const n = WHEEL_ORDER[i];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R_OUTER, startA, startA + SLICE_A);
    ctx.closePath();
    ctx.fillStyle = numColor(n);
    ctx.fill();
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.rotate(startA + SLICE_A / 2);
    ctx.translate(R_INNER + (R_OUTER - R_INNER) * 0.55, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 0, 0);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, R_INNER, 0, 2 * Math.PI);
  ctx.fillStyle = '#1a1a2e';
  ctx.fill();
  ctx.strokeStyle = '#8B6914';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}
drawWheel(0);

let selectedChip = 10;
document.querySelectorAll('.chip').forEach(c => {
  c.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    selectedChip = parseInt(c.dataset.value, 10);
  });
});
document.querySelector('.chip[data-value="10"]').classList.add('active');

let balance = 1000, bets = {};
const balanceEl  = document.getElementById('balance');
const totalBetEl = document.getElementById('totalBet');

function updateBalanceDisplay() {
  balanceEl.textContent  = `$${balance}`;
  totalBetEl.textContent = `$${Object.values(bets).reduce((s,v)=>s+v,0)}`;
}

const LAYOUT_NUMBERS = [
  [3,6,9,12,15,18,21,24,27,30,33,36],
  [2,5,8,11,14,17,20,23,26,29,32,35],
  [1,4,7,10,13,16,19,22,25,28,31,34]
];
const OUTSIDE_BETS = [
  {label:'1-12',key:'dozen1'},{label:'13-24',key:'dozen2'},{label:'25-36',key:'dozen3'},
  {label:'1-18',key:'low'},{label:'PAR',key:'even'},{label:'ROJO',key:'red'},
  {label:'NEGRO',key:'black'},{label:'IMPAR',key:'odd'},{label:'19-36',key:'high'},
];

function buildPaño() {
  const paño = document.getElementById('paño');
  paño.style.gridTemplateColumns = 'repeat(14, 1fr)';
  const zero = document.createElement('div');
  zero.className = 'paño-cell green';
  zero.textContent = '0';
  zero.style.gridRow = '1 / span 3';
  zero.style.gridColumn = '1';
  zero.dataset.key = '0';
  addBetClick(zero, '0');
  paño.appendChild(zero);
  LAYOUT_NUMBERS.forEach((row, rowIdx) => {
    row.forEach((n, colIdx) => {
      const cell = document.createElement('div');
      cell.className = `paño-cell ${RED_NUMS.has(n) ? 'red' : 'black'}`;
      cell.textContent = n;
      cell.style.gridRow    = rowIdx + 1;
      cell.style.gridColumn = colIdx + 2;
      cell.dataset.key = String(n);
      addBetClick(cell, String(n));
      paño.appendChild(cell);
    });
    const t = document.createElement('div');
    t.className = 'paño-cell outside';
    t.textContent = '2:1';
    t.style.gridRow    = rowIdx + 1;
    t.style.gridColumn = '14';
    t.dataset.key = `col${3-rowIdx}`;
    addBetClick(t, `col${3-rowIdx}`);
    paño.appendChild(t);
  });
  OUTSIDE_BETS.forEach((bet, i) => {
    const cell = document.createElement('div');
    cell.className = 'paño-cell outside';
    cell.textContent = bet.label;
    cell.style.gridRow    = '4';
    cell.style.gridColumn = String(Math.floor(i/3)*4 + (i%3) + 2);
    cell.dataset.key = bet.key;
    addBetClick(cell, bet.key);
    paño.appendChild(cell);
  });
}

function addBetClick(cell, key) {
  cell.addEventListener('click', () => {
    if (balance < selectedChip) return;
    bets[key] = (bets[key] || 0) + selectedChip;
    balance -= selectedChip;
    renderChips();
    updateBalanceDisplay();
  });
}

function renderChips() {
  document.querySelectorAll('.bet-chip').forEach(c => c.remove());
  for (const [key, amount] of Object.entries(bets)) {
    const cell = document.querySelector(`.paño-cell[data-key="${key}"]`);
    if (!cell) continue;
    const chip = document.createElement('div');
    chip.className = 'bet-chip';
    chip.textContent = amount >= 100 ? `${amount/100}c` : amount;
    cell.appendChild(chip);
  }
}

document.getElementById('clearBet').addEventListener('click', () => {
  balance += Object.values(bets).reduce((s,v)=>s+v,0);
  bets = {}; renderChips(); updateBalanceDisplay();
});

buildPaño();
updateBalanceDisplay();

const spinBtn       = document.getElementById('spinBtn');
const resultDisplay = document.getElementById('rouletteResult');
let spinning = false;

function payout(result) {
  let win = 0;
  const n = parseInt(result, 10);
  for (const [key, amount] of Object.entries(bets)) {
    const k = parseInt(key, 10);
    if (!isNaN(k)) { if (k === n) win += amount * 36; }
    else switch (key) {
      case 'red':    if (RED_NUMS.has(n)) win += amount*2; break;
      case 'black':  if (!RED_NUMS.has(n)&&n!==0) win += amount*2; break;
      case 'even':   if (n!==0&&n%2===0) win += amount*2; break;
      case 'odd':    if (n%2===1) win += amount*2; break;
      case 'low':    if (n>=1&&n<=18) win += amount*2; break;
      case 'high':   if (n>=19&&n<=36) win += amount*2; break;
      case 'dozen1': if (n>=1&&n<=12) win += amount*3; break;
      case 'dozen2': if (n>=13&&n<=24) win += amount*3; break;
      case 'dozen3': if (n>=25&&n<=36) win += amount*3; break;
      case 'col1':   if (n%3===1) win += amount*3; break;
      case 'col2':   if (n%3===2) win += amount*3; break;
      case 'col3':   if (n%3===0&&n!==0) win += amount*3; break;
    }
  }
  return win;
}

spinBtn.addEventListener('click', () => {
  if (spinning) return;
  if (!Object.keys(bets).length) { resultDisplay.textContent = '¡Apostá!'; return; }
  spinning = true; spinBtn.disabled = true; resultDisplay.textContent = '…';
  const resultIdx = Math.floor(Math.random() * SLICES);
  const resultNum = WHEEL_ORDER[resultIdx];
  const targetOffset = -(resultIdx * SLICE_A + SLICE_A / 2);
  const extraSpins   = (5 + Math.floor(Math.random()*4)) * 2 * Math.PI;
  const targetAngle  = wheelAngle + extraSpins + (targetOffset - (wheelAngle % (2*Math.PI)) + 4*Math.PI) % (2*Math.PI);
  const startAngle = wheelAngle;
  const duration   = 4000 + Math.random() * 1500;
  let startTime = null;
  function easeOut(t) { return 1 - Math.pow(1-t, 4); }
  function animate(ts) {
    if (!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / duration, 1);
    wheelAngle = startAngle + (targetAngle - startAngle) * easeOut(progress);
    drawWheel(wheelAngle);
    if (progress < 1) { requestAnimationFrame(animate); return; }
    spinning = false; spinBtn.disabled = false;
    resultDisplay.textContent = resultNum;
    resultDisplay.style.color = RED_NUMS.has(resultNum) ? '#e63946' : resultNum===0 ? '#2dc653' : '#e0e0e0';
    balance += payout(String(resultNum));
    bets = {}; renderChips(); updateBalanceDisplay();
  }
  requestAnimationFrame(animate);
});