import { api } from '../api.js';
import { FEES } from '../constants.js';
import { esc, fmt, icon, openModal, toast, confirmDialog } from '../utils.js';
import { bind, empty, loading, pageHead } from './shared.js';

export async function renderUsernames(container, ctx) {
  container.innerHTML = loading();
  try {
    const [data, wallet] = await Promise.all([api.usernames(), api.wallet()]);
    let usernames = data.usernames || [];

    container.innerHTML = `
      ${pageHead('Идентификация', '',
        `<button class="btn btn-primary" data-action="create">${icon('plus')} Занять юзернейм</button>`)}
      <div class="grid grid-main">
        <div class="card card-pad">
          <div class="section-head"><h2>Мои юзернеймы</h2><span class="muted tiny">${usernames.length} / 3</span></div>
          <div class="list" id="uname-list"></div>
        </div>
        <div class="card card-pad">
          <div class="section-head"><h2>Условия</h2></div>
          <div class="stack" style="gap:10px;font-size:12px;color:var(--muted)">
            <div class="row-between"><span>Стоимость</span><b>${FEES.usernameCreateSoul} Soul</b></div>
            <div class="row-between"><span>Лимит на аккаунт</span><b>3 юзернейма</b></div>
            <div class="row-between"><span>Продажа</span><b>${FEES.usernameMarketFeeBps / 100}% комиссия</b></div>
            <div class="row-between"><span>Ваш баланс</span><b>${fmt(wallet.soul ?? 0)} Soul</b></div>
          </div>
        </div>
      </div>`;

    const list = container.querySelector('#uname-list');
    const draw = () => {
      list.innerHTML = usernames.length ? usernames.map((u) => `
        <div class="list-row">
          <div class="list-icon">${icon('at')}</div>
          <div class="list-main">
            <div class="list-title">@${esc(u.username)} ${u.is_primary ? '<span class="rarity rare" style="position:static;display:inline-block">основной</span>' : ''}</div>
            <div class="list-sub">${u.price_soul > 0 ? `выставлен за ${fmt(u.price_soul)} Soul` : 'не продаётся'}</div>
          </div>
          <div class="row" style="gap:6px;flex:none">
            ${!u.is_primary ? `<button class="btn btn-sm" data-action="primary" data-name="${esc(u.username)}">Основной</button>` : ''}
            <button class="btn btn-sm ${u.price_soul > 0 ? 'btn-danger' : ''}" data-action="sell" data-name="${esc(u.username)}" data-price="${u.price_soul || 0}">
              ${u.price_soul > 0 ? 'Снять' : 'Продать'}</button>
          </div>
        </div>`).join('') : empty('Юзернеймов нет', 'Заберите себе короткий адрес.', 'at');
    };
    draw();

    bind(container, async (action, el) => {
      if (action === 'create') {
        const answer = await openModal({
          title: 'Новый юзернейм',
          body: `<p class="muted" style="margin:4px 0 14px">Стоимость — ${FEES.usernameCreateSoul} Soul. Доступны латиница, цифры и подчёркивание, от 3 до 20 символов.</p>
            <div class="field"><label for="uname-new">Юзернейм</label><input class="input" id="uname-new" placeholder="my_name" autocomplete="off"></div>`,
          actions: [
            { label: 'Отмена', value: null, kind: 'btn-ghost' },
            { label: 'Занять', kind: 'btn-primary', value: (m) => m.querySelector('#uname-new')?.value?.trim() },
          ],
          onOpen: (m) => m.querySelector('#uname-new')?.focus(),
        });
        if (!answer) return;
        try {
          await api.createUsername(answer);
          usernames = (await api.usernames()).usernames || [];
          ctx.refreshHeader();
          toast(`@${answer.replace(/^@/, '')} закреплён за вами`, 'ok');
          draw();
        } catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'primary') {
        const ok = await confirmDialog({ title: 'Сменить основной', message: `Сделать @${esc(el.dataset.name)} основным юзернеймом?`, okLabel: 'Сменить' });
        if (!ok) return;
        try {
          await api.setPrimaryUsername(el.dataset.name);
          usernames = (await api.usernames()).usernames || [];
          ctx.refreshHeader();
          toast('Основной юзернейм обновлён', 'ok');
          draw();
        } catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'sell') {
        const price = Number(el.dataset.price) || 0;
        const answer = price > 0
          ? await confirmDialog({ title: 'Снять с продажи', message: `@${esc(el.dataset.name)} больше не будет выставлен.`, okLabel: 'Снять' })
          : await openModal({
              title: 'Выставить на продажу',
              body: `<p class="muted" style="margin:4px 0 14px">Комиссия ${FEES.usernameMarketFeeBps / 100}% с продажи.</p>
                <div class="field"><label for="uname-price">Цена, Soul</label><input class="input" id="uname-price" type="number" min="1" placeholder="200"></div>`,
              actions: [
                { label: 'Отмена', value: null, kind: 'btn-ghost' },
                { label: 'Выставить', kind: 'btn-primary', value: (m) => m.querySelector('#uname-price')?.value },
              ],
            });
        if (answer === null || answer === false) return;
        const newPrice = price > 0 ? 0 : Number(answer);
        if (!price && (!newPrice || newPrice <= 0)) return;
        try {
          await api.listUsername({ username: el.dataset.name, price_soul: newPrice });
          usernames = (await api.usernames()).usernames || [];
          toast(price > 0 ? 'Юзернейм снят с продажи' : `Выставлен за ${fmt(newPrice)} Soul`, 'ok');
          draw();
        } catch (e) { toast(e.message, 'err'); }
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить юзернеймы: ${esc(e.message)}</div>`;
  }
}
