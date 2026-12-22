// 主要 JS - 首頁
// 標記本頁有進場動畫（CSS 以 html.anim 判斷是否先隱藏 section-header）
document.documentElement.classList.add('anim');

document.addEventListener('DOMContentLoaded', () => {
  // 漢堡選單
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      hamburger.setAttribute('aria-expanded', hamburger.classList.contains('active'));
      navMenu.classList.toggle('open');
    });
  }

  // 滾動時導覽列效果
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 渲染首頁快速訂購（當季各規格，資料來自 data.js）
  const qoGrid = document.getElementById('quickOrderGrid');
  if (qoGrid) {
    qoGrid.classList.add('qo-count-' + fruitsData.length);
    const soldOut = typeof SOLD_OUT !== 'undefined' && SOLD_OUT;
    qoGrid.innerHTML = fruitsData.map(f => {
      // 卡片標題已有粒數，這行只放等級與單顆重量
      const weight = f.size || f.unit.replace(/^盒（/, '').replace(/）$/, '');
      let action;
      if (soldOut || !f.inStock) {
        action = '<div class="qo-sold">🙏 本季完售</div>';
      } else if (f.price == null) {
        action = '<div class="qo-sold qo-soon">⏳ 即將開賣</div>';
      } else {
        action = `${f.note ? `<div class="qo-preorder-note">${f.note}</div>` : ''}
          <div class="qo-qty">
            <button class="qo-qty-btn" onclick="qoChangeQty(${f.id}, -1)">−</button>
            <span class="qo-qty-num" id="qoQty-${f.id}">1</span>
            <button class="qo-qty-btn" onclick="qoChangeQty(${f.id}, 1)">+</button>
          </div>
          <button class="qo-add" onclick="qoAdd(${f.id})">加入購物車</button>`;
      }
      return `
        <div class="qo-card ${f.limited ? 'qo-limited' : ''}">
          ${f.flag ? `<div class="qo-flag">${f.flag}</div>` : ''}
          ${f.badge ? `<div class="qo-badge">${f.badge}</div>` : ''}
          ${f.img ? `<img class="qo-art" src="${f.img}" alt="">` : `<div class="qo-emoji">${f.emoji}</div>`}
          <h3 class="qo-title">${f.spec || f.name}</h3>
          <div class="qo-weight">${weight}</div>
          <div class="qo-price">${f.price != null
            ? `<span class="qo-cur">NT$</span>${f.price.toLocaleString()}<span class="qo-unit">／盒</span>`
            : '<span class="qo-tbd">價格確認中</span>'}</div>
          ${action}
        </div>`;
    }).join('');
  }

  // 首頁主視覺價目卡、公告價目表（同一份商品資料）
  const priceText = f => f.price != null ? `NT$ ${f.price.toLocaleString()}` : '確認中';
  const heroRows = document.getElementById('heroPriceRows');
  if (heroRows) {
    heroRows.classList.toggle('hpc-compact', fruitsData.length > 5);
    heroRows.innerHTML = fruitsData.map(f => `
      <div class="hpc-row"><span class="hpc-spec">${f.spec || f.name}${f.size ? ` <small>${f.size}</small>` : ''}</span><span class="hpc-price">${priceText(f)}</span></div>`).join('');
  }
  const announceRows = document.getElementById('announceSpecRows');
  if (announceRows) {
    announceRows.innerHTML = fruitsData.map(f => `
      <tr${f.limited ? ' style="background: #FFF3E8;"' : ''}>
        <td style="padding: 10px 14px; border-bottom: 1px solid #F5DDD0;">⭐️ ${f.spec || f.name}${f.limited ? ' <span style="font-size: 0.78rem; background: #E8845A; color: white; border-radius: 50px; padding: 2px 8px; margin-left: 4px;">限量</span>' : ''}</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #F5DDD0;">${f.size || f.unit}</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #F5DDD0; text-align: right; font-weight: 800; color:#B4532A;">${f.price != null ? f.price.toLocaleString() + ' 元／盒' : '確認中'}</td>
      </tr>`).join('');
  }

  // 滾動動畫 - animate-in for cards
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.feature-card, .product-card, .testimonial-card').forEach(el => {
    observer.observe(el);
  });

  // 滾動動畫 - fade-up for generic elements
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.section-header, .fade-up').forEach(el => {
    fadeObserver.observe(el);
  });
});

// 快速訂購：數量加減與加入購物車（onclick 需為全域函式）
function qoChangeQty(id, delta) {
  const el = document.getElementById('qoQty-' + id);
  el.textContent = Math.max(1, Math.min(30, parseInt(el.textContent, 10) + delta));
}

function qoAdd(id) {
  const el = document.getElementById('qoQty-' + id);
  Cart.add(id, parseInt(el.textContent, 10));
  el.textContent = 1;
}

// ===== 首頁一頁式結帳 =====
let hcOrderDone = false;

function renderHomeCheckout() {
  const section = document.getElementById('home-checkout');
  if (!section || hcOrderDone) return;
  const boxes = Cart.getCount();
  if (boxes === 0) {
    section.style.display = 'none';
    return;
  }
  section.style.display = 'block';
  const subtotal = Cart.getTotal();
  const shipping = calcShipping(boxes);
  const total = subtotal + shipping;
  const hint = shippingHint(boxes);
  document.getElementById('hcSummary').innerHTML = `
    <h3 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;padding-bottom:12px;border-bottom:2px solid #F5DDD0;">🧾 訂單摘要</h3>
    ${Cart.items.map(i => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;font-size:0.9rem;">
        <span>${fruitIcon()}${i.name} × ${i.quantity}盒</span>
        <span style="font-weight:700;">NT$ ${(i.price * i.quantity).toLocaleString()}</span>
      </div>`).join('')}
    <div style="border-top:1px dashed #F5DDD0;margin-top:10px;padding-top:10px;font-size:0.9rem;">
      <div style="display:flex;justify-content:space-between;padding:3px 0;"><span>商品小計</span><span>NT$ ${subtotal.toLocaleString()}</span></div>
      <div style="display:flex;justify-content:space-between;padding:3px 0;"><span>${SHIPPING.label}</span><span>${shipping === 0 ? '<strong style="color:#47774F;">免運費</strong>' : 'NT$ ' + shipping}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;font-size:1.2rem;font-weight:900;color:#B4532A;border-top:2px solid #F5DDD0;margin-top:8px;"><span>應付總額</span><span>NT$ ${total.toLocaleString()}</span></div>
    </div>
    <div style="margin-top:10px;padding:9px 12px;background:#FFF8F4;border-radius:8px;font-size:0.8rem;color:#B4532A;font-weight:700;text-align:center;">${hint}</div>
    <div style="margin-top:10px;font-size:0.78rem;color:#7E6252;line-height:1.7;">💡 想調整數量？回到上方「選好規格」區用 −/＋ 調整，或到 <a href="cart.html" style="color:#B4532A;font-weight:700;">購物車</a> 修改。</div>`;
}

function showHomeOrderResult(order, delivered) {
  hcOrderDone = true;
  const section = document.getElementById('home-checkout');
  section.style.display = 'block';
  section.querySelector('.container').innerHTML = orderResultHtml(order, delivered);
  section.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
  const homeForm = document.getElementById('homeOrderForm');
  if (homeForm) {
    setupOrderForm(homeForm, {
      name: 'hcName', phone: 'hcPhone', email: 'hcEmail', lineId: 'hcLine',
      address: 'hcAddress', guard: 'hcGuard', note: 'hcNote'
    }, showHomeOrderResult);
    renderHomeCheckout();
  }
});
