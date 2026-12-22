// ===== 結帳共用：首頁一頁式結帳、購物車結帳、匯款回報 =====
// 需先載入 data.js、cart.js、order-sync.js

const BANK_ACCOUNT = '50679502654300';

// ----- 複製文字 -----
// LINE 內建瀏覽器常擋剪貼簿 API，失敗時改用舊方法；兩種都不行就把文字秀出來讓客人長按複製
function copyText(btn, text, doneLabel) {
  const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
  const done = () => {
    btn.textContent = doneLabel;
    setTimeout(() => { btn.textContent = label; }, 2000);
  };
  const legacy = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
    ta.remove();
    if (copied) done();
    else window.prompt('請長按選取並複製：', text);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, legacy);
  } else {
    legacy();
  }
}
function copyAccount(btn) { copyText(btn, BANK_ACCOUNT, '✅ 帳號已複製！'); }

// ----- 收件資料檢查 -----
const toHalfWidth = s => s.replace(/[０-９＋－＃（）]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));

// 台灣電話：手機 10 碼、市話含區碼 9～10 碼；允許空白、橫線、+886 與分機
function isValidPhone(value) {
  const digits = toHalfWidth(value).split(/[#轉分]/)[0].replace(/^\s*\+?886/, '0').replace(/^00/, '0').replace(/[\s\-().]/g, '');
  return /^0\d{8,9}$/.test(digits);
}

// 地址要有縣市與門牌號碼，黑貓才送得到
const CITY = /[縣市]|台北|臺北|新北|桃園|台中|臺中|台南|臺南|高雄|基隆|新竹|嘉義|苗栗|彰化|南投|雲林|屏東|宜蘭|花蓮|台東|臺東|澎湖|金門|馬祖|連江/;
function isValidAddress(value) {
  return CITY.test(value) && /[0-9０-９號]/.test(value);
}

function setFieldError(input, message) {
  const id = input.id + 'Error';
  let el = document.getElementById(id);
  if (!message) {
    if (el) el.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    return;
  }
  if (!el) {
    el = document.createElement('p');
    el.id = id;
    el.className = 'field-error';
    input.insertAdjacentElement('afterend', el);
  }
  el.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', id);
}

// ----- 收件表單（fields：欄位名稱 → input id）-----
// 填到一半切去 LINE 或頁面被重新載入，回來時資料還在；只存在這個分頁，送出後清掉
const DRAFT_KEY = 'grt_draft';

function setupOrderForm(form, fields, showResult) {
  const el = name => document.getElementById(fields[name]);

  let draft = {};
  try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {}; } catch (e) { draft = {}; }
  Object.keys(fields).forEach(name => { if (draft[name] && !el(name).value) el(name).value = draft[name]; });

  const readForm = () => Object.fromEntries(Object.keys(fields).map(name => [name, el(name).value.trim()]));
  form.addEventListener('input', e => {
    if (e.target.hasAttribute('aria-invalid')) setFieldError(e.target, '');
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(readForm())); } catch (err) { /* 存不了就算了 */ }
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.dataset.sending || Cart.items.length === 0) return;
    if (typeof SOLD_OUT !== 'undefined' && SOLD_OUT) return;

    const customer = readForm();
    setFieldError(el('phone'), isValidPhone(customer.phone) ? '' : '電話好像少了幾碼，請填手機（09 開頭 10 碼）或含區碼的市話');
    setFieldError(el('address'), isValidAddress(customer.address) ? '' : '請填完整地址，包含縣市和門牌號碼');
    const firstError = form.querySelector('[aria-invalid]');
    if (firstError) { firstError.focus(); return; }

    form.dataset.sending = '1';
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = '訂單送出中，請稍候…';

    const subtotal = Cart.getTotal();
    const shipping = calcShipping(Cart.getCount());
    const order = {
      orderNo: 'GRT-' + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      customer: customer,
      items: Cart.items.map(i => ({ id: i.id, name: i.name, emoji: i.emoji, price: i.price, unit: i.unit, quantity: i.quantity })),
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      paymentStatus: 'pending', // pending, reported, confirmed
      paymentInfo: null
    };
    Store.set('grt_orders', Store.get('grt_orders', []).concat(order));

    const delivered = await ORDER_SYNC.deliver('order', order);

    document.body.dataset.orderResult = '1'; // 結果畫面已有完整資訊，底部提示列先收起來
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (err) { /* 同上 */ }
    Cart.clear();
    showResult(order, delivered);
    if (!delivered) {
      document.addEventListener('order-delivered', function onDelivered(ev) {
        if (ev.detail.payload.orderNo !== order.orderNo) return;
        document.removeEventListener('order-delivered', onDelivered);
        showResult(order, true);
      });
    }
  });
}

