// Controlador principal, roteamento, validação inline e simulação de entrega

import { MENU_ITEMS, CEP_LOOKUP, COUPONS, RESTAURANT } from '../data/menu.js';
import { icon } from './icons.js';
import {
  formatBRL,
  formatTimeClock,
  maskCEP,
  maskPhone,
  maskCardNumber,
  maskCardExpiry
} from './ui.js';
import {
  loadState,
  saveState,
  resetPersistedState,
  createInitialState,
  getSelectedAddress,
  getProductById,
  getCartTotals,
  computeDraftUnitPrice,
  buildCustomizationSummary
} from './state.js';
import {
  renderScreen,
  renderFloatingCart,
  renderBottomNav,
  renderModal,
  renderToast
} from './screens.js';

let state = loadState();
let toastTimer = null;
let trackingTimer = null;
let loadingTimer = null;

const appRoot = document.getElementById('app-root');
const deviceFrame = document.getElementById('device-frame');
const toolbarEl = document.getElementById('proto-toolbar');

/* ---------- Inicialização ---------- */
function init() {
  applyPreferences();
  applyUrlParams();
  bindGlobalEvents();
  bindToolbarEvents();
  window.addEventListener('offline', () => setOffline(true));
  window.addEventListener('online', () => setOffline(false));
  render();
  syncTrackingTimer();
}

function applyPreferences() {
  document.documentElement.classList.toggle('large-text', Boolean(state.prefs.largeText));
  document.documentElement.classList.toggle('reduced-motion', Boolean(state.prefs.reducedMotion));
}

function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('bare') === '1') {
    document.body.classList.add('is-bare');
  }
  const vp = params.get('vp');
  if (vp === '360x800' || vp === '390x844' || vp === 'fluid') {
    state.ui.viewport = vp;
    if (deviceFrame) deviceFrame.dataset.viewport = vp;
  }

  // Atalhos de demonstração para avaliação e capturas de tela
  const demo = params.get('demo');
  if (!demo) return;

  seedDemoCart();
  switch (demo) {
    case 'splash':
      state.screen = 'splash';
      break;
    case 'home':
      state.screen = 'home';
      break;
    case 'product':
      openProduct('feijao-tropeiro', null, false);
      state.ui.productDraft.selectedOptions['ponto-ovo'] = 'gema-mole';
      state.ui.productDraft.selectedAddons = ['torresmo-extra'];
      break;
    case 'cart':
      state.couponCode = 'MINEIRO10';
      state.screen = 'cart';
      break;
    case 'address':
      state.showNewAddressForm = false;
      state.screen = 'address';
      break;
    case 'address-new':
      state.showNewAddressForm = true;
      state.screen = 'address';
      break;
    case 'checkout':
      state.couponCode = 'MINEIRO10';
      state.user = { loggedIn: false, name: 'Mariana Souza', phone: '(31) 99214-3300', email: '' };
      state.screen = 'checkout';
      break;
    case 'confirmation':
      seedDemoOrder(0);
      state.screen = 'confirmation';
      break;
    case 'tracking':
      seedDemoOrder(2);
      state.ui.trackingPaused = true;
      state.screen = 'tracking';
      break;
    case 'orders':
      seedDemoOrder(1);
      state.screen = 'orders';
      break;
    case 'account':
      state.screen = 'account';
      break;
    case 'offline':
      state.ui.offline = true;
      state.screen = 'offline';
      break;
    case 'skeleton':
      state.screen = 'home';
      state.ui.loadingMenu = true;
      break;
    case 'empty-search':
      state.screen = 'home';
      state.searchQuery = 'sushi';
      break;
    default:
      break;
  }
}

function seedDemoCart() {
  if (state.cart.length > 0) return;
  const p1 = getProductById('feijao-tropeiro');
  const p2 = getProductById('pao-de-queijo');
  state.cart = [
    {
      lineId: 'demo-1',
      productId: p1.id,
      name: p1.name,
      image: p1.image,
      qty: 1,
      unitPrice: p1.price + 11.0,
      selectedOptions: { 'ponto-ovo': 'gema-mole', acompanhamento: 'arroz-branco' },
      selectedAddons: ['torresmo-extra'],
      summary: ['Gema mole', 'Arroz branco soltinho', '+ Porção extra de torresmo (80g)'],
      note: 'Sem cebola na couve, por favor'
    },
    {
      lineId: 'demo-2',
      productId: p2.id,
      name: p2.name,
      image: p2.image,
      qty: 1,
      unitPrice: p2.price,
      selectedOptions: { 'acompanhamento-pq': 'tradicional' },
      selectedAddons: [],
      summary: ['Puro, quentinho'],
      note: ''
    }
  ];
}

