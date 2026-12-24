/* ============================================================
   القاموس الناطق — منطق المتجر (واجهة فقط)
   ------------------------------------------------------------
   كل حاجة بتشتغل على localStorage. كل مكان محتاج سيرفر متعَلّم
   بـ  STUB  ورقمه، وشرحه الكامل في ملف STUBS.md.

   للعرض التجريبي: افتح الموقع بـ ?demo=1
   ============================================================ */

/* ---------------- البيانات الثابتة (المنتج والأسعار) ---------------- */

const GRADES = {
  prim: [
    { id:'prim1', name:'أولى ابتدائي',   tag:'١', price:150 },
    { id:'prim2', name:'تانية ابتدائي',  tag:'٢', price:150 },
    { id:'prim3', name:'تالتة ابتدائي',  tag:'٣', price:150 },
    { id:'prim4', name:'رابعة ابتدائي',  tag:'٤', price:150 },
    { id:'prim5', name:'خامسة ابتدائي',  tag:'٥', price:150 },
    { id:'prim6', name:'سادسة ابتدائي',  tag:'٦', price:150 },
  ],
  prep: [
    { id:'prep1', name:'أولى إعدادي',  tag:'١', price:250 },
    { id:'prep2', name:'تانية إعدادي', tag:'٢', price:250 },
    { id:'prep3', name:'تالتة إعدادي', tag:'٣', price:250 },
  ],
};

const STAGES = {
  prim: { id:'stage-prim', name:'المرحلة الابتدائية كاملة', price:600,
          sub:'الصفوف الستة من أولى لسادسة ابتدائي', grades:['prim1','prim2','prim3','prim4','prim5','prim6'] },
  prep: { id:'stage-prep', name:'المرحلة الإعدادية كاملة', price:600,
          sub:'الصفوف الثلاثة من أولى لتالتة إعدادي', grades:['prep1','prep2','prep3'] },
};

/* باقة ٣ صفوف: في الابتدائي بس.
   في الإعدادي الـ٣ صفوف هما المرحلة كلها بنفس السعر (600)،
   فمفيش باقة منفصلة هناك — عشان السعر ما يظهرش مرتين لحاجة واحدة. */
const BUNDLES = {
  prim: { id:'bundle-prim3', name:'أي ٣ صفوف ابتدائي', price:350, stage:'prim', pick:3,
          sub:'اختار أي ٣ صفوف من الستة' },
};

/* أسعار الصفحة بتتكتب من الأرقام دي، مفيش سعر مكتوب بالإيد في HTML */
const PRICE_LINE = {
  prim: 'صف واحد بـ150 جنيه، وأي ٣ صفوف بـ350، والمرحلة كلها (٦ صفوف) بـ600.',
  prep: 'صف واحد بـ250 جنيه، والمرحلة كلها (٣ صفوف) بـ600.',
};

/* كل عنصر في السلة أو الطلب بيتمثل بالـ id بتاعه */
function bundleGrades(id){
  const picked = State.bundle[id] || [];
  return picked.map(gid => [...GRADES.prim, ...GRADES.prep].find(g => g.id === gid)).filter(Boolean);
}

function findItem(id){
  for (const g of [...GRADES.prim, ...GRADES.prep]) if (g.id === id) return {...g, kind:'grade'};
  for (const s of Object.values(STAGES)) if (s.id === id) return {...s, kind:'stage'};
  for (const b of Object.values(BUNDLES)){
    if (b.id !== id) continue;
    const picked = bundleGrades(id);
    return { ...b, kind:'bundle', grades:picked.map(g => g.id),
             name: picked.length ? `${b.name} (${picked.map(g => g.name).join('، ')})` : b.name };
  }
  return null;
}
/* رقم الدفع: نفس الرقم لإنستا باي والمحفظة. غيّره هنا وبس. */
const PAY_NUMBER = '01279217092';

