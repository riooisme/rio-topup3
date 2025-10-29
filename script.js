/* script.js - shared behaviors:
   - navbar clock (Asia/Jakarta)
   - dynamic order summary rotation (suggestions)
   - helpers for pages (fill forms, compute prices, generate order number)
*/

/* ==== Clock (navbar) ==== */
function startNavClock(elSelector = '#navClock') {
  const el = document.querySelector(elSelector);
  if (!el) return;
  function tick() {
    const now = new Date();
    // show time in Asia/Jakarta
    const time = now.toLocaleString('id-ID', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12:false, timeZone:'Asia/Jakarta'
    });
    el.textContent = time + ' WIB';
  }
  tick();
  setInterval(tick, 1000);
}

/* ==== Order Suggestions (auto-rotate) ====
   If a page provides `window.suggestOrders` (array) this will rotate them into #suggestionArea
*/
function startOrderRotation(interval = 5000) {
  const area = document.getElementById('suggestionArea');
  if (!area) return;
  let idx = 0;
  if (!window.suggestOrders || !window.suggestOrders.length) return;
  function show() {
    const o = window.suggestOrders[idx];
    area.innerHTML = `
      <div class="order-line"><div>Game</div><div><strong>${o.game}</strong></div></div>
      <div class="order-line"><div>Nominal</div><div><strong>${o.nominal}</strong></div></div>
      <div class="order-line"><div>Harga</div><div><strong>${o.harga}</strong></div></div>
      <div class="order-line"><div>Waktu</div><div><strong>${new Date().toLocaleTimeString('id-ID',{hour12:false,timeZone:'Asia/Jakarta'})} WIB</strong></div></div>
    `;
    idx = (idx + 1) % window.suggestOrders.length;
  }
  show();
  setInterval(show, interval);
}

/* ==== Helpers for Topup/Bank pages ==== */
function formatRp(num){
  if (typeof num !== 'number') return num;
  return 'Rp ' + num.toLocaleString('id-ID');
}

/* compute total based on mapping */
const PRICE_MAP = {
  "50 Diamonds": 12000,
  "80 Diamonds": 25000,
  "170 Diamonds": 45000,
  "250 Diamonds": 70000,
  "500 Diamonds": 120000,
  "1000 Diamonds": 230000,
  // UC/VP support
  "60 UC": 25000,
  "100 Diamonds (FF)": 18000,
  "500 VP": 50000
};

function attachNominalListeners() {
  const nominalButtons = document.querySelectorAll('.nominal');
  const nominalInput = document.querySelector('input[name="nominal"]');
  const totalSpan = document.getElementById('totalDisplay');
  const totalInput = document.querySelector('input[name="total"]');
  if (!nominalButtons.length) return;
  nominalButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      nominalButtons.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const val = btn.dataset.value;
      if (nominalInput) nominalInput.value = val;
      const price = PRICE_MAP[val] || 0;
      if (totalSpan) totalSpan.textContent = formatRp(price);
      if (totalInput) totalInput.value = formatRp(price);
    });
  });
}

/* generate order id: #F1-YYYYMMDD-HHMMSS-RND */
function generateOrderId() {
  const d = new Date();
  const pad = n => String(n).padStart(2,'0');
  const y = d.getFullYear();
  const m = pad(d.getMonth()+1);
  const day = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  const rnd = Math.floor(Math.random()*900)+100;
  return `F1-${y}${m}${day}-${hh}${mm}${ss}-${rnd}`;
}

/* parse URL params helper */
function paramsToObj() {
  const ps = new URLSearchParams(window.location.search);
  const out = {};
  for (const [k,v] of ps.entries()) out[k]=v;
  return out;
}

/* fill confirmation fields from URL params */
function fillConfirmationFromParams(mapping){
  const params = paramsToObj();
  for (const key in mapping){
    const elId = mapping[key];
    const value = params[key] || mapping[key+'_default'] || '-';
    const el = document.getElementById(elId);
    if (el) el.textContent = value;
  }
}

/* init on DOMReady: */
document.addEventListener('DOMContentLoaded', ()=>{
  startNavClock();
  startOrderRotation();
  attachNominalListeners();
});