function seedDemoOrder(stage = 2) {
  seedDemoCart();
  const addr = getSelectedAddress(state);
  const now = new Date();
  const t0 = new Date(now.getTime() - 22 * 60000);
  const t1 = new Date(now.getTime() - 17 * 60000);
  const t2 = new Date(now.getTime() - 4 * 60000);
  const etaStart = new Date(now.getTime() + 10 * 60000);
  const etaEnd = new Date(now.getTime() + 20 * 60000);

  state.activeOrder = {
    id: '4829',
    stage,
    canceled: false,
    createdAt: formatTimeClock(t0),
    etaWindow: `${formatTimeClock(etaStart)} – ${formatTimeClock(etaEnd)}`,
    deliveryCode: '8412',
    paymentMethod: 'pix',
    paymentLabel: 'Pix',
    total: 74.80,
    address: structuredClone(addr),
    items: structuredClone(state.cart),
    stageTimes: [
      formatTimeClock(t0),
      stage >= 1 ? formatTimeClock(t1) : '',
      stage >= 2 ? formatTimeClock(t2) : '',
      stage >= 3 ? formatTimeClock(now) : ''
    ]
  };
}

/* ---------- Renderização ---------- */
function render({ preserveScroll = false } = {}) {
  const prevViewport = appRoot.querySelector('.screen-viewport');
  const prevScrollTop = preserveScroll && prevViewport ? prevViewport.scrollTop : 0;

  const activeEl = document.activeElement;
  const activeId = activeEl && activeEl.id ? activeEl.id : null;
  const selectionStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

  const offlineBar = state.ui.offline
    ? `<div class="offline-strip" role="status">
         <span class="offline-strip__left">${icon('wifi-off', { size: 15 })}<span>Sem conexão · sacola salva</span></span>
         <button type="button" class="offline-strip__btn" data-action="retry-connection">Reconectar</button>
       </div>`
    : '';

  appRoot.innerHTML = `
    ${offlineBar}
    <main id="main-content" class="screen-viewport" tabindex="-1">
      ${renderScreen(state)}
    </main>
    ${renderFloatingCart(state)}
    ${renderBottomNav(state)}
    ${renderToast(state)}
    ${renderModal(state)}
  `;

  const nextViewport = appRoot.querySelector('.screen-viewport');
  if (nextViewport) {
    nextViewport.scrollTop = preserveScroll ? prevScrollTop : 0;
  }

  // Preserva foco quando a digitação dispara re-render (ex.: busca)
  if (activeId) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus({ preventScroll: true });
      if (selectionStart !== null && typeof restored.setSelectionRange === 'function') {
        try {
          restored.setSelectionRange(selectionStart, selectionStart);
        } catch {
          // tipos de input sem selectionRange
        }
      }
    }
  }

  updateToolbarState();
}

function updateToolbarState() {
  if (!toolbarEl) return;
  toolbarEl.querySelectorAll('[data-viewport-btn]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.viewportBtn === state.ui.viewport);
  });
  const offBtn = toolbarEl.querySelector('[data-proto="offline"]');
  if (offBtn) offBtn.classList.toggle('is-active', state.ui.offline);
}

/* ---------- Navegação e Toast ---------- */
function navigate(screen, { pushHistory = true } = {}) {
  if (pushHistory && state.screen !== screen) {
    state.history.push(state.screen);
    if (state.history.length > 20) state.history.shift();
  }
  state.screen = screen;
  state.ui.errors = {};
  render();
  syncTrackingTimer();
}

function goBack() {
  const prev = state.history.pop();
  state.screen = prev || 'home';
  state.ui.errors = {};
  render();
  syncTrackingTimer();
}

function showToast(message, { ico = 'check-circle', undoAction = null, duration = 3600 } = {}) {
  clearTimeout(toastTimer);
  state.ui.toast = { message, ico, undoAction };
  render({ preserveScroll: true });
  toastTimer = setTimeout(() => {
    state.ui.toast = null;
    render({ preserveScroll: true });
  }, duration);
}

