import { api } from '../api.js';
import { CURRENCIES } from '../constants.js';
import { esc, fmt, icon, toast } from '../utils.js';
import { bind, loading, pageHead, sectionHead, txRow } from './shared.js';

export async function renderWallet(container, ctx) {
  container.innerHTML = loading();
  try {
    const [wallet, txData, economy, me] = await Promise.all([
      api.wallet(), api.walletTx(), api.economy(), api.me(),
    ]);
    const tx = txData.tx || [];
    const claimed = tx.some((t) => t.source === 'daily' && Date.now() - new Date(t.created_at).getTime() < 86400000);
    const month = tx.filter((t) => Date.now() - new Date(t.created_at).getTime() < 30 * 86400000);
    const income = month.filter((t) => t.delta > 0).reduce((a, t) => a + t.delta, 0);
    const expense = month.filter((t) => t.delta < 0).reduce((a, t) => a - t.delta, 0);

    const tiles = [
      { action: 'transfer', iconName: 'send', label: 'Перевести' },
      { action: 'invoices', iconName: 'receipt', label: 'Платежи' },
      { action: 'nft', iconName: 'sparkles', label: 'Активы' },
      { action: 'usernames', iconName: 'at', label: 'Идентификация' },
      { action: 'claim', iconName: 'gift', label: claimed ? 'Бонус получен' : 'Бонус +10', disabled: claimed },
    ];

    container.innerHTML = `
      ${pageHead('Главная', '', `<button class="btn btn-primary" data-action="transfer">${icon('send')} Новый перевод</button>`)}

      <div class="account-hero">
        <div>
          <div class="account-label">Основной счёт · @${esc(me.username || 'ghost')}</div>
          <div class="balance-lg">${fmt(wallet.soul ?? 0)} <span>Soul</span></div>
        </div>
        <div class="account-meta">
          <div class="stat"><b>${fmt(economy.soul_rate_gost)} Gost</b><small>курс Soul</small></div>
          <div class="stat"><b>${fmt(economy.system_balance)}</b><small>в системе</small></div>
          <div class="stat"><b>${fmt(economy.burned_total)}</b><small>сожжено</small></div>
        </div>
      </div>

      <div class="actions-grid">
        ${tiles.map((t) => `<button class="action-tile" data-action="${t.action}" ${t.disabled ? 'disabled' : ''}>
          ${icon(t.iconName)}<span>${esc(t.label)}</span></button>`).join('')}
      </div>

      <div class="section">
        ${sectionHead('Счета')}
        <div class="grid grid-3">
          ${Object.entries(CURRENCIES).map(([key, c]) => `
            <div class="cur-card" data-currency="${key}">
              <div class="cur-top"><span class="coin coin-${key}">${c.symbol}</span><span class="cur-name">${esc(c.name)}</span></div>
              <div class="cur-value">${fmt(wallet[key] ?? 0)}</div>
            </div>`).join('')}
        </div>
      </div>

      <div class="section grid grid-main">
        <div class="card card-pad">
          ${sectionHead('Операции', `<button class="link-btn" data-action="history">Вся выписка →</button>`)}
          <div class="list">${tx.length ? tx.slice(0, 6).map(txRow).join('') : 'Операций пока нет'}</div>
        </div>
        <div class="stack">
          <div class="card card-pad">
            ${sectionHead('За 30 дней')}
            <div class="summary-rows">
              <div class="row-between"><span class="muted">Поступления</span><b class="pos">+${fmt(income)}</b></div>
              <div class="row-between"><span class="muted">Расходы</span><b class="neg">−${fmt(expense)}</b></div>
              <div class="row-between"><span class="muted">Оборот</span><b>${fmt(income + expense)}</b></div>
            </div>
          </div>
          <div class="card card-pad">
            ${sectionHead('Состояние счёта')}
            <div class="summary-rows">
              <div class="row-between"><span class="muted">Сезон</span><b>${esc(economy.season_id)}</b></div>
              <div class="row-between"><span class="muted">Лимит</span><b>${fmt(economy.cap)} Soul</b></div>
              <div class="row-between"><span class="muted">Статус</span><b class="pos">Активен</b></div>
            </div>
          </div>
        </div>
      </div>`;

    bind(container, async (action) => {
      if (['transfer', 'history', 'nft', 'invoices', 'usernames'].includes(action)) {
        ctx.navigate(action);
        return;
      }
      if (action === 'claim') {
        try {
          const result = await api.claimDaily();
          if (result.credited > 0) {
            toast(`+${result.credited} Gost зачислены`, 'ok');
            ctx.refreshHeader();
            await renderWallet(container, ctx);
          } else toast('Бонус уже получен сегодня');
        } catch (e) { toast(e.message, 'err'); }
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить счёт: ${esc(e.message)}</div>`;
  }
}
