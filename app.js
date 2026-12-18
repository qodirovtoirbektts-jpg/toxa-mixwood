const woods = [
  { id: 'qaragay', name: 'Qaragʻay', price: 285000, color: '#e2c18f', life: '10–12 yil', note: 'Antiseptik bilan ishlangan. Soyabon ostiga va arzon variant kerak boʻlsa.' },
  { id: 'termo', name: 'Termo-qaragʻay', price: 465000, color: '#8a5a35', life: '20+ yil', note: '200 °C da ishlov berilgan, namlikdan deyarli shishmaydi. Rangi toʻq jigarrang.' },
  { id: 'lichinka', name: 'Lichinka', price: 540000, color: '#c98e5a', life: '25+ yil', note: 'Qattiq va ogʻir yogʻoch, tabiiy smolasi chirishdan saqlaydi.' },
  { id: 'eman', name: 'Eman', price: 1150000, color: '#a4794a', life: '30+ yil', note: 'Buyurtma asosida, 2–3 haftada. Asosan ichki zinapoya va pol uchun.' }
];

// Taxta: 140 × 28 mm, uzunligi 4 m → bitta taxta 0,56 m²
const BOARD_M2 = 0.56;
const LAG_STEP = 0.5;      // lag oraligʻi, m
const LAG_PRICE = 38000;   // 1 metr lag (50 × 75 mm)
const SCREW_PER_M2 = 28;
const SCREW_PACK = 200;
const SCREW_PACK_PRICE = 95000;
const OIL_PER_M2 = 0.25;   // litr, ikki qatlam
const OIL_PRICE = 165000;  // 1 litr
const INSTALL_M2 = 120000;

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const som = (n) => (Math.round(n / 1000) * 1000).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm';
const num = (n, d = 1) => n.toLocaleString('ru-RU', { maximumFractionDigits: d });

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

function renderWoods() {
  $('#woods').innerHTML = woods.map((w) => `
    <article class="wood">
      <div class="swatch" style="--c:${w.color}"></div>
      <h3>${w.name}</h3>
      <p class="muted small">${w.note}</p>
      <div class="wood-foot"><strong>${som(w.price)} / m²</strong><span>${w.life}</span></div>
    </article>`).join('');
  $('#woodSelect').innerHTML = woods.map((w, i) => `<option value="${w.id}" ${i === 1 ? 'selected' : ''}>${w.name} — ${som(w.price)} / m²</option>`).join('');
}

let bill = {};
function recalc() {
  const f = $('#calc');
  const len = Math.max(0, Number(f.elements.len.value) || 0);
  const wid = Math.max(0, Number(f.elements.wid.value) || 0);
  const w = woods.find((x) => x.id === f.elements.wood.value);
  const install = f.querySelector('input[name="install"]:checked').value === '1';
  const oil = f.elements.oil.checked;

  const area = len * wid;
  const boards = Math.ceil((area * 1.1) / BOARD_M2); // 10% kesish uchun zaxira
  const boardsCost = boards * BOARD_M2 * w.price;
  const lagM = Math.ceil(wid / LAG_STEP + 1) * len;
  const lagCost = lagM * LAG_PRICE;
  const packs = Math.ceil((area * SCREW_PER_M2) / SCREW_PACK);
  const screwCost = packs * SCREW_PACK_PRICE;
  const liters = Math.ceil(area * OIL_PER_M2);
  const oilCost = oil ? liters * OIL_PRICE : 0;
  const installCost = install ? area * INSTALL_M2 : 0;
  const delivery = area >= 30 ? 0 : 250000;

  const lines = [
    [`${w.name} taxtasi — ${boards} dona (${num(boards * BOARD_M2)} m²)`, boardsCost],
    [`Lag 50×75 mm — ${num(lagM, 0)} m`, lagCost],
    [`Shurup — ${packs} quti`, screwCost],
    oil && [`Moy — ${liters} litr`, oilCost],
    install && [`Yotqizish — ${num(area)} m²`, installCost],
    ['Yetkazib berish', delivery]
  ].filter(Boolean);
  const total = lines.reduce((s, [, p]) => s + p, 0);
  bill = { area, w, total };

  $('#billLines').innerHTML = `<li class="area"><span>Maydon</span><span>${num(area)} m²</span></li>` +
    lines.map(([n, p]) => `<li><span>${n}</span><span>${p ? som(p) : 'bepul'}</span></li>`).join('');
  $('#billTotal').textContent = som(total);
  $('#billNote').textContent = area === 0
    ? 'Uzunlik va enini kiriting.'
    : `Kesish uchun 10% zaxira qoʻshildi. ${install ? `Montaj ${Math.max(1, Math.ceil(area / 12))} kun davom etadi.` : 'Montaj boʻyicha qoʻllanmani taxta bilan birga beramiz.'}`;
}

function openModal(open) {
  $('#modal').classList.toggle('open', open);
  $('#modal').setAttribute('aria-hidden', String(!open));
}

document.addEventListener('DOMContentLoaded', () => {
  renderWoods();
  recalc();
  $('#calc').addEventListener('input', recalc);
  $('#calc').addEventListener('change', recalc);

  $('#sendBill').addEventListener('click', () => {
    if (!bill.area) { toast('Avval terassa oʻlchamini kiriting.'); return; }
    $('#modalSummary').textContent = `${num(bill.area)} m² terassa, ${bill.w.name}, jami taxminan ${som(bill.total)}. Menejer qoldiqni tekshirib, qoʻngʻiroq qiladi.`;
    openModal(true);
  });
  $('#modalClose').addEventListener('click', () => openModal(false));
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') openModal(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openModal(false); });

  $('#leadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.name.value.trim();
    const digits = f.elements.phone.value.replace(/\D/g, '');
    const err = f.querySelector('.form-error');
    if (name.length < 2) { err.textContent = 'Ismingizni yozing.'; f.elements.name.focus(); return; }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      f.elements.phone.focus();
      return;
    }
    err.textContent = '';
    f.reset();
    openModal(false);
    toast(`Rahmat, ${name}! Bir soat ichida qoʻngʻiroq qilamiz.`);
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => { e.preventDefault(); $('#credits').hidden = !$('#credits').hidden; });
});