const money = n => `${n} جنيه`;
const cartCountLabel = n => n === 0 ? 'السلة فاضية' : n === 1 ? 'عنصر واحد' : n === 2 ? 'عنصرين' : `${n} عناصر`;

/* ---------------- التخزين المحلي ---------------- */

const LS = {
  user:   'qamoos.user',
  cart:   'qamoos.cart',
  bundle: 'qamoos.bundle',  // الصفوف المختارة في باقة الـ٣
  orders: 'qamoos.orders',
  phone:  'qamoos.phone',   // آخر رقم استخدمه للدخول (متابعة بدون اسم)
};

const read  = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('localStorage ممتلئ', e); } };

const State = {
  user:   read(LS.user, null),          // { name, phone }
  phone:  read(LS.phone, null),         // الرقم اللي بنعرض بيه الطلبات
  cart:   read(LS.cart, []),            // [id]
  bundle: read(LS.bundle, {}),          // { 'bundle-prim3': ['prim1','prim2','prim3'] }
  orders: read(LS.orders, []),          // [order]
  view:   'welcome',
  stage:  'prim',
  proof:  null,                         // dataURL لصورة التحويل
};

/* ============================================================
   STUB 1..6 — مكان السيرفر
   ------------------------------------------------------------
   الدوال دي هي كل حاجة الواجهة محتاجاها من الباك إند.
   دلوقتي بتقرا وتكتب في localStorage، ولما السيرفر يبقى جاهز
   بنستبدل جسم كل دالة بـ fetch واحد. الشرح الكامل في STUBS.md.
   ============================================================ */
const Backend = {

  /* STUB 1 — تسجيل مشتري
     POST /api/buyers   { name, phone }  →  { buyer_id, name, phone }
     المطلوب من السيرفر: يتأكد إن الرقم مش متسجل قبل كده (upsert)،
     ويرجّع buyer_id ثابت نستخدمه في الطلبات. */
  async registerBuyer({ name, phone }){
    const user = { name: name.trim(), phone, createdAt: new Date().toISOString() };
    write(LS.user, user);
    return user;
  },

  /* STUB 2 — البحث عن مشتري برقم الموبايل (متابعة الطلبات بدون اسم)
     GET /api/buyers?phone=01xxxxxxxxx  →  { buyer_id, name } | 404
     المطلوب: رد سريع، ومحاولات محدودة في الدقيقة عشان منع التخمين. */
  async findBuyerByPhone(phone){
    if (State.user && State.user.phone === phone) return State.user;
    return { name: null, phone };
  },

  /* STUB 3 — طلبات رقم معيّن
     GET /api/orders?phone=01xxxxxxxxx  →  [ { order_id, code, created_at, items, total, status, delivery } ]
     status: "pending" | "confirmed" | "delivered"
     delivery: null أو { filename, url }  (لينك تحميل ملف اللينكات)
     ملاحظة: السيرفر لازم يرجّع بس طلبات الرقم ده. */
  async listOrders(phone){
    return State.orders
      .filter(o => o.phone === phone)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /* STUB 4 — إنشاء طلب جديد بعد الدفع
     POST /api/orders  { name, phone, items:[{id,name,price}], total, proof_upload_id }
     →  { order_id, code, status:"pending", created_at }
     المطلوب: يتحقق من السعر على السيرفر (مش ياخده من المتصفح)،
     ويحفظ الطلب بحالة "في انتظار تأكيد الدفع". */
  async createOrder({ name, phone, items, total, proofDataUrl }){
    const order = {
      id: 'ord_' + Date.now().toString(36),
      code: 'QM-' + String(1000 + Math.floor(Math.random() * 9000)),
      name, phone,
      items: items.map(i => ({ id:i.id, name:i.name, price:i.price })),
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      proof: proofDataUrl,      // في السيرفر: صورة على التخزين + proof_upload_id
      delivery: null,           // بيتحط بعد تأكيد الدفع والتجهيز
    };
    State.orders = [...State.orders, order];
    write(LS.orders, State.orders);
    return order;
  },

  /* STUB 5 — رفع صورة التحويل
     POST /api/orders/:id/proof  (multipart/form-data, field: proof)
     →  { proof_upload_id, preview_url }
     المطلوب: تخزين الصورة (R2 أو S3)، ربطها بالطلب، وحد أقصى 5 ميجا.
     دلوقتي: الصورة بتتصغّر في المتصفح وبتتحفظ في localStorage. */
  async uploadProof(orderId, dataUrl){
    const idx = State.orders.findIndex(o => o.id === orderId);
    if (idx > -1){ State.orders[idx].proof = dataUrl; write(LS.orders, State.orders); }
    return { proof_upload_id: 'local_' + orderId };
  },

  /* STUB 6 — ملف اللينكات
     GET /api/orders/:id/delivery  →  { filename, url } | 404
     المطلوب: بعد ما الأدمن يأكد الدفع ويجهّز نسخة المشتري على جيت هاب،
     بيتحط ملف txt فيه الصفوف وتحتها الدروس، والموقع بيظهر زر التحميل.
     دلوقتي: الملف بيتولّد في المتصفح من بيانات الطلب (نسخة تجريبية). */
  async getDelivery(orderId){
    const order = State.orders.find(o => o.id === orderId);
    return order ? order.delivery : null;
  },
};

/* ---------------- التنقل بين الشاشات ---------------- */

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function go(view, opts = {}){
  State.view = view;
  $$('.view').forEach(v => v.hidden = true);
  const el = $('#view-' + view);
  if (el) el.hidden = false;
  $('#cartbar').hidden = view !== 'products' || State.cart.length === 0;
  window.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
  if (view === 'orders') renderOrders();
  if (view === 'products') renderProducts();
  if (view === 'pay') renderPay();
  history.replaceState(null, '', '#' + view);
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]');
  if (t){ e.preventDefault(); go(t.dataset.go); }
});

