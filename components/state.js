// Estado da aplicação com persistência em localStorage e utilitários de cálculo

import {
  INITIAL_ADDRESSES,
  PAST_ORDERS,
  COUPONS,
  MENU_ITEMS,
  RESTAURANT
} from '../data/menu.js';

const STORAGE_KEY = 'tacho_delivery_state_v1';

export function createInitialState() {
  return {
    screen: 'splash',
    history: [],
    activeCategory: 'pratos',
    searchQuery: '',
    activeFilters: [],
    cart: [],
    couponCode: '',
    addresses: structuredClone(INITIAL_ADDRESSES),
    selectedAddressId: INITIAL_ADDRESSES[0].id,
    addressReturnTo: 'home',
    showNewAddressForm: false,
    user: {
      loggedIn: false,
      name: '',
      phone: '',
      email: ''
    },
    payment: {
      method: 'pix', // 'pix' | 'card' | 'delivery'
      cardMode: 'saved', // 'saved' | 'new'
      cardNumber: '',
      cardName: '',
      cardExpiry: '',
      cardCvv: '',
      deliveryType: 'card_machine', // 'card_machine' | 'cash'
      changeFor: '',
      noChangeNeeded: false
    },
    activeOrder: null,
    pastOrders: structuredClone(PAST_ORDERS),
    fidelityCount: RESTAURANT.fidelity.current,
    prefs: {
      reducedMotion: false,
      largeText: false
    },
    ui: {
      viewport: '390x844',
      offline: false,
      loadingMenu: false,
      submittingOrder: false,
      trackingPaused: false,
      modal: null, // 'login' | 'support' | null
      productDraft: null,
      lastRemoved: null,
      toast: null,
      errors: {}
    }
  };
}

export function loadState() {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return {
      ...base,
      cart: Array.isArray(saved.cart) ? saved.cart : base.cart,
      couponCode: typeof saved.couponCode === 'string' ? saved.couponCode : '',
      addresses: Array.isArray(saved.addresses) && saved.addresses.length ? saved.addresses : base.addresses,
      selectedAddressId: saved.selectedAddressId || base.selectedAddressId,
      user: saved.user ? { ...base.user, ...saved.user } : base.user,
      activeOrder: saved.activeOrder || null,
      pastOrders: Array.isArray(saved.pastOrders) ? saved.pastOrders : base.pastOrders,
      fidelityCount: typeof saved.fidelityCount === 'number' ? saved.fidelityCount : base.fidelityCount,
      prefs: saved.prefs ? { ...base.prefs, ...saved.prefs } : base.prefs
    };
  } catch {
    return base;
  }
}

export function saveState(state) {
  try {
    const payload = {
      cart: state.cart,
      couponCode: state.couponCode,
      addresses: state.addresses,
      selectedAddressId: state.selectedAddressId,
      user: state.user,
      activeOrder: state.activeOrder,
      pastOrders: state.pastOrders,
      fidelityCount: state.fidelityCount,
      prefs: state.prefs
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Armazenamento indisponível em modo privado restrito
  }
}

export function resetPersistedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

export function getSelectedAddress(state) {
  return state.addresses.find((a) => a.id === state.selectedAddressId) || state.addresses[0];
}

export function getProductById(id) {
  return MENU_ITEMS.find((item) => item.id === id) || null;
}

export function getCartCount(state) {
  return state.cart.reduce((sum, line) => sum + line.qty, 0);
}

export function getCartTotals(state) {
  const subtotal = state.cart.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  const address = getSelectedAddress(state);
  const baseDeliveryFee = state.cart.length > 0 ? address.fee : 0;

  let discount = 0;
  let deliveryFee = baseDeliveryFee;
  let couponInfo = null;

  if (state.couponCode && COUPONS[state.couponCode]) {
    const c = COUPONS[state.couponCode];
    if (subtotal >= c.minSubtotal) {
      couponInfo = c;
      if (c.type === 'fixed') {
        discount = Math.min(c.value, subtotal);
      } else if (c.type === 'free_shipping') {
        discount = baseDeliveryFee;
        deliveryFee = 0;
      }
    }
  }

  const total = Math.max(0, subtotal - (couponInfo?.type === 'fixed' ? discount : 0) + deliveryFee);

  return {
    subtotal,
    baseDeliveryFee,
    deliveryFee,
    discount,
    couponInfo,
    total
  };
}

export function computeDraftUnitPrice(product, draft) {
  let price = product.price;
  for (const group of product.requiredGroups || []) {
    const chosenId = draft.selectedOptions[group.id];
    const opt = group.options.find((o) => o.id === chosenId);
    if (opt) price += opt.price;
  }
  for (const addonId of draft.selectedAddons) {
    const ad = (product.addons || []).find((a) => a.id === addonId);
    if (ad) price += ad.price;
  }
  return Math.max(0, price);
}

export function buildCustomizationSummary(product, draft) {
  const parts = [];
  for (const group of product.requiredGroups || []) {
    const chosenId = draft.selectedOptions[group.id];
    const opt = group.options.find((o) => o.id === chosenId);
    if (opt) parts.push(opt.label);
  }
  for (const addonId of draft.selectedAddons) {
    const ad = (product.addons || []).find((a) => a.id === addonId);
    if (ad) parts.push(`+ ${ad.label}`);
  }
  return parts;
}