// ----- 還沒送達的提示（訂單、匯款回報共用）-----
let undeliveredText = '';

function undeliveredHtml(title, text, lineText) {
  undeliveredText = lineText;
  return `
    <div class="undelivered" role="alert">
      <h2>${title}</h2>
      <p>${text}</p>
      <button type="button" class="btn btn-primary" data-resend onclick="resendNow(this)">重新送出</button>
      <p class="undelivered-alt">還是不行的話，把內容貼到 LINE 給我們，一樣算數：</p>
      <div class="result-line-btns">
        <button type="button" class="btn-line-outline" onclick="copyText(this, undeliveredText, '✅ 已複製！')">📋 複製內容</button>
        <a class="btn-line" href="${ORDER_SYNC.lineUrl}" target="_blank" rel="noopener">💬 開啟 LINE 貼上</a>
      </div>
    </div>`;
}

async function resendNow(btn) {
  btn.disabled = true;
  btn.textContent = '重新送出中…';
  const ok = await ORDER_SYNC.flush();
  if (!ok && btn.isConnected) {
    btn.disabled = false;
    btn.textContent = '還是沒送出，再試一次';
  }
}

// ----- 訂單結果畫面 -----
let resultLineText = '';

function orderResultHtml(order, delivered) {
  const c = order.customer;
  const summary = `
      <div class="result-box">
        <div>訂單編號：<strong>${order.orderNo}</strong></div>
        ${order.items.map(i => `<div>${fruitIcon()}${i.name} × ${i.quantity}盒</div>`).join('')}
        <div class="result-row result-row-first"><span>運費</span><span>${order.shipping === 0 ? '<strong class="result-free">免運費</strong>' : 'NT$ ' + order.shipping}</span></div>
        <div class="result-row result-total"><span>應付總額</span><span>NT$ ${order.total.toLocaleString()}</span></div>
      </div>
      <div class="result-box result-ship">
        <div>收件人：${escapeHtml(c.name)} <span>（${escapeHtml(c.phone)}）</span></div>
        <div>地址：${escapeHtml(c.address)}</div>
      </div>`;

  if (!delivered) {
    return `<div class="order-result order-result-pending">
      ${undeliveredHtml('訂單還沒傳到店家', '可能是網路不穩。請先不要匯款、也先別關閉這個頁面，按「重新送出」再試一次；網路恢復後也會自動補送。', ORDER_SYNC.buildLineMessage(order))}
      ${summary}
    </div>`;
  }

  resultLineText = ORDER_SYNC.buildLineMessage(order);
  return `<div class="order-result">
      <div class="result-icon">🎉</div>
      <h2>訂單成立！</h2>
      <p class="result-lead">請於 <strong>3 天內</strong>完成匯款，${SEASON.shipNote}</p>
      ${summary}
      <div class="result-bank">
        <div class="result-bank-title">🏦 匯款資訊</div>
        <div>銀行：<strong>彰化銀行（代碼 009）</strong></div>
        <div>帳號：<strong class="result-account">${BANK_ACCOUNT}</strong></div>
        <button type="button" onclick="copyAccount(this)">📋 複製帳號</button>
      </div>
      <a href="payment.html?order=${order.orderNo}" class="btn btn-primary result-next">匯款完成後，回報末五碼 →</a>
      <div class="result-line">
        <div class="result-line-title">💬 加 LINE 傳訂單給我們，聯絡出貨更快</div>
        <div class="result-line-btns">
          <button type="button" class="btn-line-outline" onclick="copyText(this, resultLineText, '✅ 已複製！')">📋 複製訂單內容</button>
          <a class="btn-line" href="${ORDER_SYNC.lineUrl}" target="_blank" rel="noopener">💬 開啟 LINE 貼上</a>
        </div>
      </div>
      <p class="result-foot">出貨當天提供黑貓宅配單號；宅配旺季恕無法指定到貨日期。<br>收到商品請第一時間開箱檢查，品質問題請於 24 小時內拍照 LINE 我們處理。</p>
    </div>`;
}