/* ---------------- التسجيل والدخول ---------------- */

const PHONE_RE = /^01[0125][0-9]{8}$/;

function showErr(el, msg){ el.textContent = msg; el.hidden = false; }
function hideErr(el){ el.hidden = true; }

$('#form-register').addEventListener('submit', async e => {
  e.preventDefault();
  const name  = $('#reg-name').value.trim();
  const phone = $('#reg-phone').value.trim();
  const err   = $('#reg-err');
  hideErr(err);

  if (name.split(/\s+/).length < 2) return showErr(err, 'اكتب الاسم بالكامل: الاسم الأول واسم العيلة.');
  if (!PHONE_RE.test(phone))        return showErr(err, 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.');

  State.user  = await Backend.registerBuyer({ name, phone });
  State.phone = phone;
  write(LS.phone, phone);
  toast(`أهلًا ${name.split(' ')[0]} 👋 اختار صفك وابدأ.`);
  go('products');
});

$('#form-lookup').addEventListener('submit', async e => {
  e.preventDefault();
  const phone = $('#look-phone').value.trim();
  const err   = $('#look-err');
  hideErr(err);
  if (!PHONE_RE.test(phone)) return showErr(err, 'اكتب رقم موبايل صحيح: 11 رقم ويبدأ بـ 01.');

  State.phone = phone;
  write(LS.phone, phone);
  await Backend.findBuyerByPhone(phone);
  go('orders');
});

/* ---------------- المنتجات ---------------- */

function renderProducts(){
  const stage = State.stage;
  const st = STAGES[stage];
  const bundle = BUNDLES[stage] || null;
  const inCart = id => State.cart.includes(id);
  const stageInCart = Object.values(STAGES).find(s => State.cart.includes(s.id));
  const bundleInCart = !!(bundle && inCart(bundle.id));
  const coveredByBundle = gid => !!bundleInCart && (State.bundle[bundle.id] || []).includes(gid);

  $('#productsSub').textContent = PRICE_LINE[stage];

  $('#stageBox').innerHTML = `
    <div class="stage-card">
      <span class="tag">أوفر اختيار</span>
      <h3>${st.name}</h3>
      <p class="st-sub">${st.sub} — كلهم في مكان واحد.</p>
      <div class="st-foot">
        <div class="price">${money(st.price)}</div>
        <button class="add-btn ${inCart(st.id) ? 'on' : ''}" data-add="${st.id}" type="button">
          ${inCart(st.id) ? 'في السلة ✓' : 'ضيف المرحلة'}
        </button>
      </div>
    </div>
    ${bundle ? `
    <div class="stage-card bundle-card">
      <span class="tag alt">باقة ٣ صفوف</span>
      <h3>${bundle.name}</h3>
      <p class="st-sub">${bundle.sub} — السعر واحد مهما اختارت.</p>
      <div class="st-foot">
        <div class="price">${money(bundle.price)}</div>
        ${stageInCart && stageInCart.id === st.id
          ? '<span class="cov">داخل المرحلة ✓</span>'
          : `<button class="add-btn ${bundleInCart ? 'on' : ''}" data-add="${bundle.id}" type="button">
               ${bundleInCart ? 'في السلة ✓' : `اختار ${bundle.pick} صفوف`}
             </button>`}
      </div>
    </div>` : ''}`;

  $('#gradeList').innerHTML = GRADES[stage].map(g => {
    const covered = !!(stageInCart && stageInCart.grades.includes(g.id));
    const inBundle = coveredByBundle(g.id);
    return `
    <div class="item ${inCart(g.id) || inBundle ? 'in-cart' : ''}">
      <div class="ico">${g.tag}</div>
      <div class="body">
        <b>${g.name}</b>
        <span>قاموس الصف كامل</span>
      </div>
      <div class="side">
        ${covered || inBundle ? '' : `<div class="p">${money(g.price)}</div>`}
        ${covered
          ? '<span class="cov">داخل المرحلة ✓</span>'
          : inBundle
            ? '<span class="cov">داخل باقة الـ٣ ✓</span>'
            : `<button class="add-btn ${inCart(g.id) ? 'on' : ''}" data-add="${g.id}" type="button">${inCart(g.id) ? 'في السلة ✓' : 'ضيف'}</button>`}
      </div>
    </div>`;
  }).join('');

  $$('.add-btn').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.add;
    const it = findItem(id);
    if (it && it.kind === 'bundle' && !State.cart.includes(id)) return openBundlePicker(id);
    toggleCart(id);
  }));
  renderCartBar();
}

