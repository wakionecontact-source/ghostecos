import { api } from '../api.js';
import { FEES, RARITY } from '../constants.js';
import { esc, fmt, icon, openModal, toast, confirmDialog } from '../utils.js';
import { bind, empty, loading, pageHead } from './shared.js';

export async function renderNft(container, ctx) {
  container.innerHTML = loading();
  try {
    const [catalog, mine, listings, economy] = await Promise.all([
      api.nftCatalog(), api.nftMy(), api.nftListings(), api.economy(),
    ]);
    let tab = 'market';
    let sort = 'price_asc';
    let items = catalog.catalog || [];
    let owned = mine.nfts || [];
    let market = listings.listings || [];

    container.innerHTML = `
      ${pageHead('Активы', '')}
      <div class="section row wrap" style="justify-content:space-between">
        <div class="tabs" id="nft-tabs">
          <button class="tab active" data-action="tab" data-tab="market">Рынок</button>
          <button class="tab" data-action="tab" data-tab="my">Мои активы</button>
          <button class="tab" data-action="tab" data-tab="catalog">Каталог</button>
          <button class="tab" data-action="tab" data-tab="mint">Создать</button>
        </div>
        <div class="muted tiny">Комиссия ${FEES.marketBps / 100}% · передача ${FEES.nftTransferSoul} Soul</div>
      </div>
      <div class="summary-strip">
        <div class="summary-card"><span class="account-label">В коллекции</span><b>${owned.length}</b></div>
        <div class="summary-card"><span class="account-label">Лотов</span><b>${market.length}</b></div>
        <div class="summary-card"><span class="account-label">Минимальная цена</span><b>${market.length ? fmt(Math.min(...market.map((n) => n.price_soul))) : '—'}</b></div>
      </div>
      <div id="nft-content"></div>`;

    const content = container.querySelector('#nft-content');
    const card = (n, mode) => {
      const isMine = n.owner_id === 1;
      return `<div class="nft-card">
        <div class="nft-art" data-rarity="${esc(n.rarity)}">
          <span class="rarity ${esc(n.rarity)}">${esc(RARITY[n.rarity] || n.rarity)}</span>
          <span class="nft-glyph">${esc(n.glyph || '✨')}</span>
        </div>
        <div class="nft-body">
          <h3>${esc(n.name)}</h3>
          <div class="creator">${esc(n.creator || '')} · ${esc(n.edition || '')}</div>
          <div class="nft-foot">
            <div class="price">${n.listed ? fmt(n.price_soul) : '—'} <small>${n.listed ? 'Soul' : 'не в продаже'}</small></div>
            ${mode === 'market'
              ? (isMine
                ? `<button class="btn btn-sm" data-action="unlist" data-id="${n.id}">Снять</button>`
                : `<button class="btn btn-sm btn-primary" data-action="buy" data-id="${n.id}">Купить</button>`)
              : `<div class="row" style="gap:6px">
                  <button class="btn btn-sm" data-action="list" data-id="${n.id}">${n.listed ? 'Цена' : 'Продать'}</button>
                  <button class="btn btn-sm btn-ghost" data-action="transfer" data-id="${n.id}" title="Передать">${icon('send')}</button>
                </div>`}
          </div>
        </div>
      </div>`;
    };

    const draw = async () => {
      container.querySelectorAll('#nft-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'mint') {
        content.innerHTML = `<div class="grid grid-main">
          <div class="card card-pad">
            <form id="mint-form" autocomplete="off">
              <div class="field"><label for="mint-name">Название</label><input class="input" id="mint-name" maxlength="60" placeholder="Мой NFT" required></div>
              <div class="inline-fields">
                <div class="field"><label for="mint-slug">Slug (a-z, 0-9, _, -)</label><input class="input" id="mint-slug" placeholder="my-nft" required></div>
                <div class="field"><label for="mint-glyph">Символ (эмодзи)</label><input class="input" id="mint-glyph" value="✨" maxlength="4"></div>
              </div>
              <div class="field"><label for="mint-supply">Тираж</label><input class="input" id="mint-supply" type="number" min="1" max="100" value="1"></div>
              <div class="fee-box" style="margin-bottom:18px">Стоимость минта: <b>50 Gost + 2 Gost за единицу тиража</b></div>
              <button class="btn btn-primary btn-block" type="submit">${icon('sparkles')} Сминтить</button>
            </form>
          </div>
          <div class="card card-pad"><div class="section-head"><h2>Как работает минтинг</h2></div>
            <div class="stack" style="gap:10px;font-size:12px;color:var(--muted)">
              <div>● NFT остаётся в вашей коллекции до продажи или передачи.</div>
              <div>● Покупатели платят Soul, ${FEES.marketBps / 100}% комиссии уходит в систему.</div>
              <div>● Автоматический выкуп системой доступен в старом бэкенде — появится в следующем этапе.</div>
            </div>
          </div>
        </div>`;
        return;
      }
      if (tab === 'market') {
        const sorted = [...market].sort((a, b) => sort === 'price_desc' ? b.price_soul - a.price_soul : a.price_soul - b.price_soul);
        content.innerHTML = `<div class="section row wrap" style="justify-content:space-between;margin-bottom:14px">
            <div class="muted tiny">${sorted.length} лотов в продаже</div>
            <select class="select" id="nft-sort" style="width:auto">
              <option value="price_asc">Сначала дешевле</option><option value="price_desc">Сначала дороже</option>
            </select></div>
          <div class="nft-grid">${sorted.length ? sorted.map((n) => card(n, 'market')).join('') : empty('Лотов нет', 'Загляните позже или выставьте свой NFT.', 'tag')}</div>`;
        content.querySelector('#nft-sort').value = sort;
        content.querySelector('#nft-sort').addEventListener('change', (e) => { sort = e.target.value; draw(); });
        return;
      }
      if (tab === 'my') {
        content.innerHTML = `<div class="nft-grid">${owned.length ? owned.map((n) => card(n, 'my')).join('') : empty('Коллекция пуста', 'Сминтите свой первый NFT.', 'sparkles')}</div>`;
        return;
      }
      content.innerHTML = `<div class="nft-grid">${items.length ? items.map((n) => card(n, 'catalog')).join('') : empty('Каталог пуст', '', 'image')}</div>`;
    };
    await draw();

    bind(container, async (action, el) => {
      if (action === 'tab') { tab = el.dataset.tab; await draw(); return; }
      const id = Number(el.dataset.id);
      if (action === 'buy') {
        const nft = market.find((n) => n.id === id);
        const fee = Math.max(1, Math.ceil((nft?.price_soul || 0) * FEES.marketBps / 10000));
        const ok = await confirmDialog({
          title: 'Купить NFT',
          message: `Купить <b>${esc(nft?.name || 'NFT')}</b> за ${fmt(nft?.price_soul || 0)} Soul? Комиссия ${fmt(fee)} Soul будет добавлена к цене.`,
          okLabel: 'Купить',
        });
        if (!ok) return;
        try { await api.buyNft(id); toast('NFT куплен', 'ok'); await reload(); }
        catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'unlist') {
        const ok = await confirmDialog({ title: 'Снять с продажи', message: 'Лот станет недоступен покупателям.', okLabel: 'Снять' });
        if (!ok) return;
        try { await api.unlistNft(id); toast('Лот снят', 'ok'); await reload(); }
        catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'list') {
        const nft = owned.find((n) => n.id === id);
        const answer = await openModal({
          title: nft?.listed ? 'Изменить цену' : 'Выставить на продажу',
          body: `<p class="muted" style="margin:4px 0 14px">${esc(nft?.name || '')} · комиссия ${FEES.marketBps / 100}% с продажи</p>
            <div class="field"><label for="nft-price">Цена, Soul</label><input class="input" id="nft-price" type="number" min="1" value="${nft?.price_soul || ''}" placeholder="100"></div>`,
          actions: [
            { label: 'Отмена', value: null, kind: 'btn-ghost' },
            { label: 'Сохранить', kind: 'btn-primary', value: (modal) => modal.querySelector('#nft-price')?.value },
          ],
          onOpen: (modal) => modal.querySelector('#nft-price')?.focus(),
        });
        if (answer === null) return;
        const price = Number(answer);
        if (!price || price <= 0) { toast('Укажите цену', 'err'); return; }
        try { await api.listNft({ nft_id: id, price_soul: price }); toast('Лот обновлён', 'ok'); await reload(); }
        catch (e) { toast(e.message, 'err'); }
      }
      if (action === 'transfer') {
        const answer = await openModal({
          title: 'Передать NFT',
          body: `<p class="muted" style="margin:4px 0 14px">Комиссия передачи — ${FEES.nftTransferSoul} Soul.</p>
            <div class="field"><label for="nft-to">Получатель</label><input class="input" id="nft-to" placeholder="@username"></div>`,
          actions: [
            { label: 'Отмена', value: null, kind: 'btn-ghost' },
            { label: 'Передать', kind: 'btn-primary', value: (modal) => modal.querySelector('#nft-to')?.value?.trim() },
          ],
          onOpen: (modal) => modal.querySelector('#nft-to')?.focus(),
        });
        const to = answer;
        if (!to) return;
        try { await api.transferNft({ nft_id: id, to_username: to }); toast('NFT передан', 'ok'); await reload(); }
        catch (e) { toast(e.message, 'err'); }
      }
    });

    container.addEventListener('submit', async (e) => {
      if (e.target.id !== 'mint-form') return;
      e.preventDefault();
      const f = e.target;
      const payload = {
        name: f.querySelector('#mint-name').value.trim(),
        slug: f.querySelector('#mint-slug').value.trim(),
        glyph: f.querySelector('#mint-glyph').value.trim() || '✨',
        supply: Math.max(1, Math.min(100, Number(f.querySelector('#mint-supply').value) || 1)),
      };
      try { await api.mintNft(payload); toast('NFT создан', 'ok'); await reload(); }
      catch (err) { toast(err.message, 'err'); }
    });

    async function reload() {
      const [c, m, l, e] = await Promise.all([api.nftCatalog(), api.nftMy(), api.nftListings(), api.economy()]);
      items = c.catalog || []; owned = m.nfts || []; market = l.listings || [];
      ctx.refreshHeader();
      await draw();
    }
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить маркет: ${esc(e.message)}</div>`;
  }
}
