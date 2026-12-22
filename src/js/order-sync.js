// ===== 訂單同步：Google Sheet 登記 + LINE 通知 =====
// 訂單送出後，前端會把訂單資料 POST 到 Google Apps Script Web App，
// 由 Apps Script 寫入 Google Sheet，並（可選）透過 LINE Messaging API 通知店主。
// 完整設定步驟請見 docs/訂單串接設定說明.md，後端程式碼在 docs/google-apps-script.gs。
//
// 送不出去的訂單會留在「待補送清單」（localStorage 的 grt_outbox）：
// 當下先重試，仍失敗就等網路恢復或下次開啟網站時自動補送，24 小時內有效。

const ORDER_SYNC = {
  // Google Apps Script 網頁應用程式網址（訂單自動登記到 Google Sheet）
  webhookUrl: 'https://script.google.com/macros/s/AKfycbxG_MJd-hgjWj2k1pWEzKCWguvMc8t2gJa-s-E_latOwDp2aYRa_JFcdTUN7DMODP1o/exec',

  // LINE 官方帳號加好友連結（全站共用）
  lineUrl: 'https://lin.ee/5bs67zb',

  OUTBOX_KEY: 'grt_outbox',
  RETRY_DELAYS: [1200, 2500],          // 失敗後隔多久再試（毫秒）
  TIMEOUT: 12000,                      // 等多久沒回應就先告訴客人
  RESEND_WITHIN: 24 * 60 * 60 * 1000,  // 超過這個時間不再自動補送（客人多半已改用 LINE 訂）
  IN_FLIGHT: 20000,                    // 這段時間內視為還在送，別的分頁不要重複送

  isEnabled() {
    return /^https:\/\/script\.google\.com\/macros\//.test(this.webhookUrl);
  },

  // type: 'order'（新訂單）或 'payment'（匯款回報）
  // 用 no-cors 送出，讀不到 Apps Script 的回應內容：
  // 回傳 true 代表 Google 有收到這次請求，false 代表根本沒送到（斷線、被擋）
  send(type, payload) {
    if (!this.isEnabled()) {
      console.warn('[order-sync] 尚未設定 Google Apps Script 網址，訂單僅存在瀏覽器本機');
      return Promise.resolve(false);
    }
    return fetch(this.webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true, // 客人送出後馬上切到 LINE 或關頁，也讓瀏覽器把資料送完
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ type: type, data: payload })
    }).then(() => true).catch((err) => {
      console.error('[order-sync] 傳送失敗', err);
      return false;
    });
  },

  // ----- 待補送清單 -----
  _memory: [], // 瀏覽器不給存資料時的備援
  outbox() {
    return Store.get(this.OUTBOX_KEY, this._memory);
  },
  _updateOutbox(change) {
    this._memory = change(this.outbox());
    Store.set(this.OUTBOX_KEY, this._memory);
  },
  // 還沒送到店家的項目（正在送的不算）
  undelivered() {
    return this.outbox().filter(e => e.failed);
  },

  // 送出並等結果：true = 已送達，false = 還沒送達（已留在待補送清單）
  async deliver(type, payload) {
    const entry = { id: `${type}-${payload.orderNo}-${Date.now()}`, type: type, payload: payload, createdAt: Date.now(), at: Date.now(), tries: 0, failed: false };
    this._updateOutbox(list => list.concat(entry));
    return this._attempt(entry, this.RETRY_DELAYS);
  },

  async _attempt(entry, delays) {
    for (let i = 0; ; i++) {
      entry.tries++;
      entry.at = Date.now();
      entry.failed = false;
      this._updateOutbox(list => list.map(e => e.id === entry.id ? entry : e));

      const request = this.send(entry.type, entry.tries > 1 ? this._markResend(entry) : entry.payload);
      const result = await Promise.race([request, new Promise(r => setTimeout(r, this.TIMEOUT, 'timeout'))]);
      if (result === true) {
        this._settle(entry);
        return true;
      }
      if (result === 'timeout') {
        // 還卡在路上，不急著重送以免重複；晚一點送達的話再更新畫面
        request.then(late => { if (late) this._settle(entry); });
        break;
      }
      if (i >= delays.length) break;
      await new Promise(r => setTimeout(r, delays[i]));
    }
    entry.failed = true;
    this._updateOutbox(list => list.map(e => e.id === entry.id ? entry : e));
    return false;
  },

  _settle(entry) {
    this._updateOutbox(list => list.filter(e => e.id !== entry.id));
    document.dispatchEvent(new CustomEvent('order-delivered', { detail: entry }));
  },

  // 補送的資料在備註寫清楚，店家在試算表看到同編號時不會重複出貨
  _markResend(entry) {
    const t = new Date(entry.createdAt);
    const time = `${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    const mark = `【系統補送，原送出時間 ${time}；若已有相同訂單編號，請以一筆為準】`;
    const p = entry.payload;
    return entry.type === 'order'
      ? { ...p, customer: { ...p.customer, note: [p.customer.note, mark].filter(Boolean).join(' ') } }
      : { ...p, note: [p.note, mark].filter(Boolean).join(' ') };
  },

  // 補送清單裡的項目（開啟網站、網路恢復、客人按「重新送出」時呼叫）
  async flush() {
    const now = Date.now();
    this._updateOutbox(list => list.filter(e => now - e.createdAt < this.RESEND_WITHIN));
    const due = this.outbox().filter(e => e.failed || now - e.at > this.IN_FLIGHT);
    const results = await Promise.all(due.map(e => this._attempt(e, [])));
    return results.every(Boolean);
  },

  // 產生給顧客貼到 LINE 的訂單文字
  buildLineMessage(order) {
    const items = order.items
      .map(i => `${i.name} x${i.quantity}盒`)
      .join('\n');
    return [
      `${typeof SEASON !== 'undefined' ? SEASON.emoji : '🍑'} 果然甜訂單通知`,
      `訂單編號：${order.orderNo}`,
      `訂購人：${order.customer.name}`,
      `電話：${order.customer.phone}`,
      order.customer.lineId ? `LINE ID：${order.customer.lineId}` : '',
      `地址：${order.customer.address}`,
      `警衛室代收：${order.customer.guard || '未填寫'}`,
      '----------------',
      items,
      '----------------',
      `商品小計：NT$ ${order.subtotal.toLocaleString()}`,
      `運費：${order.shipping === 0 ? '免運費' : 'NT$ ' + order.shipping.toLocaleString()}`,
      `訂單總計：NT$ ${order.total.toLocaleString()}`,
      order.customer.note ? `備註：${order.customer.note}` : ''
    ].filter(Boolean).join('\n');
  },

  // 產生給顧客貼到 LINE 的匯款回報文字
  buildPaymentMessage(p) {
    return [
      '💰 果然甜匯款回報',
      `訂單編號：${p.orderNo}`,
      `匯款人：${p.name}`,
      `帳號末五碼：${p.last5}`,
      `匯款金額：NT$ ${p.amount.toLocaleString()}`,
      `匯款日期：${p.date}`,
      p.bank ? `匯款銀行：${p.bank}` : '',
      p.note ? `備註：${p.note}` : ''
    ].filter(Boolean).join('\n');
  }
};

// 開頁時、網路恢復時補送；補送狀態有變就更新底部提示列
window.addEventListener('online', () => ORDER_SYNC.flush().then(renderCartBar));
document.addEventListener('order-delivered', () => renderCartBar());
document.addEventListener('DOMContentLoaded', () => {
  if (ORDER_SYNC.outbox().length) ORDER_SYNC.flush().then(renderCartBar);
});