/* المرحلة اللي العنصر بتاعها: صف أو مرحلة أو باقة */
function stageKeyOf(id){
  for (const [k, s] of Object.entries(STAGES)){
    if (s.id === id || s.grades.includes(id)) return k;
  }
  for (const [k, b] of Object.entries(BUNDLES)) if (b.id === id) return k;
  return null;
}

function toggleCart(id){
  const item = findItem(id);
  if (!item) return;
  const key = stageKeyOf(id);
  const stageInCart = Object.values(STAGES).find(s => State.cart.includes(s.id));
  if (stageInCart && item.kind === 'grade' && stageInCart.grades.includes(id)) return;  // داخلة في المرحلة
  if (stageInCart && item.kind === 'bundle' && STAGES[key].id === stageInCart.id) return;
  const bundleForStage = BUNDLES[key];
  if (item.kind === 'grade' && bundleForStage && State.cart.includes(bundleForStage.id)
      && (State.bundle[bundleForStage.id] || []).includes(id)) return;  // داخلة في باقة الـ٣
  const has = State.cart.includes(id);

  if (has){
    State.cart = State.cart.filter(x => x !== id);
    if (item.kind === 'bundle'){ delete State.bundle[id]; write(LS.bundle, State.bundle); }
    toast(`شيلنا ${item.name} من السلة.`);
  } else if (item.kind === 'stage'){
    /* المرحلة كاملة بتشيل الصفوف المنفردة والباقة اللي جواها، عشان ميتحسبوش مرتين */
    const bundleId = bundleForStage && bundleForStage.id;
    const covered = [...item.grades, ...(bundleId ? [bundleId] : [])];
    const removed = State.cart.filter(x => covered.includes(x));
    State.cart = State.cart.filter(x => !covered.includes(x));
    if (bundleId && State.bundle[bundleId]){ delete State.bundle[bundleId]; write(LS.bundle, State.bundle); }
    State.cart.push(id);
    toast(removed.length
      ? `ضفنا ${item.name}، وشيلنا ${removed.length} صف كان في السلة.`
      : `ضفنا ${item.name} للسلة.`);
  } else {
    /* صف منفرد بيشيل المرحلة الكاملة لو كانت في السلة */
    const stage = Object.values(STAGES).find(s => s.grades.includes(id));
    if (stage && State.cart.includes(stage.id)){
      State.cart = State.cart.filter(x => x !== stage.id);
      toast(`ضفنا ${item.name}، وشيلنا المرحلة الكاملة من السلة.`);
    } else {
      toast(`ضفنا ${item.name} للسلة.`);
    }
    State.cart.push(id);
  }

  write(LS.cart, State.cart);
  if (State.view === 'products') renderProducts(); else renderCartBar();
}

