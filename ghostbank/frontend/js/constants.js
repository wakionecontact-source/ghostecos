// Единые константы фронтенда. Значения комиссий совпадают со старым бэкендом
// (legacy/server/social/social_router.py) — новый бэкенд строим по ним же.

export const CURRENCIES = {
  gost: { name: 'Gost', symbol: 'G', about: 'за активность в экосистеме', color: 'gost' },
  soul: { name: 'Soul', symbol: 'S', about: 'переводимая валюта', color: 'soul' },
  prem: { name: 'Prem', symbol: 'P', about: 'премиум-валюта', color: 'prem' },
};

export const FEES = {
  transferBps: 300,        // 3% при переводе Soul
  marketBps: 1000,         // 10% комиссия маркета
  invoiceBps: 500,         // 5% при оплате инвойса
  nftTransferSoul: 1,      // передача NFT
  invoiceCreateGost: 100,  // создание инвойса
  invoiceExtendGost: 90,   // продление инвойса
  usernameCreateSoul: 100, // кастомный юзернейм
  usernameMarketFeeBps: 1000,
};

export const SEASON_CAP = 100_000;

export const NAV = [
  { route: 'wallet', label: 'Главная', icon: 'wallet' },
  { route: 'history', label: 'Выписка', icon: 'history' },
  { route: 'transfer', label: 'Переводы', icon: 'send' },
  { route: 'nft', label: 'Активы', icon: 'sparkles' },
  { route: 'invoices', label: 'Платежи', icon: 'receipt' },
  { route: 'usernames', label: 'Идентификация', icon: 'at' },
];

export const PAGE_META = Object.fromEntries(
  NAV.map((item) => [item.route, { kicker: 'GhostPay', title: item.label }]),
);

export const RARITY = { common: 'Обычный', rare: 'Редкий', legend: 'Легендарный' };
export const TX_LABELS = {
  register: 'Стартовый бонус',
  refout: 'Бонус за приглашение',
  refin: 'Welcome-бонус',
  daily: 'Ежедневный бонус',
  post: 'Публикация',
  react: 'Реакция на пост',
  comment: 'Комментарий',
  follow: 'Новый подписчик',
  transfer_out: 'Перевод',
  transfer_in: 'Полученный перевод',
  invoice_create: 'Создание инвойса',
  invoice_pay: 'Оплата инвойса',
  invoice_receive: 'Поступление по инвойсу',
  invoice_extend: 'Продление инвойса',
  nft_mint: 'Минт NFT',
  nft_buy: 'Покупка NFT',
  nft_sell: 'Продажа NFT',
  nft_transfer: 'Передача NFT',
  username_create: 'Кастомный юзернейм',
  fee: 'Комиссия системы',
};
