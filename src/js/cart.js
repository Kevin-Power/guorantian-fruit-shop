// 讀寫瀏覽器儲存：無痕模式、空間滿了或資料壞掉時，不讓下單流程跟著中斷
const Store = {
  get(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
};

// 客人輸入的文字放進 HTML 前先轉義
function escapeHtml(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 購物車管理
const Cart = {
  // 只保留本季可購買的商品，並以最新資料更新名稱與價格
  //（避免顧客瀏覽器裡殘留上一季的購物車被拿去結帳）
  items: (() => {
    return Store.get('cartItems', []).map(i => {
      const f = fruitsData.find(x => x.id === i.id);
      return f && isBuyable(f)
        ? { id: f.id, name: f.name, emoji: f.emoji, price: f.price, unit: f.unit, quantity: i.quantity }
        : null;
    }).filter(Boolean);
  })(),

  save() {
    Store.set('cartItems', this.items);
    this.updateCount();
  },

  add(fruitId, quantity = 1) {
    const fruit = fruitsData.find(f => f.id === fruitId);
    if (!fruit || !isBuyable(fruit)) return false;

    const existing = this.items.find(i => i.id === fruitId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({
        id: fruit.id,
        name: fruit.name,
        emoji: fruit.emoji,
        price: fruit.price,
        unit: fruit.unit,
        quantity: quantity
      });
    }
    this.save();
    // 右上角購物車數字跳一下，提示已加入
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) {
      cartBtn.classList.remove('bump');
      void cartBtn.offsetWidth;
      cartBtn.classList.add('bump');
    }
    this.showToast(`${fruit.emoji} ${fruit.name} 已加入購物車！`);
    return true;
  },

  remove(fruitId) {
    this.items = this.items.filter(i => i.id !== fruitId);
    this.save();
  },

  updateQuantity(fruitId, quantity) {
    const item = this.items.find(i => i.id === fruitId);
    if (item) {
      if (quantity <= 0) {
        this.remove(fruitId);
      } else {
        item.quantity = quantity;
        this.save();
      }
    }
  },

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  },

  clear() {
    this.items = [];
    this.save();
  },

  updateCount() {
    const countEl = document.getElementById('cartCount');
    if (countEl) {
      const count = this.getCount();
      countEl.textContent = count;
      countEl.style.display = count > 0 ? 'flex' : 'none';
    }
    renderCartBar();
    if (typeof renderHomeCheckout === 'function') renderHomeCheckout();
  },

  showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
};

// ===== 運費（規則設定在 data.js 的 SHIPPING_RULES）=====
// freeFrom：同一地址滿 N 盒免運；freeEvery：N 的倍數免運，餘數盒數依 tiers 級距計費
function calcShipping(boxCount) {
  if (boxCount <= 0) return 0;
  if (SHIPPING.freeFrom && boxCount >= SHIPPING.freeFrom) return 0;
  let billable = boxCount;
  if (SHIPPING.freeEvery) {
    billable = boxCount % SHIPPING.freeEvery;
    if (billable === 0) return 0;
  }
  const tier = SHIPPING.tiers.find(t => billable <= t.upTo) || SHIPPING.tiers[SHIPPING.tiers.length - 1];
  return tier.fee;
}

// 距離免運還差幾盒（已免運回傳 0）
function boxesToFreeShipping(boxCount) {
  if (SHIPPING.freeFrom) return Math.max(0, SHIPPING.freeFrom - boxCount);
  const remainder = boxCount % SHIPPING.freeEvery;
  return remainder === 0 ? 0 : SHIPPING.freeEvery - remainder;
}

// 免運提示文字（購物車、結帳摘要共用）
function shippingHint(boxCount) {
  const need = boxesToFreeShipping(boxCount);
  if (need === 0) {
    return SHIPPING.freeFrom
      ? `🎉 ${boxCount} 盒，同一地址享免運`
      : `🎉 ${boxCount} 盒（${SHIPPING.freeEvery}的倍數）享免運優惠`;
  }
  return SHIPPING.freeFrom
    ? `目前 ${boxCount} 盒，再加 ${need} 盒（同一地址滿 ${SHIPPING.freeFrom} 盒）即享免運`
    : `目前 ${boxCount} 盒，再加 ${need} 盒湊滿 ${SHIPPING.freeEvery} 的倍數即享免運`;
}

// 這個商品現在能不能下單：有貨、已定價、本季未完售
function isBuyable(fruit) {
  return fruit.inStock && fruit.price != null && !(typeof SOLD_OUT !== 'undefined' && SOLD_OUT);
}