/* ---------------- اختيار صفوف باقة الـ٣ ---------------- */

let pickSel = [];
let pickBundleId = null;

function openBundlePicker(id){
  const b = findItem(id);
  if (!b) return;
  pickBundleId = id;
  pickSel = [];
  $('#bundleTitle').textContent = `اختار ${b.pick} صفوف`;
  $('#bundleSub').textContent = `أي ${b.pick} صفوف من ${GRADES[b.stage].length} بـ${money(b.price)} — السعر واحد مهما اختارت.`;
  paintPickList(b);
  $('#bundleSheet').hidden = false;
  document.body.classList.add('sheet-open');
}

function closeBundlePicker(){
  $('#bundleSheet').hidden = true;
  document.body.classList.remove('sheet-open');
  pickBundleId = null;
  pickSel = [];
}

function paintPickList(b){
  $('#bundlePickList').innerHTML = GRADES[b.stage].map(g => `
    <button class="pick ${pickSel.includes(g.id) ? 'on' : ''}" data-pick="${g.id}" type="button">
      <span class="pick-ico">${g.tag}</span>
      <span class="pick-nm">${g.name}</span>
      <span class="pick-tick">✓</span>
    </button>`).join('');
  $$('[data-pick]').forEach(el => el.addEventListener('click', () => {
    const gid = el.dataset.pick;
    if (pickSel.includes(gid)) pickSel = pickSel.filter(x => x !== gid);
    else if (pickSel.length < b.pick) pickSel.push(gid);
    paintPickList(b);
  }));
  $('#bundlePickCount').textContent = `${pickSel.length} من ${b.pick}`;
  $('#bundlePickDone').disabled = pickSel.length !== b.pick;
}

function addBundle(id, picked){
  const b = Object.values(BUNDLES).find(x => x.id === id);
  if (!b || picked.length !== b.pick) return;
  State.bundle[id] = [...picked];
  const removed = State.cart.filter(x => picked.includes(x));
  State.cart = State.cart.filter(x => !picked.includes(x) && x !== id);
  State.cart.push(id);
  write(LS.bundle, State.bundle);
  write(LS.cart, State.cart);
  toast(removed.length
    ? `ضفنا ${b.name}، وشيلنا ${removed.length} صف كان في السلة.`
    : `ضفنا ${b.name} للسلة.`);
  renderProducts();
}

$('#bundlePickDone').addEventListener('click', () => {
  if (!pickBundleId) return;
  const id = pickBundleId;
  const picked = [...pickSel];
  closeBundlePicker();
  addBundle(id, picked);
});
$$('[data-sheet-close]').forEach(el => el.addEventListener('click', closeBundlePicker));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#bundleSheet').hidden) closeBundlePicker();
});