/* ---------- Produto e Sacola ---------- */
function openProduct(productId, editLine = null, shouldRender = true) {
  const product = getProductById(productId);
  if (!product) return;

  state.ui.productDraft = editLine
    ? {
        editLineId: editLine.lineId,
        productId: product.id,
        selectedOptions: { ...editLine.selectedOptions },
        selectedAddons: [...editLine.selectedAddons],
        note: editLine.note || '',
        qty: editLine.qty,
        missingGroupIds: []
      }
    : {
        editLineId: null,
        productId: product.id,
        selectedOptions: {},
        selectedAddons: [],
        note: '',
        qty: 1,
        missingGroupIds: []
      };

  if (shouldRender) {
    navigate('product');
  } else {
    state.screen = 'product';
  }
}

function commitProductDraft() {
  const draft = state.ui.productDraft;
  const product = draft ? getProductById(draft.productId) : null;
  if (!product || !draft) return;

  const missing = (product.requiredGroups || [])
    .filter((g) => g.required && !draft.selectedOptions[g.id])
    .map((g) => g.id);

  if (missing.length > 0) {
    draft.missingGroupIds = missing;
    render({ preserveScroll: true });
    const firstEl = document.getElementById(`group-${missing[0]}`);
    if (firstEl) firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('Escolha as opções obrigatórias antes de adicionar.', { ico: 'alert-circle' });
    return;
  }

  const unitPrice = computeDraftUnitPrice(product, draft);
  const summary = buildCustomizationSummary(product, draft);

  const lineObj = {
    lineId: draft.editLineId || `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    productId: product.id,
    name: product.name,
    image: product.image,
    qty: draft.qty,
    unitPrice,
    selectedOptions: { ...draft.selectedOptions },
    selectedAddons: [...draft.selectedAddons],
    summary,
    note: draft.note.trim()
  };

  if (draft.editLineId) {
    const idx = state.cart.findIndex((l) => l.lineId === draft.editLineId);
    if (idx !== -1) state.cart[idx] = lineObj;
    saveState(state);
    navigate('cart', { pushHistory: false });
    showToast('Item atualizado na sacola.');
  } else {
    state.cart.push(lineObj);
    saveState(state);
    navigate('home', { pushHistory: false });
    showToast(`${product.name} adicionado à sacola.`);
  }
}

function updateCartQty(lineId, delta) {
  const idx = state.cart.findIndex((l) => l.lineId === lineId);
  if (idx === -1) return;

  const line = state.cart[idx];
  const nextQty = line.qty + delta;

  if (nextQty <= 0) {
    state.ui.lastRemoved = { line: structuredClone(line), index: idx };
    state.cart.splice(idx, 1);
    saveState(state);
    render({ preserveScroll: true });
    showToast(`${line.name} removido.`, { ico: 'trash', undoAction: 'undo-remove', duration: 6000 });
  } else {
    line.qty = nextQty;
    saveState(state);
    render({ preserveScroll: true });
  }
}

function undoRemove() {
  if (!state.ui.lastRemoved) return;
  const { line, index } = state.ui.lastRemoved;
  state.cart.splice(Math.min(index, state.cart.length), 0, line);
  state.ui.lastRemoved = null;
  state.ui.toast = null;
  clearTimeout(toastTimer);
  saveState(state);
  render({ preserveScroll: true });
  showToast('Item devolvido para a sacola.');
}

function applyCoupon() {
  const input = document.getElementById('coupon-input');
  const code = (input ? input.value : state.couponCode).trim().toUpperCase();
  state.ui.errors = {};

  if (!code) {
    state.ui.errors.coupon = 'Digite um código de cupom para aplicar.';
    render({ preserveScroll: true });
    return;
  }

  const coupon = COUPONS[code];
  if (!coupon) {
    state.ui.errors.coupon = `Cupom "${code}" não encontrado. Tente MINEIRO10 ou PRIMEIRACOMPRA.`;
    render({ preserveScroll: true });
    return;
  }

  const totals = getCartTotals({ ...state, couponCode: '' });
  if (totals.subtotal < coupon.minSubtotal) {
    state.ui.errors.coupon = `Este cupom vale para pedidos a partir de ${formatBRL(coupon.minSubtotal)}.`;
    render({ preserveScroll: true });
    return;
  }

  state.couponCode = code;
  saveState(state);
  render({ preserveScroll: true });
  showToast(`Cupom ${code} aplicado!`, { ico: 'tag' });
}

/* ---------- Endereço ---------- */
function handleAddressSubmit(form) {
  const fd = new FormData(form);
  const cep = String(fd.get('cep') || '').trim();
  const street = String(fd.get('street') || '').trim();
  const number = String(fd.get('number') || '').trim();
  const complement = String(fd.get('complement') || '').trim();
  const neighborhood = String(fd.get('neighborhood') || '').trim();
  const label = String(fd.get('label') || '').trim() || 'Outro local';
  const reference = String(fd.get('reference') || '').trim();
  const instructions = String(fd.get('instructions') || '').trim();

  const errors = {};
  if (cep.replace(/\D/g, '').length !== 8) errors.cep = 'Informe um CEP válido com 8 números.';
  if (street.length < 3) errors.street = 'Informe o nome da rua ou avenida.';
  if (!number) errors.number = 'Informe o número (ou "S/N").';
  if (neighborhood.length < 2) errors.neighborhood = 'Informe o bairro.';

  if (Object.keys(errors).length > 0) {
    state.ui.errors = errors;
    render({ preserveScroll: true });
    // Repopula os valores digitados após re-render
    const nextForm = document.getElementById('new-address-form');
    if (nextForm) {
      for (const [k, v] of fd.entries()) {
        const el = nextForm.elements.namedItem(k);
        if (el) el.value = v;
      }
      const firstErrKey = Object.keys(errors)[0];
      const firstEl = nextForm.elements.namedItem(firstErrKey);
      if (firstEl) firstEl.focus();
    }
    return;
  }

  const known = CEP_LOOKUP[cep];
  const distanceKm = known ? known.distanceKm : 3.2;
  const fee = known ? known.fee : 8.90;
  const eta = known ? known.eta : '40–50 min';

  const newAddr = {
    id: `addr-${Date.now()}`,
    label,
    icon: 'map-pin',
    cep,
    street,
    number,
    complement,
    neighborhood,
    city: 'Belo Horizonte',
    reference,
    instructions,
    distanceKm,
    fee,
    eta
  };

  state.addresses.unshift(newAddr);
  state.selectedAddressId = newAddr.id;
  state.showNewAddressForm = false;
  state.ui.errors = {};
  saveState(state);
  navigate(state.addressReturnTo || 'home', { pushHistory: false });
  showToast(`Endereço "${label}" salvo e selecionado.`);
}

/* ---------- Checkout e Confirmação ---------- */
function confirmOrder() {
  if (state.ui.offline) {
    navigate('offline');
    return;
  }

  const errors = {};
  const totals = getCartTotals(state);

  // Valida contato do visitante
  if (!state.user.loggedIn) {
    if (state.user.name.trim().length < 2) {
      errors.guestName = 'Informe seu nome para identificarmos o pedido.';
    }
    if (state.user.phone.replace(/\D/g, '').length < 10) {
      errors.guestPhone = 'Informe um celular com DDD para contato da entrega.';
    }
  }

  // Valida cartão novo
  if (state.payment.method === 'card' && state.payment.cardMode === 'new') {
    if (state.payment.cardNumber.replace(/\D/g, '').length < 16) {
      errors.cardNumber = 'Digite os 16 números do cartão.';
    }
    if (state.payment.cardName.trim().length < 3) {
      errors.cardName = 'Informe o nome impresso no cartão.';
    }
    if (!/^\d{2}\/\d{2}$/.test(state.payment.cardExpiry)) {
      errors.cardExpiry = 'Use o formato MM/AA.';
    }
    if (state.payment.cardCvv.replace(/\D/g, '').length < 3) {
      errors.cardCvv = 'Informe os 3 ou 4 dígitos do CVV.';
    }
  }

  // Valida troco em dinheiro
  if (state.payment.method === 'delivery' && state.payment.deliveryType === 'cash' && !state.payment.noChangeNeeded) {
    const parsed = parseFloat(String(state.payment.changeFor).replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(parsed) || parsed < totals.total) {
      errors.changeFor = `Informe um valor igual ou maior que ${formatBRL(totals.total)}, ou marque "Não preciso de troco".`;
    }
  }

  if (Object.keys(errors).length > 0) {
    state.ui.errors = errors;
    render({ preserveScroll: true });
    showToast('Revise os campos destacados para finalizar.', { ico: 'alert-circle' });
    return;
  }

  state.ui.errors = {};
  state.ui.submittingOrder = true;
  render({ preserveScroll: true });

  setTimeout(() => {
    const address = getSelectedAddress(state);
    const now = new Date();
    const etaStart = new Date(now.getTime() + 35 * 60000);
    const etaEnd = new Date(now.getTime() + 45 * 60000);
    const orderNum = String(4830 + Math.floor(Math.random() * 160));

    let paymentLabel = 'Pix';
    if (state.payment.method === 'card') {
      paymentLabel = state.payment.cardMode === 'saved'
        ? 'Cartão Visa •••• 4829'
        : `Cartão •••• ${state.payment.cardNumber.replace(/\D/g, '').slice(-4)}`;
    } else if (state.payment.method === 'delivery') {
      if (state.payment.deliveryType === 'card_machine') {
        paymentLabel = 'Maquininha na entrega';
      } else {
        paymentLabel = state.payment.noChangeNeeded
          ? 'Dinheiro (sem troco)'
          : `Dinheiro (troco p/ R$ ${state.payment.changeFor})`;
      }
    }

    state.activeOrder = {
      id: orderNum,
      stage: 0,
      canceled: false,
      createdAt: formatTimeClock(now),
      etaWindow: `${formatTimeClock(etaStart)} – ${formatTimeClock(etaEnd)}`,
      deliveryCode: String(1000 + Math.floor(Math.random() * 8999)),
      paymentMethod: state.payment.method,
      paymentLabel,
      total: totals.total,
      address: structuredClone(address),
      items: structuredClone(state.cart),
      stageTimes: [formatTimeClock(now), '', '', '']
    };

    state.fidelityCount = Math.min(RESTAURANT.fidelity.goal, state.fidelityCount + 1);
    state.cart = [];
    state.couponCode = '';
    state.ui.submittingOrder = false;
    state.ui.trackingPaused = false;
    saveState(state);
    navigate('confirmation', { pushHistory: false });
  }, 550);
}

/* ---------- Rastreamento em tempo real simulado ---------- */
function syncTrackingTimer() {
  clearInterval(trackingTimer);
  if (
    state.screen === 'tracking' &&
    state.activeOrder &&
    !state.activeOrder.canceled &&
    state.activeOrder.stage < 3 &&
    !state.ui.trackingPaused
  ) {
    trackingTimer = setInterval(() => {
      advanceTrackingStage(true);
    }, 9000);
  }
}

function advanceTrackingStage(isAuto = false) {
  const order = state.activeOrder;
  if (!order || order.canceled || order.stage >= 3) {
    clearInterval(trackingTimer);
    return;
  }
  order.stage += 1;
  order.stageTimes[order.stage] = formatTimeClock(new Date());
  if (order.stage === 3) {
    clearInterval(trackingTimer);
    // Adiciona ao histórico de pedidos se ainda não estiver lá
    if (!state.pastOrders.some((o) => o.id === order.id)) {
      state.pastOrders.unshift({
        id: order.id,
        date: `Hoje · ${order.createdAt}`,
        status: 'Entregue',
        total: order.total,
        addressLabel: `${order.address.label} · ${order.address.street}, ${order.address.number}`,
        items: order.items.map((it) => ({
          productId: it.productId,
          name: it.name,
          qty: it.qty,
          unitPrice: it.unitPrice,
          optionsSummary: it.summary
        }))
      });
    }
  }
  saveState(state);
  render({ preserveScroll: true });
  const stageMsgs = [
    'Pedido recebido pela cozinha.',
    'Seu pedido entrou em preparo no fogão.',
    'O entregador Carlos Henrique saiu para entrega!',
    'Pedido entregue. Bom apetite!'
  ];
  showToast(stageMsgs[order.stage], { ico: order.stage === 3 ? 'check-circle' : 'bike' });
  if (!isAuto) syncTrackingTimer();
}

function setOffline(flag) {
  state.ui.offline = flag;
  if (!flag && state.screen === 'offline') {
    state.screen = 'home';
  }
  render({ preserveScroll: true });
}

/* ---------- Eventos delegados ---------- */
function bindGlobalEvents() {
  appRoot.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    switch (action) {
      case 'enter-guest':
        navigate('home');
        break;

      case 'go-home':
        navigate('home', { pushHistory: false });
        break;

      case 'go-back':
        goBack();
        break;

      case 'navigate':
        navigate(target.dataset.screen);
        break;

      case 'open-login':
        state.ui.errors = {};
        state.ui.modal = 'login';
        render({ preserveScroll: true });
        break;

      case 'open-support':
        state.ui.modal = 'support';
        render({ preserveScroll: true });
        break;

      case 'close-modal':
        state.ui.modal = null;
        render({ preserveScroll: true });
        break;

      case 'close-modal-backdrop':
        if (e.target === target) {
          state.ui.modal = null;
          render({ preserveScroll: true });
        }
        break;

      case 'support-topic':
        state.ui.modal = null;
        render({ preserveScroll: true });
        showToast(`Atendimento iniciado: ${target.dataset.topic}.`, { ico: 'message-circle' });
        break;

      case 'logout':
        state.user = { loggedIn: false, name: '', phone: '', email: '' };
        saveState(state);
        render({ preserveScroll: true });
        showToast('Você saiu da conta. Continua como visitante.');
        break;

      case 'clear-search':
        state.searchQuery = '';
        render({ preserveScroll: true });
        break;

      case 'clear-search-filters':
        state.searchQuery = '';
        state.activeFilters = [];
        render();
        break;

      case 'quick-search':
        state.searchQuery = target.dataset.term || '';
        state.activeFilters = [];
        render();
        break;

      case 'toggle-filter': {
        const fid = target.dataset.filter;
        const idx = state.activeFilters.indexOf(fid);
        if (idx === -1) state.activeFilters.push(fid);
        else state.activeFilters.splice(idx, 1);
        render({ preserveScroll: true });
        break;
      }

      case 'select-category':
        state.activeCategory = target.dataset.category;
        render({ preserveScroll: true });
        break;

      case 'open-product':
        openProduct(target.dataset.id);
        break;

      case 'draft-qty': {
        const delta = Number(target.dataset.delta);
        if (state.ui.productDraft) {
          state.ui.productDraft.qty = Math.max(1, state.ui.productDraft.qty + delta);
          render({ preserveScroll: true });
        }
        break;
      }

      case 'commit-draft':
        commitProductDraft();
        break;

      case 'cart-qty':
        updateCartQty(target.dataset.line, Number(target.dataset.delta));
        break;

      case 'undo-remove':
        undoRemove();
        break;

      case 'edit-cart-line': {
        const line = state.cart.find((l) => l.lineId === target.dataset.line);
        if (line) openProduct(line.productId, line);
        break;
      }

      case 'clear-cart':
        state.cart = [];
        state.couponCode = '';
        saveState(state);
        render();
        showToast('Sacola esvaziada.', { ico: 'trash' });
        break;

      case 'apply-coupon':
        applyCoupon();
        break;

      case 'remove-coupon':
        state.couponCode = '';
        saveState(state);
        render({ preserveScroll: true });
        showToast('Cupom removido.');
        break;

      case 'open-address':
        state.addressReturnTo = target.dataset.return || state.screen;
        state.showNewAddressForm = false;
        navigate('address');
        break;

      case 'address-back':
        navigate(state.addressReturnTo || 'home', { pushHistory: false });
        break;

      case 'select-address':
        state.selectedAddressId = target.dataset.id;
        saveState(state);
        render({ preserveScroll: true });
        showToast('Endereço e taxa de entrega atualizados.', { ico: 'map-pin' });
        break;

      case 'toggle-new-address':
        state.showNewAddressForm = !state.showNewAddressForm;
        state.ui.errors = {};
        render({ preserveScroll: true });
        break;

      case 'fill-instruction': {
        const field = document.getElementById('addr-instructions');
        if (field) {
          field.value = target.dataset.value || '';
          field.focus();
        }
        break;
      }

      case 'go-checkout':
        navigate('checkout');
        break;

      case 'card-mode':
        state.payment.cardMode = target.dataset.mode;
        state.ui.errors = {};
        render({ preserveScroll: true });
        break;

      case 'delivery-type':
        state.payment.deliveryType = target.dataset.type;
        state.ui.errors = {};
        render({ preserveScroll: true });
        break;

      case 'confirm-order':
        confirmOrder();
        break;

      case 'copy-pix': {
        const codeEl = document.getElementById('pix-code-text');
        const text = codeEl ? codeEl.textContent : '';
        if (navigator.clipboard && text) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        showToast('Código Pix copiado para a área de transferência.', { ico: 'copy' });
        break;
      }

      case 'advance-stage':
        advanceTrackingStage(false);
        break;

      case 'toggle-tracking-pause':
        state.ui.trackingPaused = !state.ui.trackingPaused;
        syncTrackingTimer();
        render({ preserveScroll: true });
        break;

      case 'cancel-order':
        if (state.activeOrder && state.activeOrder.stage === 0) {
          state.activeOrder.canceled = true;
          clearInterval(trackingTimer);
          saveState(state);
          render({ preserveScroll: true });
          showToast('Pedido cancelado sem custo.', { ico: 'alert-circle' });
        }
        break;

      case 'repeat-order': {
        const past = state.pastOrders.find((o) => o.id === target.dataset.order);
        if (!past) break;
        past.items.forEach((it) => {
          const prod = getProductById(it.productId);
          if (!prod) return;
          const defaultOpts = {};
          (prod.requiredGroups || []).forEach((g) => {
            if (g.options[0]) defaultOpts[g.id] = g.options[0].id;
          });
          state.cart.push({
            lineId: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: prod.id,
            name: prod.name,
            image: prod.image,
            qty: it.qty,
            unitPrice: prod.price,
            selectedOptions: defaultOpts,
            selectedAddons: [],
            summary: it.optionsSummary || [],
            note: ''
          });
        });
        saveState(state);
        navigate('cart');
        showToast('Itens do pedido adicionados à sacola.');
        break;
      }

      case 'toggle-pref': {
        const key = target.dataset.pref;
        state.prefs[key] = !state.prefs[key];
        applyPreferences();
        saveState(state);
        render({ preserveScroll: true });
        break;
      }

      case 'toggle-offline':
        setOffline(!state.ui.offline);
        if (state.ui.offline) navigate('offline');
        break;

      case 'retry-connection':
        state.ui.offline = false;
        state.screen = 'home';
        triggerSkeletonSimulation();
        showToast('Conexão restabelecida.');
        break;

      case 'simulate-loading':
        navigate('home');
        triggerSkeletonSimulation();
        break;

      default:
        break;
    }
  });

  // Mudanças em radios/checkboxes
  appRoot.addEventListener('change', (e) => {
    const el = e.target;
    const action = el.dataset.action;

    if (action === 'select-required' && state.ui.productDraft) {
      const groupId = el.dataset.group;
      state.ui.productDraft.selectedOptions[groupId] = el.value;
      state.ui.productDraft.missingGroupIds = (state.ui.productDraft.missingGroupIds || []).filter((id) => id !== groupId);
      render({ preserveScroll: true });
      return;
    }

    if (action === 'toggle-addon' && state.ui.productDraft) {
      const id = el.value;
      const list = state.ui.productDraft.selectedAddons;
      if (el.checked && !list.includes(id)) list.push(id);
      if (!el.checked) state.ui.productDraft.selectedAddons = list.filter((x) => x !== id);
      render({ preserveScroll: true });
      return;
    }

    if (action === 'select-payment') {
      state.payment.method = el.value;
      state.ui.errors = {};
      render({ preserveScroll: true });
      return;
    }

    if (action === 'toggle-no-change') {
      state.payment.noChangeNeeded = el.checked;
      if (el.checked) state.payment.changeFor = '';
      delete state.ui.errors.changeFor;
      render({ preserveScroll: true });
    }
  });

  // Inputs sem perder cursor
  appRoot.addEventListener('input', (e) => {
    const el = e.target;
    const id = el.id;

    if (id === 'menu-search') {
      state.searchQuery = el.value;
      render({ preserveScroll: true });
      return;
    }

    if (id === 'product-note' && state.ui.productDraft) {
      state.ui.productDraft.note = el.value;
      const counter = el.closest('.field')?.querySelector('.field__optional');
      if (counter) counter.textContent = `${el.value.length}/140`;
      return;
    }

    if (id === 'coupon-input') {
      state.couponCode = el.value.toUpperCase();
      return;
    }

    if (id === 'addr-cep') {
      el.value = maskCEP(el.value);
      clearInlineFieldError(el, 'cep');
      const match = CEP_LOOKUP[el.value];
      const fb = document.getElementById('cep-feedback');
      if (match) {
        const streetEl = document.getElementById('addr-street');
        const neighEl = document.getElementById('addr-neighborhood');
        if (streetEl) {
          streetEl.value = match.street;
          clearInlineFieldError(streetEl, 'street');
        }
        if (neighEl) {
          neighEl.value = match.neighborhood;
          clearInlineFieldError(neighEl, 'neighborhood');
        }
        if (fb) fb.textContent = `${match.neighborhood} · ${match.distanceKm.toFixed(1).replace('.', ',')} km · Entrega ${formatBRL(match.fee)} (${match.eta})`;
      }
      return;
    }

    if (id === 'addr-street') {
      clearInlineFieldError(el, 'street');
      return;
    }

    if (id === 'addr-number') {
      clearInlineFieldError(el, 'number');
      return;
    }

    if (id === 'addr-neighborhood') {
      clearInlineFieldError(el, 'neighborhood');
      return;
    }

    if (id === 'guest-name') {
      state.user.name = el.value;
      clearInlineFieldError(el, 'guestName');
      return;
    }

    if (id === 'guest-phone') {
      el.value = maskPhone(el.value);
      state.user.phone = el.value;
      clearInlineFieldError(el, 'guestPhone');
      return;
    }

    if (id === 'card-number') {
      el.value = maskCardNumber(el.value);
      state.payment.cardNumber = el.value;
      clearInlineFieldError(el, 'cardNumber');
      return;
    }

    if (id === 'card-name') {
      state.payment.cardName = el.value.toUpperCase();
      clearInlineFieldError(el, 'cardName');
      return;
    }

    if (id === 'card-expiry') {
      el.value = maskCardExpiry(el.value);
      state.payment.cardExpiry = el.value;
      clearInlineFieldError(el, 'cardExpiry');
      return;
    }

    if (id === 'card-cvv') {
      el.value = el.value.replace(/\D/g, '').slice(0, 4);
      state.payment.cardCvv = el.value;
      clearInlineFieldError(el, 'cardCvv');
      return;
    }

    if (id === 'change-for') {
      state.payment.changeFor = el.value;
      clearInlineFieldError(el, 'changeFor');
    }
  });

  // Submissão de formulários
  appRoot.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'new-address-form') {
      handleAddressSubmit(e.target);
      return;
    }
    if (e.target.id === 'login-form') {
      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '').trim() || 'Visitante';
      const contact = String(fd.get('contact') || '').trim();
      if (contact.length < 5) {
        state.ui.errors.login = 'Informe um celular com DDD ou e-mail válido.';
        render({ preserveScroll: true });
        return;
      }
      const isEmail = contact.includes('@');
      state.user = {
        loggedIn: true,
        name,
        phone: isEmail ? '(31) 99214-3300' : contact,
        email: isEmail ? contact : ''
      };
      state.ui.modal = null;
      state.ui.errors = {};
      saveState(state);
      if (state.screen === 'splash') state.screen = 'home';
      render();
      showToast(`Bem-vindo de volta, ${name.split(' ')[0]}!`);
    }
  });

  // Tecla Esc fecha modais
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.ui.modal) {
      state.ui.modal = null;
      render({ preserveScroll: true });
    }
  });
}

function clearInlineFieldError(el, key) {
  if (key && state.ui.errors[key]) {
    delete state.ui.errors[key];
  }
  const field = el.closest('.field');
  if (!field) return;
  field.classList.remove('has-error');
  const errEl = field.querySelector('.field__error');
  if (errEl) errEl.remove();
}

function triggerSkeletonSimulation() {
  clearTimeout(loadingTimer);
  state.ui.loadingMenu = true;
  render();
  loadingTimer = setTimeout(() => {
    state.ui.loadingMenu = false;
    render();
  }, 1100);
}

/* ---------- Barra externa do protótipo (Desktop/Tablet) ---------- */
function bindToolbarEvents() {
  if (!toolbarEl) return;
  toolbarEl.addEventListener('click', (e) => {
    const vpBtn = e.target.closest('[data-viewport-btn]');
    if (vpBtn) {
      state.ui.viewport = vpBtn.dataset.viewportBtn;
      if (deviceFrame) deviceFrame.dataset.viewport = state.ui.viewport;
      updateToolbarState();
      return;
    }

    const protoBtn = e.target.closest('[data-proto]');
    if (!protoBtn) return;
    const action = protoBtn.dataset.proto;

    if (action === 'offline') {
      const next = !state.ui.offline;
      setOffline(next);
      if (next) navigate('offline');
    } else if (action === 'skeleton') {
      navigate('home');
      triggerSkeletonSimulation();
    } else if (action === 'reset') {
      resetPersistedState();
      clearInterval(trackingTimer);
      state = createInitialState();
      applyPreferences();
      render();
      showToast('Protótipo reiniciado.');
    }
  });
}

init();