// 實拍照：瀏覽器依螢幕自動挑 480／900 寬、支援的話用 WebP
//（photo-xxx.jpg 旁邊要有 photo-xxx-480.jpg、photo-xxx.webp、photo-xxx-480.webp）
function photoPicture(src, alt, cls, sizes) {
  const base = src.replace(/\.jpg$/, '');
  return `<picture>
          <source type="image/webp" srcset="${base}-480.webp 480w, ${base}.webp 900w" sizes="${sizes}">
          <img class="${cls}" src="${src}" srcset="${base}-480.jpg 480w, ${src} 900w" sizes="${sizes}" alt="${alt}" loading="lazy" decoding="async">
        </picture>`;
}

// 行內水果小圖示（HTML 用）；當季沒有圖示時退回 emoji
function fruitIcon() {
  if (typeof SEASON === 'undefined') return '';
  return SEASON.icon
    ? `<img class="ico" src="${SEASON.icon}" alt="" width="20" height="20">`
    : SEASON.emoji + ' ';
}

// 購物車列用的商品縮圖：有實拍用實拍，否則用貼圖，再不然用 emoji
function cartThumb(itemId) {
  const f = fruitsData.find(x => x.id === itemId);
  if (f && f.photo) return photoPicture(f.photo, '', 'cart-item-thumb', '76px');
  if (f && f.img) return `<div class="cart-item-emoji"><img src="${f.img}" alt="" width="56" height="56"></div>`;
  return `<div class="cart-item-emoji">${f ? f.emoji : '🛒'}</div>`;
}

// 產品卡片生成器
function createProductCard(fruit, showAddToCart = true) {
  const tagHtml = fruit.tags.map(t => `<span class="tag">${t}</span>`).join('');
  const buyable = isBuyable(fruit);
  const soldOut = !fruit.inStock || (typeof SOLD_OUT !== 'undefined' && SOLD_OUT);

  return `
    <div class="product-card ${!fruit.inStock ? 'out-of-stock' : ''}" data-id="${fruit.id}">
      <div class="product-emoji-wrap ${fruit.photo ? 'has-photo' : ''}">
        ${fruit.photo
          ? `${photoPicture(fruit.photo, fruit.name + ' 實拍', 'product-photo', '(max-width: 600px) 92vw, 360px')}${fruit.img ? `<img class="product-photo-badge" src="${fruit.img}" alt="">` : ''}`
          : fruit.img ? `<img class="product-art" src="${fruit.img}" alt="${fruit.name}">` : `<div class="product-emoji">${fruit.emoji}</div>`}
        ${!fruit.inStock ? '<div class="sold-out-badge">已售完</div>' : ''}
      </div>
      <div class="product-info">
        <div class="product-tags">${tagHtml}</div>
        <h3 class="product-name">${fruit.name}</h3>
        <div class="product-meta">
          <span>📍 ${fruit.origin}</span>
          <span>🏔️ 高山產地</span>
        </div>
        <p class="product-desc">${fruit.description}</p>
        <div class="product-footer">
          <div class="product-price">
            ${fruit.price != null ? `
            <span class="price-label">NT$</span>
            <span class="price-amount">${fruit.price.toLocaleString()}</span>` : `
            <span class="price-tbd">價格確認中</span>`}
            <span class="price-unit">/${fruit.unit}</span>
          </div>
        </div>
        ${showAddToCart ? `
        <button class="btn-add-cart ${!buyable ? 'disabled' : ''}"
          onclick="handleAddToCart(${fruit.id})"
          ${!buyable ? 'disabled' : ''}>
          ${buyable ? '🛒 加入購物車' : soldOut ? '🙏 本季完售，感謝支持' : '⏳ 即將開賣'}
        </button>` : ''}
      </div>
    </div>
  `;
}

function handleAddToCart(fruitId) {
  if (!Cart.add(fruitId)) return;
  const btn = document.querySelector(`[data-id="${fruitId}"] .btn-add-cart`);
  if (btn) {
    btn.textContent = '✅ 已加入！';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = '🛒 加入購物車';
      btn.classList.remove('added');
    }, 1500);
  }
}

// 這支手機上最近一筆還沒匯款的訂單（下單 4 天內；逾期未匯款的訂單會取消，就不再提醒）
function latestPendingOrder() {
  const since = Date.now() - 4 * 24 * 60 * 60 * 1000;
  return Store.get('grt_orders', [])
    .filter(o => o && o.paymentStatus === 'pending' && new Date(o.date).getTime() > since)
    .pop() || null;
}