function cartTotal(){ return State.cart.reduce((s, id) => s + (findItem(id)?.price || 0), 0); }

function renderCartBar(){
  const n = State.cart.length;
  $('#cartbar').hidden = !(State.view === 'products' && n > 0);
  $('#cartCount').textContent = cartCountLabel(n);
  $('#cartTotal').textContent = money(cartTotal());
}

$('#goPay').addEventListener('click', () => {
  if (!State.cart.length) return toast('السلة فاضية، اختار صف الأول.');
  go('pay');
});

$$('.tab').forEach(t => t.addEventListener('click', () => {
  $$('.tab').forEach(x => x.classList.remove('on'));
  t.classList.add('on');
  State.stage = t.dataset.stage;
  renderProducts();
}));

/* ---------------- الدفع ---------------- */

function renderPay(){
  const items = State.cart.map(findItem).filter(Boolean);
  $('#sumList').innerHTML = items.map(i => `
    <li>
      <span class="nm">${i.name}${i.kind === 'stage'
        ? '<small>المرحلة كاملة</small>'
        : i.kind === 'bundle' ? `<small>باقة ${i.pick} صفوف</small>` : ''}</span>
      <span class="pr">${money(i.price)}</span>
    </li>`).join('');
  $('#sumTotal').textContent = money(cartTotal());
  updateConfirm();
}

/* تصغير صورة التحويل قبل التخزين — في السيرفر بيترفع زي ما هو */
function compressImage(file, maxSide = 900, quality = 0.72){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

$('#proofInput').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('الملف لازم يكون صورة.');
  try {
    State.proof = await compressImage(file);
    $('#proofImg').src = State.proof;
    $('#proofMeta').textContent = file.name;
    $('#proofPreview').hidden = false;
    $('#dropZone').hidden = true;
    updateConfirm();
  } catch { toast('مقدرناش نقرا الصورة، جرّب صورة تانية.'); }
});

$('#proofRemove').addEventListener('click', () => {
  State.proof = null;
  $('#proofInput').value = '';
  $('#proofPreview').hidden = true;
  $('#dropZone').hidden = false;
  updateConfirm();
});

function paintProof(){
  if (!State.proof){ return; }
  $('#proofImg').src = State.proof;
  $('#proofMeta').textContent = 'صورة تجريبية';
  $('#proofPreview').hidden = false;
  $('#dropZone').hidden = true;
}

function updateConfirm(){
  const ok = State.cart.length > 0 && !!State.proof;
  $('#confirmBtn').disabled = !ok;
  $('#confirmHint').hidden = ok;
}

$('#confirmBtn').addEventListener('click', async () => {
  if (!State.user){
    toast('سجّل اسمك ورقمك الأول عشان الطلب يتسجل باسمك.');
    return go('welcome');
  }
  $('#confirmBtn').disabled = true;
  const items = State.cart.map(findItem).filter(Boolean);
  const order = await Backend.createOrder({
    name: State.user.name,
    phone: State.user.phone,
    items,
    total: cartTotal(),
    proofDataUrl: State.proof,
  });
  State.cart = []; State.proof = null;
  write(LS.cart, State.cart);
  $('#proofPreview').hidden = true;
  $('#dropZone').hidden = false;
  $('#proofInput').value = '';
  toast(`تم تسجيل طلبك ${order.code} ✅ في انتظار تأكيد الدفع.`);
  go('orders');
});

/* نسخ رقم الدفع */
$$('.copy-btn').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); toast('اتنسخ الرقم ✓'); }
  catch { toast('انسخ الرقم من فوق: ' + b.dataset.copy); }
}));

/* ---------------- طلباتي ---------------- */

const STATUS = {
  pending:   { label:'في انتظار تأكيد الدفع', cls:'pending' },
  confirmed: { label:'تم التأكيد',            cls:'confirmed' },
  delivered: { label:'تم التسليم',            cls:'delivered' },
};

