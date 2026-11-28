import { api } from '../api.js';
import { esc, icon } from '../utils.js';
import { empty, loading, pageHead, txRow } from './shared.js';

export async function renderHistory(container) {
  container.innerHTML = loading();
  try {
    const { tx } = await api.walletTx();
    let period = 'all';
    let query = '';

    container.innerHTML = `
      ${pageHead('Выписка', '', `
        <div class="tabs" id="period-tabs">
          <button class="tab active" data-period="all">Всё</button>
          <button class="tab" data-period="7">7 дней</button>
          <button class="tab" data-period="30">30 дней</button>
        </div>`)}
      <div class="summary-strip" id="statement-summary"></div>
      <div class="card card-pad">
        <div class="row wrap" style="margin-bottom:24px;gap:14px">
          <div class="field" style="margin:0;flex:1;min-width:220px">
            <label class="input" style="display:flex;align-items:center;gap:10px">
              ${icon('search')}<input id="tx-search" class="input" style="border:0;background:transparent;padding:0"
                placeholder="Поиск по выписке" autocomplete="off">
            </label>
          </div>
        </div>
        <div id="tx-list"></div>
      </div>`;

    const summary = container.querySelector('#statement-summary');
    const list = container.querySelector('#tx-list');

    const filtered = () => (tx || []).filter((t) => {
      const age = Date.now() - new Date(t.created_at).getTime();
      if (period !== 'all' && age > Number(period) * 86400000) return false;
      if (!query) return true;
      return `${t.source} ${t.note || ''} ${t.counter || ''} ${t.currency}`.toLowerCase().includes(query.toLowerCase());
    });

    const dayLabel = (value) => {
      const d = new Date(value);
      const today = new Date();
      const yesterday = new Date(Date.now() - 86400000);
      if (d.toDateString() === today.toDateString()) return 'Сегодня';
      if (d.toDateString() === yesterday.toDateString()) return 'Вчера';
      return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const draw = () => {
      const rows = filtered();
      const income = rows.filter((t) => t.delta > 0).reduce((a, t) => a + t.delta, 0);
      const expense = rows.filter((t) => t.delta < 0).reduce((a, t) => a - t.delta, 0);
      summary.innerHTML = `
        <div class="summary-card"><span class="account-label">Поступления</span><b class="pos">+${new Intl.NumberFormat('ru-RU').format(income)}</b></div>
        <div class="summary-card"><span class="account-label">Списания</span><b class="neg">−${new Intl.NumberFormat('ru-RU').format(expense)}</b></div>
        <div class="summary-card"><span class="account-label">Операций</span><b>${rows.length}</b></div>`;

      if (!rows.length) { list.innerHTML = empty('Операций не найдено', 'Измените период или запрос.', 'history'); return; }
      const groups = new Map();
      rows.forEach((t) => {
        const key = new Date(t.created_at).toDateString();
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(t);
      });
      list.innerHTML = [...groups.entries()].map(([key, items]) => `
        <div class="day-group">
          <div class="day-label">${esc(dayLabel(items[0].created_at))}</div>
          <div class="list">${items.map(txRow).join('')}</div>
        </div>`).join('');
    };
    draw();

    container.querySelector('#period-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-period]');
      if (!btn) return;
      period = btn.dataset.period;
      container.querySelectorAll('#period-tabs .tab').forEach((b) => b.classList.toggle('active', b === btn));
      draw();
    });
    container.querySelector('#tx-search').addEventListener('input', (e) => { query = e.target.value; draw(); });
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить выписку: ${esc(e.message)}</div>`;
  }
}
