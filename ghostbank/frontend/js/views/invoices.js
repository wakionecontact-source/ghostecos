import { api } from '../api.js';
import { FEES } from '../constants.js';
import { ceilFee, esc, fmt, icon, openModal, toast, confirmDialog, copyText } from '../utils.js';
import { bind, empty, loading, pageHead } from './shared.js';

export async function renderInvoices(container, ctx) {
  container.innerHTML = loading();
  try {
    const [invData, wallet] = await Promise.all([api.invoices(), api.wallet()]);
    let invoices = invData.invoices || [];
    let tab = 'my';
    let found = null;

    container.innerHTML = `
      ${pageHead('Платежи', '', `<button class="btn btn-primary" data-action="create">${icon('plus')} Новый запрос</button>`)}
      <div class="section tabs" id="inv-tabs">
        <button class="tab active" data-action="tab" data-tab="my">Запросы</button>
        <button class="tab" data-action="tab" data-tab="pay">Оплатить</button>
      </div>
      <div id="inv-content"></div>`;

    const content = container.querySelector('#inv-content');
    const status = (i) => {
      if (i.cancelled) return '<span class="rarity common">отменён</span>';
      if (i.seconds_left <= 0) return '<span class="rarity legend">истёк</span>';
      if (i.paid_count > 0) return '<span class="rarity rare">есть оплаты</span>';
      return '<span class="rarity rare">активен</span>';
    };
    const daysLeft = (i) => Math.max(0, Math.ceil((i.seconds_left || 0) / 86400));

    const draw = () => {
      container.querySelectorAll('#inv-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'my') {
        content.innerHTML = invoices.length ? `<div class="grid grid-2">${invoices.map((i) => `
          <div class="card card-pad">
            <div class="row-between" style="margin-bottom:12px">
              <div class="code-box" style="flex:1"><b>${esc(i.code)}</b>
                <button class="btn btn-sm btn-ghost" data-action="copy" data-code="${esc(i.code)}" title="Копировать">${icon('copy')}</button></div>
              ${status(i)}
            </div>
            <div class="row-between" style="margin-bottom:8px"><span class="muted tiny">Сумма</span><b class="mono">${fmt(i.amount_soul)} Soul</b></div>
            <div class="row-between" style="margin-bottom:8px"><span class="muted tiny">Оплат</span><b class="mono">${fmt(i.paid_count)} · ${fmt(i.total_received)} Soul</b></div>
            <div class="row-between" style="margin-bottom:16px"><span class="muted tiny">Осталось</span><b class="mono">${daysLeft(i)} дн.</b></div>
            ${i.note ? `<p class="muted tiny" style="margin:0 0 14px">${esc(i.note)}</p>` : ''}
            <div class="row wrap" style="gap:8px">
              ${!i.cancelled && daysLeft(i) > 0 ? `
                <button class="btn btn-sm" data-action="extend" data-code="${esc(i.code)}">${icon('clock')} Продлить</button>
                <button class="btn btn-sm btn-danger" data-action="cancel" data-code="${esc(i.code)}">Отменить</button>` : ''}
              <button class="btn btn-sm btn-ghost" data-action="use" data-code="${esc(i.code)}">Оплатить</button>
            </div>
          </div>`).join('')}</div>` : empty('Инвойсов пока нет', 'Создайте первый инвойс — это стоит 100 Gost.', 'receipt');
        return;
      }
      content.innerHTML = `<div class="grid grid-main">
        <div class="card card-pad">
          <div class="field"><label for="inv-code">Код инвойса</label>
            <input class="input" id="inv-code" placeholder="XXXX-XXXX-XXXX" autocomplete="off" style="text-transform:uppercase">
            <span class="hint">Введите 12 символов из трёх групп, например A2WD-8H5N-6VFK.</span></div>
          <button class="btn btn-primary" id="inv-check">${icon('search')} Найти инвойс</button>
          <div id="inv-found" style="margin-top:18px"></div>
        </div>
        <div class="card card-pad">
          <div class="section-head"><h2>Условия оплаты</h2></div>
          <div class="stack" style="gap:10px;font-size:12px;color:var(--muted)">
            <div class="row-between"><span>Комиссия</span><b>${FEES.invoiceBps / 100}% от суммы</b></div>
            <div class="row-between"><span>Срок инвойса</span><b>7 дней</b></div>
            <div class="row-between"><span>Ваш баланс</span><b>${fmt(wallet.soul ?? 0)} Soul</b></div>
          </div>
        </div>
      </div>`;
      content.querySelector('#inv-code').addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 14);
      });
      content.querySelector('#inv-check').addEventListener('click', checkInvoice);
      content.querySelector('#inv-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkInvoice(); });
      if (found) showFound(found);
    };

    async function checkInvoice() {
      const code = content.querySelector('#inv-code').value.trim().toUpperCase();
      if (code.length < 12) { toast('Введите полный код инвойса', 'err'); return; }
      try {
        found = await api.invoiceInfo(code);
        showFound(found);
      } catch (e) { found = null; content.querySelector('#inv-found').innerHTML = `<p class="neg tiny">${esc(e.message)}</p>`; }
    }

    function showFound(inv) {
      const fee = ceilFee(inv.amount_soul, FEES.invoiceBps);
      const total = inv.amount_soul + fee;
      const invalid = inv.cancelled || inv.seconds_left <= 0;
      content.querySelector('#inv-found').innerHTML = `
        <div class="code-box" style="flex-direction:column;align-items:flex-start;gap:8px">
          <div class="row-between" style="width:100%"><span class="muted tiny">Инвойс</span><b>${esc(inv.code)}</b></div>
          <div class="row-between" style="width:100%"><span class="muted tiny">Сумма</span><b>${fmt(inv.amount_soul)} Soul</b></div>
          <div class="row-between" style="width:100%"><span class="muted tiny">Комиссия</span><b>${fmt(fee)} Soul</b></div>
          <div class="row-between" style="width:100%"><span class="muted tiny">К оплате</span><b>${fmt(total)} Soul</b></div>
          ${inv.note ? `<div class="muted tiny">${esc(inv.note)}</div>` : ''}
          <button class="btn btn-primary btn-block" data-action="pay" data-code="${esc(inv.code)}" ${invalid || (wallet.soul ?? 0) < total ? 'disabled' : ''}>
            ${icon('check')} Оплатить ${fmt(total)} Soul</button>
          ${invalid ? '<div class="neg tiny">Инвойс недоступен для оплаты</div>' : ''}
          ${!invalid && (wallet.soul ?? 0) < total ? '<div class="neg tiny">Недостаточно Soul</div>' : ''}
        </div>`;
    }

    await draw();

    bind(container, async (action, el) => {
      if (action === 'tab') { tab = el.dataset.tab; draw(); return; }
      if (action === 'copy') { copyText(el.dataset.code); return; }
      if (action === 'use') {
        tab = 'pay'; found = null; draw();
        content.querySelector('#inv-code').value = el.dataset.code;
        await checkInvoice();
        return;
      }
      if (action === 'create') {
        const answer = await openModal({
          title: 'Новый инвойс',
          body: `<p class="muted" style="margin:4px 0 14px">Создание стоит ${FEES.invoiceCreateGost} Gost. Инвойс живёт 7 дней.</p>
            <div class="field"><label for="inv-amount">Сумма, Soul</label><input class="input" id="inv-amount" type="number" min="1" placeholder="100"></div>
            <div class="field"><label for="inv-note">Комментарий</label><input class="input" id="inv-note" maxlength="200" placeholder="За услугу"></div>`,
          actions: [
            { label: 'Отмена', value: null, kind: 'btn-ghost' },
            { label: 'Создать', kind: 'btn-primary', value: (m) => ({
              amount_soul: Number(m.querySelector('#inv-amount')?.value),
              note: m.querySelector('#inv-note')?.value,
            }) },
          ],
        });
        if (!answer || !answer.amount_soul || answer.amount_soul <= 0) return;
        try {
          await api.createInvoice(answer);
          toast('Инвойс создан', 'ok');
          invoices = (await api.invoices()).invoices || [];
          ctx.refreshHeader();
          draw();
        } catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'cancel') {
        const ok = await confirmDialog({ title: 'Отменить инвойс', message: 'Оплата по этому коду станет недоступна.', okLabel: 'Отменить', danger: true });
        if (!ok) return;
        try { await api.cancelInvoice(el.dataset.code); invoices = (await api.invoices()).invoices || []; toast('Инвойс отменён', 'ok'); draw(); }
        catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'extend') {
        const ok = await confirmDialog({ title: 'Продлить инвойс', message: `Продление на 7 дней стоит ${FEES.invoiceExtendGost} Gost.`, okLabel: 'Продлить' });
        if (!ok) return;
        try { await api.extendInvoice(el.dataset.code); invoices = (await api.invoices()).invoices || []; ctx.refreshHeader(); toast('Инвойс продлён', 'ok'); draw(); }
        catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'pay') {
        const inv = found;
        const fee = ceilFee(inv?.amount_soul || 0, FEES.invoiceBps);
        const ok = await confirmDialog({
          title: 'Оплатить инвойс',
          message: `Спишется <b>${fmt((inv?.amount_soul || 0) + fee)} Soul</b>, включая комиссию ${fmt(fee)} Soul.`,
          okLabel: 'Оплатить',
        });
        if (!ok) return;
        try {
          await api.payInvoice(el.dataset.code);
          toast('Инвойс оплачен', 'ok');
          const [data, w] = await Promise.all([api.invoices(), api.wallet()]);
          invoices = data.invoices || [];
          Object.assign(wallet, w);
          found = null;
          ctx.refreshHeader();
          draw();
        } catch (e) { toast(e.message, 'err'); }
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить инвойсы: ${esc(e.message)}</div>`;
  }
}