async function renderOrders(){
  const phone = State.phone || State.user?.phone;
  if (!phone){
    $('#ordersWho').textContent = 'اكتب رقم موبايلك عشان نشوف طلباتك.';
    $('#ordersList').innerHTML = '';
    $('#ordersEmpty').hidden = false;
    $('#buyMore').hidden = true;
    return;
  }
  $('#ordersWho').textContent = State.user?.name
    ? `${State.user.name} · ${phone}`
    : `الرقم: ${phone}`;

  const orders = await Backend.listOrders(phone);
  $('#ordersEmpty').hidden = orders.length > 0;
  $('#buyMore').hidden = orders.length === 0;

  $('#ordersList').innerHTML = orders.map(o => {
    const st = STATUS[o.status] || STATUS.pending;
    const date = new Date(o.createdAt).toLocaleDateString('ar-EG-u-nu-latn', { day:'numeric', month:'long', year:'numeric' });
    const note = o.status === 'pending'
      ? 'مستنيين مراجعة صورة التحويل. بنأكد الطلبات عادةً في نفس اليوم.'
      : o.status === 'confirmed'
        ? 'الدفع اتأكد ✅ بنجهّز نسخة القاموس باسمك، وملف اللينكات هيظهر هنا.'
        : '';
    return `
      <div class="order">
        <div class="order-top">
          <div>
            <div class="order-id">${o.code}</div>
            <div class="order-date">${date}</div>
          </div>
          <span class="status ${st.cls}">${st.label}</span>
        </div>
        <ul class="order-items">
          ${o.items.map(i => `<li><span>${i.name}</span><b>${money(i.price)}</b></li>`).join('')}
        </ul>
        <div class="order-foot">
          <span class="order-total">الإجمالي <b>${money(o.total)}</b></span>
          ${o.delivery ? `
            <button class="deliver-btn" data-deliver="${o.id}" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
              نزّل ملف اللينكات
            </button>` : ''}
        </div>
        ${note ? `<p class="order-note">${note}</p>` : ''}
      </div>`;
  }).join('');

  $$('[data-deliver]').forEach(b => b.addEventListener('click', () => downloadDelivery(b.dataset.deliver)));
}

async function downloadDelivery(orderId){
  const d = await Backend.getDelivery(orderId);
  if (!d) return toast('الملف لسه مش جاهز.');
  if (d.url){ window.open(d.url, '_blank'); return; }   // في السيرفر: لينك تحميل مباشر
  const blob = new Blob([d.content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = d.filename;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('نزّلنا ملف اللينكات ✓');
}

$('#navOrders').addEventListener('click', e => {
  const phone = State.phone || State.user?.phone;
  if (phone) return;
  e.preventDefault();
  e.stopPropagation();
  go('welcome');
  toast('اكتب رقم موبايلك في خانة «متابع طلبك؟»');
  setTimeout(() => $('#look-phone').focus(), 250);
});

$('#switchPhone').addEventListener('click', () => {
  State.phone = null;
  State.user = null;
  localStorage.removeItem(LS.phone);
  localStorage.removeItem(LS.user);
  go('welcome');
});

/* ---------------- توست ---------------- */

let toastTimer;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.hidden = true, 2600);
}

/* ============================================================
   وضع العرض التجريبي (?demo=1) — للصور والمراجعة بس
   بيحط مشتري و٣ طلبات بثلاث حالات مختلفة عشان تشوف الشكل كامل.
   مش بيأثر على أي حد بيدخل الموقع عادي.
   ============================================================ */