// 購物車空的時候，底部改提醒：訂單沒傳到店家，或有訂單等匯款
function orderNoticeHtml() {
  if (document.body.dataset.orderResult || document.getElementById('paymentForm')) return '';
  const stuck = typeof ORDER_SYNC !== 'undefined' ? ORDER_SYNC.undelivered().pop() : null;
  if (stuck) {
    return `
      <div class="cart-bar-info"><strong>訂單還沒傳到店家</strong><span class="cart-bar-note">${stuck.payload.orderNo}・網路恢復後會自動補送</span></div>
      <a href="${ORDER_SYNC.lineUrl}" target="_blank" rel="noopener" class="cart-bar-btn">LINE 告訴我們</a>`;
  }
  const order = latestPendingOrder();
  if (!order || Store.get('grt_notice_closed', '') === order.orderNo) return '';
  return `
      <div class="cart-bar-info"><strong>待匯款 NT$ ${order.total.toLocaleString()}</strong><span class="cart-bar-note">訂單 ${order.orderNo}</span></div>
      <a href="payment.html?order=${order.orderNo}" class="cart-bar-btn">匯款帳號・回報 →</a>
      <button type="button" class="cart-bar-close" onclick="closeOrderNotice('${order.orderNo}')" aria-label="不再提醒這筆訂單">✕</button>`;
}

function closeOrderNotice(orderNo) {
  Store.set('grt_notice_closed', orderNo);
  renderCartBar();
}

// 底部快速結帳列：購物車頁自帶摘要，用 body[data-no-cartbar] 關閉（仍會提醒待匯款）；
// 後台用 data-no-cartbar="all" 全部關閉
function renderCartBar() {
  if (!document.body || document.body.dataset.noCartbar === 'all') return;
  const boxes = Cart.getCount();
  const hideCart = document.body.hasAttribute('data-no-cartbar');
  const notice = boxes === 0 ? orderNoticeHtml() : '';
  let bar = document.getElementById('cartBar');
  if (boxes === 0 ? !notice : hideCart) {
    if (bar) bar.remove();
    document.body.classList.remove('has-cartbar');
    return;
  }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'cartBar';
    bar.className = 'cart-bar';
    document.body.appendChild(bar);
    document.body.classList.add('has-cartbar');
  }
  if (notice) {
    bar.innerHTML = `<div class="cart-bar-inner cart-bar-notice">${notice}</div>`;
    return;
  }
  const shipping = calcShipping(boxes);
  const total = Cart.getTotal() + shipping;
  const need = boxesToFreeShipping(boxes);
  const hint = need === 0 ? '🎉 已達免運' : `再 ${need} 盒免運`;
  bar.innerHTML = `
    <div class="cart-bar-inner">
      <div class="cart-bar-info">
        <strong>🛒 ${boxes} 盒</strong>
        <span>${shipping === 0 ? '免運費' : '運費 NT$ ' + shipping}</span>
        <span class="cart-bar-hint">${hint}</span>
      </div>
      <div class="cart-bar-total">NT$ ${total.toLocaleString()}</div>
      <a href="${document.getElementById('home-checkout') ? '#home-checkout' : 'cart.html'}" class="cart-bar-btn">去結帳 →</a>
    </div>`;
}

// 把清理過的購物車存回瀏覽器
Store.set('cartItems', Cart.items);

// 初始化購物車數量
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateCount();

  // 手機全螢幕選單：底部補上 LINE 與一句品牌標語（桌機不顯示）
  const menu = document.getElementById('navMenu');
  if (menu && !menu.querySelector('.nav-extra')) {
    const li = document.createElement('li');
    li.className = 'nav-extra';
    li.innerHTML = '<a class="nav-line" href="https://lin.ee/5bs67zb" target="_blank" rel="noopener">💬 LINE 詢問・訂購</a>'
      + '<span class="nav-tagline">因為用心，所以果然甜</span>';
    menu.appendChild(li);
  }

  // 選單開啟時鎖住背景捲動；點選單內連結或按 Esc 會關閉選單
  // （同頁錨點連結不會重新載入頁面，不關的話選單會一直蓋著）
  const hamburger = document.getElementById('hamburger');
  if (menu && hamburger) {
    const sync = () => document.body.classList.toggle('menu-open', menu.classList.contains('open'));
    const closeMenu = () => {
      menu.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      sync();
    };
    hamburger.addEventListener('click', () => setTimeout(sync, 0));
    menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
    });
  }
});