function seedDemo(){
  State.user  = { name:'منى إبراهيم', phone:'01012345678' };
  State.phone = '01012345678';
  State.cart  = ['prim2', 'prep3'];

  const mk = (code, items, status, daysAgo, delivery) => ({
    id: 'demo_' + code,
    code, name: State.user.name, phone: State.user.phone,
    items: items.map(id => { const i = findItem(id); return { id, name:i.name, price:i.price }; }),
    total: items.reduce((s, id) => s + findItem(id).price, 0),
    status,
    createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
    proof: null,
    delivery,
  });

  State.orders = [
    mk('QM-1044', ['prep1'], 'pending', 0, null),
    mk('QM-1043', ['stage-prim'], 'confirmed', 2, null),
    mk('QM-1042', ['prim1', 'prim2'], 'delivered', 4, {
      filename: 'القاموس-الناطق-تانية-ابتدائي.txt',
      /* نسخة تجريبية: اللينكات الحقيقية بتيجي من السيرفر بعد التجهيز */
      content: [
        'القاموس الناطق — تانية ابتدائي',
        '================================',
        '',
        'الوحدة الأولى',
        '  الدرس الأول:   https://example.com/qamoos/prim2/u1-l1.html',
        '  الدرس الثاني:  https://example.com/qamoos/prim2/u1-l2.html',
        '',
        'الوحدة الثانية',
        '  الدرس الأول:   https://example.com/qamoos/prim2/u2-l1.html',
        '',
        'أي مشكلة في اللينك، كلمنا على 01279217092',
      ].join('\n'),
    }),
  ];
  write(LS.user, State.user);
  write(LS.phone, State.phone);
  write(LS.cart, State.cart);
  write(LS.orders, State.orders);
}

/* ---------------- التشغيل ---------------- */

(function init(){
  const params = new URLSearchParams(location.search);
  if (params.get('demo') === '1') seedDemo();

  if (params.get('flat') === '1') document.body.classList.add('flat');   // لقطات الشاشة: بدون عناصر ثابتة

  const cartParam = params.get('cart');   // لقطات شاشة: ?cart=stage-prim
  if (cartParam){
    State.cart = cartParam.split(',').map(id => findItem(id)).filter(Boolean).map(i => i.id);
    write(LS.cart, State.cart);
  }

  const stageParam = params.get('stage');
  if (stageParam && STAGES[stageParam]){
    State.stage = stageParam;
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.stage === stageParam));
  }

  const bundleParam = params.get('bundle');   // لقطات شاشة: ?bundle=prim1,prim2,prim3
  if (bundleParam){
    const ids = bundleParam.split(',').map(s => s.trim()).filter(Boolean);
    const b = Object.values(BUNDLES).find(x => ids.length === x.pick && ids.every(i => GRADES[x.stage].some(g => g.id === i)));
    if (b){
      State.bundle[b.id] = ids;
      if (!State.cart.includes(b.id)) State.cart.push(b.id);
      write(LS.bundle, State.bundle);
      write(LS.cart, State.cart);
    }
  }

  const viewParam = params.get('view');
  const start = ['welcome','products','pay','orders'].includes(viewParam)
    ? viewParam
    : (State.phone ? 'welcome' : 'welcome');

  go(start, { instant:true });
  renderCartBar();

  /* رقم الدفع في مكان واحد */
  $$('[data-copy]').forEach(b => b.dataset.copy = PAY_NUMBER);
  $$('.pay-num, [data-paynum]').forEach(e => e.textContent = PAY_NUMBER);

  /* لقطة شاشة لحالة «الصورة اترفعت» — صورة تجريبية بحتة */
  if (params.get('proof') === '1'){
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760">
      <rect width="600" height="760" fill="#eef1f7"/>
      <rect x="40" y="40" width="520" height="680" rx="24" fill="#fff" stroke="#dfe3ee"/>
      <text x="300" y="150" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#7a6f96">صورة التحويل</text>
      <text x="300" y="210" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#b3aac9">(تجريبية للعرض)</text>
      <rect x="110" y="290" width="380" height="18" rx="9" fill="#eceafb"/>
      <rect x="110" y="340" width="300" height="18" rx="9" fill="#eceafb"/>
      <rect x="110" y="390" width="340" height="18" rx="9" fill="#eceafb"/>
      <rect x="110" y="480" width="380" height="90" rx="16" fill="#f4f1ff"/>
    </svg>`;
    State.proof = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    paintProof();
    updateConfirm();
  }
})();

