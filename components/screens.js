// Renderizadores de todas as telas e folhas (bottom sheets) do protótipo Tacho

import {
  RESTAURANT,
  CATEGORIES,
  FILTERS,
  MENU_ITEMS,
  COUPONS
} from '../data/menu.js';
import { icon, logoMark } from './icons.js';
import {
  formatBRL,
  esc,
  badge,
  alertBox,
  dishBadgeMarkup,
  dishRowCard,
  menuSkeletons,
  emptyState,
  topBar
} from './ui.js';
import {
  getSelectedAddress,
  getProductById,
  getCartCount,
  getCartTotals,
  computeDraftUnitPrice
} from './state.js';

export function renderScreen(state) {
  switch (state.screen) {
    case 'splash':
      return renderSplash(state);
    case 'home':
      return renderHome(state);
    case 'product':
      return renderProduct(state);
    case 'cart':
      return renderCart(state);
    case 'address':
      return renderAddress(state);
    case 'checkout':
      return renderCheckout(state);
    case 'confirmation':
      return renderConfirmation(state);
    case 'tracking':
      return renderTracking(state);
    case 'orders':
      return renderOrders(state);
    case 'account':
      return renderAccount(state);
    case 'offline':
      return renderOfflineScreen(state);
    default:
      return renderHome(state);
  }
}

/* =========================================================
 * TELA 1: ENTRADA LEVE / SPLASH
 * ========================================================= */
function renderSplash(state) {
  return `
    <div class="screen splash">
      <header class="splash__top">
        <div class="brand-lockup">
          ${logoMark(32)}
          <span class="brand-lockup__word">tacho</span>
        </div>
        ${badge('Santa Tereza, BH', 'neutral', 'map-pin')}
      </header>

      <div class="splash__mosaic" aria-hidden="true">
        <img class="splash__photo-main food-photo" src="assets/images/feijao-tropeiro.jpg" alt="">
        <div class="splash__photo-stack">
          <img class="splash__photo-small food-photo" src="assets/images/pao-de-queijo.jpg" alt="">
          <img class="splash__photo-small food-photo" src="assets/images/doce-leite-queijo.jpg" alt="">
        </div>
      </div>

      <section class="splash__copy">
        <div class="splash__eyebrow">
          ${icon('clock', { size: 15 })}
          <span>${esc(RESTAURANT.hoursLabel)}</span>
        </div>
        <h1 class="splash__title">Comida mineira feita na hora, do fogão para a sua mesa.</h1>
        <p class="splash__desc">
          Escolha os acompanhamentos sem pressa, veja a taxa de entrega antes de fechar e acompanhe cada etapa do preparo.
        </p>

        <div class="splash__points">
          <div class="splash__point">
            ${icon('check-circle', { size: 16 })}
            <span>Pedido direto para a cozinha, sem erro de anotação</span>
          </div>
          <div class="splash__point">
            ${icon('check-circle', { size: 16 })}
            <span>Prazo e frete calculados pelo seu endereço</span>
          </div>
          <div class="splash__point">
            ${icon('check-circle', { size: 16 })}
            <span>Sem cadastro obrigatório para olhar ou montar a sacola</span>
          </div>
        </div>
      </section>

      <div class="splash__actions">
        <button type="button" class="btn btn--primary btn--block" data-action="enter-guest">
          <span>Ver cardápio como visitante</span>
          ${icon('chevron-right', { size: 18 })}
        </button>
        <button type="button" class="btn btn--secondary btn--block" data-action="open-login">
          ${icon('user', { size: 18 })}
          <span>${state.user.loggedIn ? `Continuar como ${esc(state.user.name)}` : 'Já peço no Tacho · Entrar'}</span>
        </button>
      </div>
    </div>`;
}

/* =========================================================
 * TELA 2: INÍCIO / CARDÁPIO
 * ========================================================= */
function renderHome(state) {
  const address = getSelectedAddress(state);
  const cartCount = getCartCount(state);
  const hasQuery = state.searchQuery.trim().length > 0;
  const hasFilters = state.activeFilters.length > 0;
  const isFiltering = hasQuery || hasFilters;

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (hasQuery) {
      const q = state.searchQuery.trim().toLowerCase();
      const hay = `${item.name} ${item.shortDesc} ${item.description} ${item.allergens.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (hasFilters) {
      for (const f of state.activeFilters) {
        if (!item.tags.includes(f)) return false;
      }
    }
    return true;
  });

  const featured = MENU_ITEMS.find((i) => i.featured) || MENU_ITEMS[0];

  let bodyHtml = '';
  if (state.ui.loadingMenu) {
    bodyHtml = menuSkeletons();
  } else if (isFiltering) {
    if (filteredItems.length === 0) {
      bodyHtml = emptyState({
        title: 'Nada encontrado por aqui',
        description: `Não achamos nenhum prato para "${state.searchQuery.trim() || 'os filtros escolhidos'}". Tente limpar os filtros ou buscar por outro ingrediente.`,
        ctaLabel: 'Limpar busca e filtros',
        ctaAction: 'clear-search-filters',
        extraHtml: `
          <div style="margin-top:8px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
            <button type="button" class="chip" data-action="quick-search" data-term="Tropeiro">Feijão tropeiro</button>
            <button type="button" class="chip" data-action="quick-search" data-term="Queijo">Pão de queijo</button>
            <button type="button" class="chip" data-action="quick-search" data-term="Quiabo">Frango com quiabo</button>
          </div>`
      });
    } else {
      bodyHtml = `
        <section class="menu-section" aria-label="Resultados da busca">
          <div class="menu-section__head">
            <h2 class="menu-section__title">Resultados</h2>
            <span class="menu-section__count tabular">${filteredItems.length} ${filteredItems.length === 1 ? 'item' : 'itens'}</span>
          </div>
          <div class="dish-list">
            ${filteredItems.map(dishRowCard).join('')}
          </div>
        </section>`;
    }
  } else {
    const activeCat = CATEGORIES.find((c) => c.id === state.activeCategory) || CATEGORIES[0];
    const activeItems = MENU_ITEMS.filter((i) => i.category === activeCat.id);
    const otherCats = CATEGORIES.filter((c) => c.id !== activeCat.id);

    bodyHtml = `
      <!-- Clube do Tacho (fidelidade) -->
      <section class="fidelity-strip" aria-label="Fidelidade Clube do Tacho">
        <div class="fidelity-strip__info">
          <div class="fidelity-strip__title">
            ${icon('award', { size: 16 })}
            <span>Clube do Tacho · ${state.fidelityCount} de ${RESTAURANT.fidelity.goal} selos</span>
          </div>
          <p class="fidelity-strip__sub">No 6º pedido: pão de queijo da Canastra por nossa conta.</p>
        </div>
        <div class="fidelity-dots" aria-hidden="true">
          ${Array.from({ length: RESTAURANT.fidelity.goal }, (_, idx) =>
            `<span class="fidelity-dot ${idx < state.fidelityCount ? 'is-filled' : ''}"></span>`
          ).join('')}
        </div>
      </section>

      <!-- Destaque do dia -->
      <button type="button" class="featured-card" data-action="open-product" data-id="${featured.id}">
        <div class="featured-card__media">
          <img class="featured-card__img food-photo" src="${featured.image}" alt="${esc(featured.imageAlt)}">
          <span class="featured-card__tag">${esc(featured.featuredTag)} · Terça</span>
        </div>
        <div class="featured-card__body">
          <div class="featured-card__top">
            <h2 class="featured-card__title">${esc(featured.name)}</h2>
            <span class="featured-card__price tabular">${formatBRL(featured.price)}</span>
          </div>
          <p class="featured-card__desc">${esc(featured.shortDesc)}</p>
          <div class="featured-card__meta">
            <span>${esc(featured.weight)} · ${esc(featured.prepTime)}</span>
            <span style="color:var(--accent-ink);font-weight:600">Personalizar →</span>
          </div>
        </div>
      </button>

      <!-- Abas de categoria -->
      <div class="cat-tabs-wrap">
        <div class="cat-tabs" role="tablist" aria-label="Categorias do cardápio">
          ${CATEGORIES.map((cat) => `
            <button
              type="button"
              role="tab"
              aria-selected="${cat.id === state.activeCategory}"
              class="cat-tab ${cat.id === state.activeCategory ? 'is-active' : ''}"
              data-action="select-category"
              data-category="${cat.id}">
              ${esc(cat.label)}
            </button>`).join('')}
        </div>
      </div>

      <!-- Categoria ativa -->
      <section class="menu-section" aria-label="${esc(activeCat.label)}">
        <div class="menu-section__head">
          <h2 class="menu-section__title">${esc(activeCat.label)}</h2>
          <span class="menu-section__count tabular">${activeItems.length} ${activeItems.length === 1 ? 'opção' : 'opções'}</span>
        </div>
        <div class="dish-list">
          ${activeItems.map(dishRowCard).join('')}
        </div>
      </section>

      <!-- Demais categorias em sequência -->
      ${otherCats.map((cat) => {
        const items = MENU_ITEMS.filter((i) => i.category === cat.id);
        return `
          <section class="menu-section" aria-label="${esc(cat.label)}">
            <div class="menu-section__head">
              <h2 class="menu-section__title">${esc(cat.label)}</h2>
              <span class="menu-section__count tabular">${items.length} ${items.length === 1 ? 'opção' : 'opções'}</span>
            </div>
            <div class="dish-list">
              ${items.map(dishRowCard).join('')}
            </div>
          </section>`;
      }).join('')}
    `;
  }

  return `
    <div class="screen ${cartCount > 0 ? 'screen--with-cart-bar' : 'screen--with-nav'}">
      <header class="home-header">
        <button type="button" class="address-trigger" data-action="open-address" data-return="home" aria-label="Alterar endereço de entrega">
          <span class="address-trigger__pin">${icon('map-pin', { size: 18 })}</span>
          <span class="address-trigger__text">
            <span class="address-trigger__label">
              <span>Entregar em · ${esc(address.eta)} · ${formatBRL(address.fee)}</span>
              ${icon('chevron-down', { size: 14 })}
            </span>
            <span class="address-trigger__street">${esc(address.street)}, ${esc(address.number)} · ${esc(address.neighborhood)}</span>
          </span>
        </button>

        ${state.activeOrder && state.activeOrder.stage < 3
          ? `<button type="button" class="btn btn--subtle btn--sm" style="flex-shrink:0" data-action="navigate" data-screen="tracking" aria-label="Acompanhar pedido ativo">
              ${icon('bike', { size: 16 })}
              <span>#${state.activeOrder.id}</span>
            </button>`
          : `<div class="brand-lockup" style="flex-shrink:0" aria-label="Tacho">${logoMark(24)}</div>`}
      </header>

      <div class="kitchen-note" role="note">
        <span><strong>Aberto agora</strong> · fechamos às 22h30</span>
        <span style="white-space:nowrap;color:var(--ink-3)">Santa Tereza</span>
      </div>

      <div class="search-wrap">
        <div class="search-box">
          <span class="search-box__icon">${icon('search', { size: 18 })}</span>
          <label for="menu-search" class="sr-only">Buscar prato ou ingrediente</label>
          <input
            id="menu-search"
            type="search"
            class="search-box__input"
            placeholder="Buscar prato ou ingrediente..."
            value="${esc(state.searchQuery)}"
            autocomplete="off"
          >
          ${hasQuery ? `
            <button type="button" class="search-box__clear" data-action="clear-search" aria-label="Limpar busca">
              ${icon('x', { size: 18 })}
            </button>` : ''}
        </div>
      </div>

      <div class="scroll-row" role="group" aria-label="Filtros rápidos">
        ${FILTERS.map((f) => {
          const active = state.activeFilters.includes(f.id);
          return `
            <button
              type="button"
              class="chip ${active ? 'is-active' : ''}"
              aria-pressed="${active}"
              data-action="toggle-filter"
              data-filter="${f.id}">
              ${icon(active ? 'check' : f.icon, { size: 15 })}
              <span>${esc(f.label)}</span>
            </button>`;
        }).join('')}
      </div>

      ${bodyHtml}
    </div>`;
}

/* =========================================================
 * TELA 3: DETALHES DO PRODUTO
 * ========================================================= */
function renderProduct(state) {
  const draft = state.ui.productDraft;
  const product = draft ? getProductById(draft.productId) : null;
  if (!product || !draft) return renderHome(state);

  const unitPrice = computeDraftUnitPrice(product, draft);
  const totalPrice = unitPrice * draft.qty;
  const missingGroupIds = draft.missingGroupIds || [];

  return `
    <div class="screen screen--with-footer">
      <div class="product-hero">
        <img class="product-hero__img food-photo" src="${product.image}" alt="${esc(product.imageAlt)}">
        <button type="button" class="product-hero__back" data-action="go-back" aria-label="Voltar ao cardápio">
          ${icon('arrow-left', { size: 22 })}
        </button>
      </div>

      <div class="product-body">
        <div class="product-head">
          ${product.badges.length ? `<div class="dish-row__badges">${product.badges.map(dishBadgeMarkup).join('')}</div>` : ''}
          <h1 class="product-head__title">${esc(product.name)}</h1>
          <div class="product-head__meta">
            <span class="product-head__price tabular">${formatBRL(product.price)}</span>
            <span>· ${esc(product.weight)}</span>
            <span>· ${esc(product.prepTime)}</span>
          </div>
          <p class="product-head__desc">${esc(product.description)}</p>
          ${product.allergens.length ? `
            <div class="allergen-row" aria-label="Informações nutricionais e alergênicos">
              ${product.allergens.map((a) => badge(a, a.includes('Sem') || a.includes('vegetal') ? 'olive' : 'neutral')).join('')}
            </div>` : ''}
        </div>

        ${(product.requiredGroups || []).map((group) => {
          const chosen = draft.selectedOptions[group.id];
          const isMissing = missingGroupIds.includes(group.id);
          return `
            <fieldset class="option-group ${isMissing ? 'has-error' : ''}" id="group-${group.id}">
              <div class="option-group__head">
                <legend class="option-group__title">${esc(group.title)}</legend>
                ${chosen
                  ? badge('Concluído', 'success', 'check')
                  : badge('Obrigatório', isMissing ? 'error' : 'warn')}
              </div>
              <span style="font-size:0.8125rem;color:var(--ink-3);margin-top:-4px;margin-bottom:4px">Escolha 1 opção</span>
              ${isMissing ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>Escolha uma opção para adicionar o prato.</span></div>` : ''}
              ${group.options.map((opt) => {
                const checked = chosen === opt.id;
                const priceTag = opt.price > 0
                  ? `+ ${formatBRL(opt.price)}`
                  : opt.price < 0
                    ? `− ${formatBRL(Math.abs(opt.price))}`
                    : 'Incluso';
                return `
                  <label class="option-row ${checked ? 'is-checked' : ''}">
                    <span class="option-row__left">
                      <input
                        class="option-row__input"
                        type="radio"
                        name="req-${group.id}"
                        value="${opt.id}"
                        data-action="select-required"
                        data-group="${group.id}"
                        ${checked ? 'checked' : ''}
                      >
                      <span class="option-row__label">${esc(opt.label)}</span>
                    </span>
                    <span class="option-row__price tabular">${priceTag}</span>
                  </label>`;
              }).join('')}
            </fieldset>`;
        }).join('')}

        ${(product.addons || []).length ? `
          <fieldset class="option-group">
            <div class="option-group__head">
              <legend class="option-group__title">Turbine seu prato</legend>
              ${badge('Opcional', 'neutral')}
            </div>
            ${product.addons.map((ad) => {
              const checked = draft.selectedAddons.includes(ad.id);
              return `
                <label class="option-row ${checked ? 'is-checked' : ''}">
                  <span class="option-row__left">
                    <input
                      class="option-row__input"
                      type="checkbox"
                      value="${ad.id}"
                      data-action="toggle-addon"
                      ${checked ? 'checked' : ''}
                    >
                    <span class="option-row__label">${esc(ad.label)}</span>
                  </span>
                  <span class="option-row__price tabular">+ ${formatBRL(ad.price)}</span>
                </label>`;
            }).join('')}
          </fieldset>` : ''}

        <div class="option-group">
          <div class="field">
            <label for="product-note" class="field__label">
              <span>Observações para a cozinha</span>
              <span class="field__optional tabular">${draft.note.length}/140</span>
            </label>
            <textarea
              id="product-note"
              class="textarea"
              maxlength="140"
              placeholder="Ex.: sem cebola na farofa, mandar talheres descartáveis..."
            >${esc(draft.note)}</textarea>
          </div>
        </div>
      </div>
    </div>

    <div class="sticky-footer">
      <div class="stepper" role="group" aria-label="Quantidade">
        <button type="button" class="stepper__btn" data-action="draft-qty" data-delta="-1" ${draft.qty <= 1 ? 'disabled' : ''} aria-label="Diminuir quantidade">
          ${icon('minus', { size: 18 })}
        </button>
        <span class="stepper__val tabular" aria-live="polite">${draft.qty}</span>
        <button type="button" class="stepper__btn" data-action="draft-qty" data-delta="1" aria-label="Aumentar quantidade">
          ${icon('plus', { size: 18 })}
        </button>
      </div>
      <button type="button" class="btn btn--primary" style="flex:1" data-action="commit-draft">
        <span class="tabular">${draft.editLineId ? 'Salvar' : 'Adicionar'} · ${formatBRL(totalPrice)}</span>
      </button>
    </div>`;
}

/* =========================================================
 * TELA 4: SACOLA / CARRINHO
 * ========================================================= */
function renderCart(state) {
  const address = getSelectedAddress(state);
  const totals = getCartTotals(state);
  const couponError = state.ui.errors.coupon;

  if (state.cart.length === 0) {
    return `
      <div class="screen screen--with-nav">
        ${topBar('Sua sacola', 'go-home')}
        ${emptyState({
          title: 'Sua sacola ainda está vazia',
          description: 'Que tal um feijão tropeiro quentinho ou uma porção de pão de queijo da Canastra?',
          ctaLabel: 'Explorar o cardápio',
          ctaAction: 'go-home'
        })}
      </div>`;
  }

  // Sugestões rápidas que ainda não estão na sacola
  const inCartIds = new Set(state.cart.map((l) => l.productId));
  const upsells = ['pao-de-queijo', 'mate-casa', 'doce-leite-queijo']
    .filter((id) => !inCartIds.has(id))
    .slice(0, 2)
    .map(getProductById)
    .filter(Boolean);

  return `
    <div class="screen screen--with-footer">
      ${topBar('Sua sacola', 'go-home', `<button type="button" class="btn btn--ghost btn--sm" data-action="clear-cart">Limpar</button>`)}

      <div class="page-pad">
        <!-- Endereço ativo -->
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div style="min-width:0;flex:1">
            <div style="font-size:0.75rem;color:var(--ink-3);font-weight:600">Entrega · ${esc(address.eta)} · ${address.distanceKm.toFixed(1).replace('.', ',')} km</div>
            <div style="font-weight:700;font-size:0.9375rem">${esc(address.street)}, ${esc(address.number)}</div>
            <div style="font-size:0.8125rem;color:var(--ink-2)">${esc(address.neighborhood)}</div>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" style="flex-shrink:0" data-action="open-address" data-return="cart">Trocar</button>
        </div>

        <!-- Itens -->
        <div style="display:flex;flex-direction:column;gap:12px" aria-label="Itens na sacola">
          ${state.cart.map((line) => `
            <article class="cart-item">
              <div class="cart-item__top">
                <img class="cart-item__img food-photo" src="${line.image}" alt="${esc(line.name)}">
                <div class="cart-item__info">
                  <div class="cart-item__name">${esc(line.name)}</div>
                  ${line.summary.length ? `<div class="cart-item__custom">${esc(line.summary.join(' · '))}</div>` : ''}
                  ${line.note ? `<div class="cart-item__note">Obs.: "${esc(line.note)}"</div>` : ''}
                </div>
              </div>
              <div class="cart-item__bottom">
                <div class="cart-item__actions">
                  <div class="stepper stepper--compact" role="group" aria-label="Quantidade de ${esc(line.name)}">
                    <button type="button" class="stepper__btn" data-action="cart-qty" data-line="${line.lineId}" data-delta="-1" aria-label="${line.qty === 1 ? 'Remover item' : 'Diminuir quantidade'}">
                      ${icon(line.qty === 1 ? 'trash' : 'minus', { size: 16 })}
                    </button>
                    <span class="stepper__val tabular">${line.qty}</span>
                    <button type="button" class="stepper__btn" data-action="cart-qty" data-line="${line.lineId}" data-delta="1" aria-label="Aumentar quantidade">
                      ${icon('plus', { size: 16 })}
                    </button>
                  </div>
                  <button type="button" class="btn btn--ghost btn--sm" data-action="edit-cart-line" data-line="${line.lineId}">
                    ${icon('edit', { size: 15 })}
                    <span>Editar</span>
                  </button>
                </div>
                <span class="cart-item__price tabular">${formatBRL(line.unitPrice * line.qty)}</span>
              </div>
            </article>`).join('')}
        </div>

        <button type="button" class="btn btn--secondary btn--block" data-action="go-home">
          ${icon('plus', { size: 18 })}
          <span>Adicionar mais itens</span>
        </button>

        ${upsells.length ? `
          <section aria-label="Sugestões para acompanhar">
            <h2 style="font-size:1rem;margin-bottom:8px">Vai uma quitanda ou bebida?</h2>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${upsells.map((u) => `
                <div class="upsell-card">
                  <img class="upsell-card__img food-photo" src="${u.image}" alt="${esc(u.imageAlt)}">
                  <div class="upsell-card__info">
                    <div class="upsell-card__name">${esc(u.name)}</div>
                    <div class="upsell-card__price tabular">${formatBRL(u.price)}</div>
                  </div>
                  <button type="button" class="btn btn--subtle btn--sm" data-action="open-product" data-id="${u.id}">Ver</button>
                </div>`).join('')}
            </div>
          </section>` : ''}

        <!-- Cupom -->
        <section class="card" aria-label="Cupom de desconto">
          <div class="field ${couponError ? 'has-error' : ''}">
            <label for="coupon-input" class="field__label">
              <span>Cupom de desconto</span>
              <span class="field__optional">Opcional</span>
            </label>
            ${totals.couponInfo ? `
              <div class="alert alert--success" style="padding:10px 12px">
                ${icon('tag', { size: 17 })}
                <div class="alert__body">
                  <strong>${esc(totals.couponInfo.code)} aplicado</strong>
                  <div style="font-size:0.8125rem">${esc(totals.couponInfo.description)}</div>
                </div>
                <button type="button" class="btn--icon" data-action="remove-coupon" aria-label="Remover cupom" style="width:36px;height:36px;min-width:36px">
                  ${icon('x', { size: 16 })}
                </button>
              </div>` : `
              <div class="coupon-row">
                <input id="coupon-input" class="input" type="text" placeholder="Ex.: MINEIRO10" value="${esc(state.couponCode)}" autocomplete="off">
                <button type="button" class="btn btn--secondary" data-action="apply-coupon">Aplicar</button>
              </div>
              ${couponError
                ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(couponError)}</span></div>`
                : `<div class="field__hint">Cupons ativos: <strong>MINEIRO10</strong> (R$ 10 acima de R$ 50) ou <strong>PRIMEIRACOMPRA</strong> (frete grátis).</div>`}
            `}
          </div>
        </section>

        <!-- Resumo financeiro -->
        <section class="summary-box" aria-label="Resumo dos valores">
          <div class="summary-line">
            <span>Subtotal</span>
            <span class="tabular">${formatBRL(totals.subtotal)}</span>
          </div>
          <div class="summary-line">
            <span>Entrega (${address.distanceKm.toFixed(1).replace('.', ',')} km · ${esc(address.neighborhood)})</span>
            <span class="tabular">${totals.deliveryFee === 0 ? 'Grátis' : formatBRL(totals.deliveryFee)}</span>
          </div>
          ${totals.discount > 0 ? `
            <div class="summary-line summary-line--discount">
              <span>Desconto (${esc(totals.couponInfo.code)})</span>
              <span class="tabular">− ${formatBRL(totals.discount)}</span>
            </div>` : ''}
          <div class="summary-line summary-line--total">
            <span>Total</span>
            <span class="tabular">${formatBRL(totals.total)}</span>
          </div>
        </section>
      </div>
    </div>

    <div class="sticky-footer">
      <div style="display:flex;flex-direction:column;min-width:96px">
        <span style="font-size:0.75rem;color:var(--ink-3)">Total com entrega</span>
        <strong class="tabular" style="font-size:1.0625rem">${formatBRL(totals.total)}</strong>
      </div>
      <button type="button" class="btn btn--primary" style="flex:1" data-action="go-checkout">
        <span>Continuar</span>
        ${icon('chevron-right', { size: 18 })}
      </button>
    </div>`;
}

/* =========================================================
 * TELA 5: ENDEREÇO DE ENTREGA
 * ========================================================= */
function renderAddress(state) {
  const errs = state.ui.errors;

  return `
    <div class="screen ${state.showNewAddressForm ? '' : 'screen--with-footer'}">
      ${topBar('Endereço de entrega', 'address-back')}

      <div class="page-pad">
        <p style="font-size:0.875rem;color:var(--ink-2)">
          A taxa e o tempo estimado mudam conforme a distância a partir da nossa cozinha em Santa Tereza.
        </p>

        <div style="display:flex;flex-direction:column;gap:10px" role="radiogroup" aria-label="Endereços salvos">
          ${state.addresses.map((addr) => {
            const selected = addr.id === state.selectedAddressId;
            return `
              <button
                type="button"
                role="radio"
                aria-checked="${selected}"
                class="card card--interactive ${selected ? 'card--selected' : ''}"
                data-action="select-address"
                data-id="${addr.id}">
                <div class="address-card">
                  <span class="address-card__icon">${icon(addr.icon || 'map-pin', { size: 18 })}</span>
                  <div class="address-card__body">
                    <div class="address-card__title">
                      <span>${esc(addr.label)}</span>
                      ${selected ? badge('Em uso', 'terracotta', 'check') : ''}
                    </div>
                    <div class="address-card__line">${esc(addr.street)}, ${esc(addr.number)}${addr.complement ? ` · ${esc(addr.complement)}` : ''}</div>
                    <div class="address-card__line">${esc(addr.neighborhood)} · CEP ${esc(addr.cep)}</div>
                    ${addr.instructions ? `<div class="address-card__line" style="color:var(--ink-3)">Entregador: ${esc(addr.instructions)}</div>` : ''}
                    <div class="address-card__meta tabular">
                      <span>${addr.distanceKm.toFixed(1).replace('.', ',')} km · ${esc(addr.eta)} · Entrega ${formatBRL(addr.fee)}</span>
                    </div>
                  </div>
                </div>
              </button>`;
          }).join('')}
        </div>

        ${!state.showNewAddressForm ? `
          <button type="button" class="btn btn--secondary btn--block" data-action="toggle-new-address">
            ${icon('plus', { size: 18 })}
            <span>Cadastrar novo endereço</span>
          </button>` : `
          <form id="new-address-form" class="card" style="display:flex;flex-direction:column;gap:14px" novalidate>
            <div style="display:flex;align-items:center;justify-content:space-between">
              <h2 style="font-size:1.125rem">Novo endereço</h2>
              <button type="button" class="btn btn--ghost btn--sm" data-action="toggle-new-address">Cancelar</button>
            </div>

            <div class="field ${errs.cep ? 'has-error' : ''}">
              <label for="addr-cep" class="field__label">
                <span>CEP</span>
                <span class="field__optional">Ex.: 31015-020</span>
              </label>
              <input id="addr-cep" name="cep" class="input tabular" inputmode="numeric" maxlength="9" placeholder="00000-000" required>
              ${errs.cep ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.cep)}</span></div>` : '<span class="field__hint" id="cep-feedback">Preenchemos rua, bairro e taxa automaticamente.</span>'}
            </div>

            <div class="field ${errs.street ? 'has-error' : ''}">
              <label for="addr-street" class="field__label"><span>Rua / Avenida</span></label>
              <input id="addr-street" name="street" class="input" placeholder="Ex.: Rua Dores do Indaiá" required>
              ${errs.street ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.street)}</span></div>` : ''}
            </div>

            <div class="form-grid-2">
              <div class="field ${errs.number ? 'has-error' : ''}">
                <label for="addr-number" class="field__label"><span>Número</span></label>
                <input id="addr-number" name="number" class="input" placeholder="Ex.: 120" required>
                ${errs.number ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.number)}</span></div>` : ''}
              </div>
              <div class="field">
                <label for="addr-complement" class="field__label"><span>Complemento</span></label>
                <input id="addr-complement" name="complement" class="input" placeholder="Apto, bloco...">
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field ${errs.neighborhood ? 'has-error' : ''}">
                <label for="addr-neighborhood" class="field__label"><span>Bairro</span></label>
                <input id="addr-neighborhood" name="neighborhood" class="input" placeholder="Ex.: Floresta" required>
                ${errs.neighborhood ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.neighborhood)}</span></div>` : ''}
              </div>
              <div class="field">
                <label for="addr-label" class="field__label"><span>Salvar como</span></label>
                <input id="addr-label" name="label" class="input" placeholder="Ex.: Casa da mãe" value="Outro local">
              </div>
            </div>

            <div class="field">
              <label for="addr-reference" class="field__label">
                <span>Ponto de referência</span>
                <span class="field__optional">Opcional</span>
              </label>
              <input id="addr-reference" name="reference" class="input" placeholder="Ex.: Em frente à padaria">
            </div>

            <div class="field">
              <label for="addr-instructions" class="field__label"><span>Instruções para o entregador</span></label>
              <div class="chip-wrap" style="margin-bottom:4px">
                ${['Deixar na portaria', 'Tocar interfone', 'Ligar ao chegar'].map((txt) => `
                  <button type="button" class="chip chip--accent" data-action="fill-instruction" data-value="${esc(txt)}">${esc(txt)}</button>
                `).join('')}
              </div>
              <input id="addr-instructions" name="instructions" class="input" placeholder="Como o entregador deve te chamar?">
            </div>

            <button type="submit" class="btn btn--primary btn--block">Salvar e usar este endereço</button>
          </form>`}
      </div>
    </div>

    ${!state.showNewAddressForm ? `
      <div class="sticky-footer">
        <button type="button" class="btn btn--primary btn--block" data-action="address-back">
          <span>Usar endereço selecionado</span>
        </button>
      </div>` : ''}`;
}

/* =========================================================
 * TELA 6: PAGAMENTO E REVISÃO
 * ========================================================= */
function renderCheckout(state) {
  if (state.cart.length === 0) return renderCart(state);

  const address = getSelectedAddress(state);
  const totals = getCartTotals(state);
  const pay = state.payment;
  const errs = state.ui.errors;

  return `
    <div class="screen screen--with-footer">
      ${topBar('Pagamento e revisão', 'go-back')}

      <div class="page-pad">
        <!-- Dados rápidos de contato (visitante não precisa criar senha) -->
        <section class="card" style="display:flex;flex-direction:column;gap:12px" aria-label="Contato para entrega">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <h2 style="font-size:1.0625rem">Quem recebe</h2>
            ${state.user.loggedIn
              ? badge('Conta conectada', 'olive', 'check')
              : `<button type="button" class="btn btn--ghost btn--sm" style="white-space:nowrap;flex-shrink:0" data-action="open-login">Já tenho conta</button>`}
          </div>

          ${state.user.loggedIn ? `
            <div style="font-size:0.9375rem;color:var(--ink-2)">
              <strong style="color:var(--ink)">${esc(state.user.name)}</strong> · ${esc(state.user.phone)}
            </div>` : `
            <p style="font-size:0.8125rem;color:var(--ink-2)">
              Só precisamos do seu nome e celular caso o entregador precise falar com você. Sem criar senha.
            </p>
            <div class="field ${errs.guestName ? 'has-error' : ''}">
              <label for="guest-name" class="field__label"><span>Seu nome</span></label>
              <input id="guest-name" class="input" type="text" placeholder="Ex.: Mariana Souza" value="${esc(state.user.name)}" autocomplete="name">
              ${errs.guestName ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.guestName)}</span></div>` : ''}
            </div>
            <div class="field ${errs.guestPhone ? 'has-error' : ''}">
              <label for="guest-phone" class="field__label"><span>Celular / WhatsApp</span></label>
              <input id="guest-phone" class="input tabular" type="tel" inputmode="tel" maxlength="15" placeholder="(31) 99999-9999" value="${esc(state.user.phone)}" autocomplete="tel">
              ${errs.guestPhone ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.guestPhone)}</span></div>` : ''}
            </div>`}
        </section>

        <!-- Endereço resumido -->
        <section class="card" style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px" aria-label="Endereço selecionado">
          <div style="min-width:0">
            <div style="font-size:0.75rem;color:var(--ink-3);font-weight:600">Entregar em · Previsão ${esc(address.eta)}</div>
            <div style="font-weight:700;font-size:0.9375rem;margin-top:2px">${esc(address.street)}, ${esc(address.number)}</div>
            <div style="font-size:0.875rem;color:var(--ink-2)">${esc(address.neighborhood)}${address.complement ? ` · ${esc(address.complement)}` : ''}</div>
            ${address.instructions ? `<div style="font-size:0.8125rem;color:var(--ink-3);margin-top:3px">Instrução: ${esc(address.instructions)}</div>` : ''}
          </div>
          <button type="button" class="btn btn--ghost btn--sm" data-action="open-address" data-return="checkout">Alterar</button>
        </section>

        <!-- Formas de pagamento -->
        <section style="display:flex;flex-direction:column;gap:10px" role="radiogroup" aria-label="Forma de pagamento">
          <h2 style="font-size:1.125rem">Como prefere pagar?</h2>

          <!-- Pix -->
          <div class="card ${pay.method === 'pix' ? 'card--selected' : ''}">
            <label class="pay-option">
              <input class="option-row__input" type="radio" name="pay-method" value="pix" data-action="select-payment" ${pay.method === 'pix' ? 'checked' : ''} style="margin-top:10px">
              <span class="pay-option__icon">${icon('qr-code', { size: 20 })}</span>
              <div class="pay-option__body">
                <div class="pay-option__title">Pix <span class="badge badge--olive" style="margin-left:4px">Mais rápido</span></div>
                <div class="pay-option__sub">Código copia e cola gerado na confirmação. Aprovação imediata.</div>
              </div>
            </label>
          </div>

          <!-- Cartão -->
          <div class="card ${pay.method === 'card' ? 'card--selected' : ''}">
            <label class="pay-option">
              <input class="option-row__input" type="radio" name="pay-method" value="card" data-action="select-payment" ${pay.method === 'card' ? 'checked' : ''} style="margin-top:10px">
              <span class="pay-option__icon">${icon('credit-card', { size: 20 })}</span>
              <div class="pay-option__body">
                <div class="pay-option__title">Cartão pelo app</div>
                <div class="pay-option__sub">Crédito ou débito sem maquininha na porta.</div>
              </div>
            </label>
            ${pay.method === 'card' ? `
              <div class="pay-subpanel">
                <div class="chip-wrap">
                  <button type="button" class="chip chip--accent ${pay.cardMode === 'saved' ? 'is-active' : ''}" data-action="card-mode" data-mode="saved">Visa •••• 4829</button>
                  <button type="button" class="chip chip--accent ${pay.cardMode === 'new' ? 'is-active' : ''}" data-action="card-mode" data-mode="new">Outro cartão</button>
                </div>
                ${pay.cardMode === 'new' ? `
                  <div class="field ${errs.cardNumber ? 'has-error' : ''}">
                    <label for="card-number" class="field__label"><span>Número do cartão</span></label>
                    <input id="card-number" class="input tabular" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000" value="${esc(pay.cardNumber)}">
                    ${errs.cardNumber ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.cardNumber)}</span></div>` : ''}
                  </div>
                  <div class="field ${errs.cardName ? 'has-error' : ''}">
                    <label for="card-name" class="field__label"><span>Nome impresso no cartão</span></label>
                    <input id="card-name" class="input" placeholder="MARIANA A SOUZA" value="${esc(pay.cardName)}">
                    ${errs.cardName ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.cardName)}</span></div>` : ''}
                  </div>
                  <div class="form-grid-2">
                    <div class="field ${errs.cardExpiry ? 'has-error' : ''}">
                      <label for="card-expiry" class="field__label"><span>Validade</span></label>
                      <input id="card-expiry" class="input tabular" inputmode="numeric" maxlength="5" placeholder="MM/AA" value="${esc(pay.cardExpiry)}">
                      ${errs.cardExpiry ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.cardExpiry)}</span></div>` : ''}
                    </div>
                    <div class="field ${errs.cardCvv ? 'has-error' : ''}">
                      <label for="card-cvv" class="field__label"><span>CVV</span></label>
                      <input id="card-cvv" class="input tabular" inputmode="numeric" maxlength="4" placeholder="123" value="${esc(pay.cardCvv)}">
                      ${errs.cardCvv ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.cardCvv)}</span></div>` : ''}
                    </div>
                  </div>` : `
                  <div style="font-size:0.8125rem;color:var(--ink-2)">Cobrança segura no cartão Visa final 4829.</div>`}
              </div>` : ''}
          </div>

          <!-- Pagamento na entrega -->
          <div class="card ${pay.method === 'delivery' ? 'card--selected' : ''}">
            <label class="pay-option">
              <input class="option-row__input" type="radio" name="pay-method" value="delivery" data-action="select-payment" ${pay.method === 'delivery' ? 'checked' : ''} style="margin-top:10px">
              <span class="pay-option__icon">${icon('banknote', { size: 20 })}</span>
              <div class="pay-option__body">
                <div class="pay-option__title">Pagar na entrega</div>
                <div class="pay-option__sub">Maquininha (crédito/débito/VR) ou dinheiro com troco.</div>
              </div>
            </label>
            ${pay.method === 'delivery' ? `
              <div class="pay-subpanel">
                <div class="chip-wrap">
                  <button type="button" class="chip chip--accent ${pay.deliveryType === 'card_machine' ? 'is-active' : ''}" data-action="delivery-type" data-type="card_machine">Maquininha</button>
                  <button type="button" class="chip chip--accent ${pay.deliveryType === 'cash' ? 'is-active' : ''}" data-action="delivery-type" data-type="cash">Dinheiro</button>
                </div>
                ${pay.deliveryType === 'cash' ? `
                  <div class="field ${errs.changeFor ? 'has-error' : ''}">
                    <label for="change-for" class="field__label"><span>Troco para quanto?</span></label>
                    <input id="change-for" class="input tabular" inputmode="decimal" placeholder="Ex.: 100,00" value="${esc(pay.changeFor)}" ${pay.noChangeNeeded ? 'disabled' : ''}>
                    ${errs.changeFor ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(errs.changeFor)}</span></div>` : ''}
                  </div>
                  <label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;cursor:pointer">
                    <input class="option-row__input" type="checkbox" data-action="toggle-no-change" ${pay.noChangeNeeded ? 'checked' : ''}>
                    <span>Não preciso de troco (valor exato)</span>
                  </label>` : `
                  <div style="font-size:0.8125rem;color:var(--ink-2)">Aceitamos Visa, Master, Elo, Alelo e Ticket Restaurante na maquininha.</div>`}
              </div>` : ''}
          </div>
        </section>

        <!-- Revisão final dos itens -->
        <section class="summary-box" aria-label="Revisão do pedido">
          <h2 style="font-size:1rem;margin-bottom:4px">Resumo do pedido</h2>
          ${state.cart.map((l) => `
            <div class="summary-line" style="font-size:0.875rem">
              <span>${l.qty}× ${esc(l.name)}</span>
              <span class="tabular">${formatBRL(l.unitPrice * l.qty)}</span>
            </div>`).join('')}
          <div style="border-top:1px solid var(--border);padding-top:8px;display:flex;flex-direction:column;gap:6px">
            <div class="summary-line">
              <span>Subtotal</span>
              <span class="tabular">${formatBRL(totals.subtotal)}</span>
            </div>
            <div class="summary-line">
              <span>Entrega (${esc(address.neighborhood)})</span>
              <span class="tabular">${totals.deliveryFee === 0 ? 'Grátis' : formatBRL(totals.deliveryFee)}</span>
            </div>
            ${totals.discount > 0 ? `
              <div class="summary-line summary-line--discount">
                <span>Cupom ${esc(totals.couponInfo.code)}</span>
                <span class="tabular">− ${formatBRL(totals.discount)}</span>
              </div>` : ''}
            <div class="summary-line summary-line--total">
              <span>Total a pagar</span>
              <span class="tabular">${formatBRL(totals.total)}</span>
            </div>
          </div>
        </section>

        ${alertBox({
          variant: 'info',
          message: 'Cancelamento sem custo enquanto o pedido estiver em "Recebido", antes de entrar na panela.'
        })}
      </div>
    </div>

    <div class="sticky-footer">
      <button type="button" class="btn btn--primary btn--block ${state.ui.submittingOrder ? 'is-loading' : ''}" data-action="confirm-order" ${state.ui.submittingOrder ? 'disabled' : ''}>
        ${state.ui.submittingOrder
          ? `<span class="spinner" aria-hidden="true"></span><span>Enviando para a cozinha...</span>`
          : `<span class="tabular">Confirmar pedido · ${formatBRL(totals.total)}</span>`}
      </button>
    </div>`;
}

/* =========================================================
 * TELA 7: CONFIRMAÇÃO DO PEDIDO
 * ========================================================= */
function renderConfirmation(state) {
  const order = state.activeOrder;
  if (!order) return renderHome(state);

  return `
    <div class="screen">
      <div class="confirm-hero">
        <div class="confirm-icon">${icon('check-circle', { size: 30 })}</div>
        <div>
          <p style="font-size:0.875rem;color:var(--success);font-weight:700">Pedido recebido pela cozinha</p>
          <h1 class="confirm-order-num tabular">Pedido #${esc(order.id)}</h1>
        </div>
        <p style="font-size:0.9375rem;color:var(--ink-2);max-width:30ch">
          Previsão de chegada entre <strong style="color:var(--ink)">${esc(order.etaWindow)}</strong> em ${esc(order.address.street)}, ${esc(order.address.number)}.
        </p>
      </div>

      <div class="page-pad" style="padding-top:0">
        ${order.paymentMethod === 'pix' ? `
          <section class="pix-box" aria-label="Pagamento via Pix">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <strong style="font-size:0.9375rem">Pix copia e cola</strong>
              ${badge('Aprovação imediata', 'olive', 'check')}
            </div>
            <div class="pix-code" id="pix-code-text">00020126580014BR.GOV.BCB.PIX0136tacho-cozinha-bh@pix.com.br5204000053039865405${order.total.toFixed(2)}5802BR5916TACHO COZINHA MG6014BELO HORIZONTE62070503#${order.id}6304A91B</div>
            <button type="button" class="btn btn--secondary btn--block" data-action="copy-pix">
              ${icon('copy', { size: 17 })}
              <span>Copiar código Pix</span>
            </button>
          </section>` : ''}

        <section class="summary-box">
          <div class="summary-line">
            <span>Pagamento</span>
            <strong style="color:var(--ink)">${esc(order.paymentLabel)}</strong>
          </div>
          <div class="summary-line">
            <span>Itens</span>
            <span>${order.items.reduce((s, i) => s + i.qty, 0)} ${order.items.reduce((s, i) => s + i.qty, 0) === 1 ? 'item' : 'itens'}</span>
          </div>
          <div class="summary-line summary-line--total">
            <span>Total</span>
            <span class="tabular">${formatBRL(order.total)}</span>
          </div>
        </section>

        ${alertBox({
          variant: 'success',
          title: `Clube do Tacho: +1 selo somado (${state.fidelityCount}/${RESTAURANT.fidelity.goal})`,
          message: state.fidelityCount >= RESTAURANT.fidelity.goal
            ? 'Você completou 6 selos! No próximo pedido, o pão de queijo vai por nossa conta.'
            : `Faltam ${RESTAURANT.fidelity.goal - state.fidelityCount} pedidos para ganhar pão de queijo da Canastra.`
        })}

        <div style="display:flex;flex-direction:column;gap:8px">
          <button type="button" class="btn btn--primary btn--block" data-action="navigate" data-screen="tracking">
            <span>Acompanhar preparo e entrega</span>
            ${icon('chevron-right', { size: 18 })}
          </button>
          <button type="button" class="btn btn--secondary btn--block" data-action="go-home">
            <span>Voltar ao cardápio</span>
          </button>
        </div>
      </div>
    </div>`;
}

/* =========================================================
 * TELA 8: ACOMPANHAMENTO DO PEDIDO
 * ========================================================= */
function renderTracking(state) {
  const order = state.activeOrder;
  if (!order) {
    return `
      <div class="screen screen--with-nav">
        ${topBar('Acompanhamento', 'go-home')}
        ${emptyState({
          title: 'Nenhum pedido em andamento',
          description: 'Assim que você finalizar um pedido, a linha do tempo em tempo real aparece aqui.',
          ctaLabel: 'Ir para o cardápio',
          ctaAction: 'go-home'
        })}
      </div>`;
  }

  const stages = [
    {
      title: 'Pedido recebido',
      desc: 'A comanda entrou direto na cozinha do Tacho, sem fila de telefone.',
      ico: 'receipt'
    },
    {
      title: 'Em preparo no fogão',
      desc: 'Nossa equipe está finalizando seus pratos na hora e conferindo cada adicional.',
      ico: 'chef-hat'
    },
    {
      title: 'Saiu para entrega',
      desc: order.address.neighborhood === 'Santa Tereza'
        ? `Carlos Henrique saiu de moto da nossa cozinha rumo à ${order.address.street}.`
        : `Carlos Henrique saiu de moto de Santa Tereza rumo ao bairro ${order.address.neighborhood}.`,
      ico: 'bike'
    },
    {
      title: 'Entregue',
      desc: 'Pedido entregue. Bom apetite!',
      ico: 'check-circle'
    }
  ];

  const isCanceled = order.canceled;
  const currentStage = order.stage;

  return `
    <div class="screen screen--with-nav">
      ${topBar(`Pedido #${order.id}`, 'go-home', `
        <button type="button" class="btn btn--ghost btn--sm" data-action="open-support">
          ${icon('help-circle', { size: 17 })}
          <span>Ajuda</span>
        </button>`)}

      <div class="page-pad">
        ${isCanceled
          ? alertBox({
              variant: 'error',
              title: 'Pedido cancelado',
              message: 'O cancelamento foi confirmado antes do preparo. Nenhum valor foi cobrado.'
            })
          : `
            <section class="card" style="display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                ${badge(stages[currentStage].title, currentStage === 3 ? 'success' : 'terracotta', stages[currentStage].ico)}
                <span style="font-size:0.8125rem;color:var(--ink-3)">Previsão ${esc(order.etaWindow)}</span>
              </div>
              <h2 style="font-size:1.25rem">
                ${currentStage === 0 ? 'Comanda confirmada na cozinha' : ''}
                ${currentStage === 1 ? 'Sua comida está no fogo agora' : ''}
                ${currentStage === 2 ? 'Chegando em poucos minutos' : ''}
                ${currentStage === 3 ? 'Pedido entregue com sucesso' : ''}
              </h2>
              <p style="font-size:0.875rem;color:var(--ink-2)">${esc(stages[currentStage].desc)}</p>

              ${currentStage < 3 ? `
                <div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid var(--border)">
                  <button type="button" class="btn btn--subtle btn--sm" data-action="advance-stage">
                    <span>Simular próxima etapa</span>
                  </button>
                  <button type="button" class="btn btn--ghost btn--sm" data-action="toggle-tracking-pause">
                    ${icon(state.ui.trackingPaused ? 'play' : 'pause', { size: 15 })}
                    <span>${state.ui.trackingPaused ? 'Retomar automático' : 'Pausar automático'}</span>
                  </button>
                </div>` : ''}
            </section>

            ${currentStage >= 2 && currentStage < 3 ? `
              <section class="courier-card" aria-label="Dados do entregador">
                <div>
                  <div style="font-size:0.75rem;color:var(--olive-ink);font-weight:600">Entregador próprio do Tacho</div>
                  <div style="font-weight:700;font-size:0.9375rem;color:var(--ink)">Carlos Henrique · Moto vermelha</div>
                  <div style="font-size:0.8125rem;color:var(--ink-2)">Informe o código ao receber:</div>
                </div>
                <div class="delivery-code">
                  <div class="delivery-code__label">Código</div>
                  <div class="delivery-code__val tabular">${esc(order.deliveryCode)}</div>
                </div>
              </section>` : ''}

            <section class="card" aria-label="Linha do tempo do pedido">
              <div class="timeline">
                ${stages.map((st, idx) => {
                  const statusClass = idx < currentStage ? 'is-done' : idx === currentStage ? 'is-current' : '';
                  const time = order.stageTimes[idx] || '';
                  return `
                    <div class="timeline-step ${statusClass}" aria-current="${idx === currentStage ? 'step' : 'false'}">
                      <div class="timeline-step__rail">
                        <span class="timeline-step__dot">${icon(idx < currentStage ? 'check' : st.ico, { size: 16 })}</span>
                        <span class="timeline-step__line"></span>
                      </div>
                      <div>
                        <div class="timeline-step__head">
                          <span class="timeline-step__title">${esc(st.title)}</span>
                          ${time ? `<span class="timeline-step__time tabular">${esc(time)}</span>` : ''}
                        </div>
                        <p class="timeline-step__desc">${esc(st.desc)}</p>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </section>
          `}

        <!-- Resumo do pedido -->
        <section class="summary-box" aria-label="Itens do pedido">
          <h3 style="font-size:1rem">Detalhes do pedido</h3>
          ${order.items.map((item) => `
            <div class="summary-line" style="font-size:0.875rem;align-items:flex-start">
              <div>
                <div style="color:var(--ink);font-weight:600">${item.qty}× ${esc(item.name)}</div>
                ${item.summary && item.summary.length ? `<div style="font-size:0.75rem;color:var(--ink-3)">${esc(item.summary.join(' · '))}</div>` : ''}
              </div>
              <span class="tabular">${formatBRL(item.unitPrice * item.qty)}</span>
            </div>`).join('')}
          <div class="summary-line summary-line--total">
            <span>Total (${esc(order.paymentLabel)})</span>
            <span class="tabular">${formatBRL(order.total)}</span>
          </div>
          <div style="font-size:0.8125rem;color:var(--ink-3);padding-top:4px">
            Entrega: ${esc(order.address.street)}, ${esc(order.address.number)} · ${esc(order.address.neighborhood)}
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:8px">
          <button type="button" class="btn btn--secondary btn--block" data-action="open-support">
            ${icon('message-circle', { size: 18 })}
            <span>Falar com o restaurante</span>
          </button>
          ${!isCanceled && currentStage === 0 ? `
            <button type="button" class="btn btn--danger btn--block" data-action="cancel-order">
              <span>Cancelar pedido (sem custo)</span>
            </button>` : ''}
        </div>
      </div>
    </div>`;
}

/* =========================================================
 * TELA 9: MEUS PEDIDOS (Histórico + Repetir)
 * ========================================================= */
function renderOrders(state) {
  return `
    <div class="screen screen--with-nav">
      <header class="top-bar">
        <h1 class="top-bar__title" style="padding-left:8px">Meus pedidos</h1>
      </header>

      <div class="page-pad">
        ${state.activeOrder && !state.activeOrder.canceled ? `
          <section class="card card--selected" style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:center;justify-content:space-between">
              ${badge(state.activeOrder.stage === 3 ? 'Entregue hoje' : 'Em andamento', state.activeOrder.stage === 3 ? 'success' : 'terracotta', 'bike')}
              <span class="tabular" style="font-size:0.8125rem;color:var(--ink-3)">#${esc(state.activeOrder.id)}</span>
            </div>
            <div style="font-weight:700">${state.activeOrder.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</div>
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span class="tabular" style="font-weight:700">${formatBRL(state.activeOrder.total)}</span>
              <button type="button" class="btn btn--primary btn--sm" data-action="navigate" data-screen="tracking">Ver status</button>
            </div>
          </section>` : ''}

        <h2 style="font-size:1.125rem">Pedidos anteriores</h2>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${state.pastOrders.map((ord) => `
            <article class="card" style="display:flex;flex-direction:column;gap:10px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:0.8125rem;color:var(--ink-3)">Pedido #${esc(ord.id)} · ${esc(ord.date)}</span>
                ${badge(ord.status, 'success', 'check')}
              </div>
              <div style="display:flex;flex-direction:column;gap:4px">
                ${ord.items.map((it) => `
                  <div style="font-size:0.9375rem;font-weight:600">${it.qty}× ${esc(it.name)}</div>
                `).join('')}
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border)">
                <span class="tabular" style="font-weight:700">${formatBRL(ord.total)}</span>
                <button type="button" class="btn btn--secondary btn--sm" data-action="repeat-order" data-order="${ord.id}">
                  ${icon('rotate-ccw', { size: 15 })}
                  <span>Repetir pedido</span>
                </button>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </div>`;
}

/* =========================================================
 * TELA 10: CONTA, FIDELIDADE & ACESSIBILIDADE
 * ========================================================= */
function renderAccount(state) {
  return `
    <div class="screen screen--with-nav">
      <header class="top-bar">
        <h1 class="top-bar__title" style="padding-left:8px">Conta e ajuda</h1>
      </header>

      <div class="page-pad">
        <section class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div>
            <div style="font-family:var(--font-display);font-size:1.1875rem;font-weight:600">
              ${state.user.loggedIn ? esc(state.user.name) : 'Acesso como visitante'}
            </div>
            <div style="font-size:0.875rem;color:var(--ink-2);margin-top:2px">
              ${state.user.loggedIn ? esc(state.user.phone || state.user.email) : 'Entre se quiser salvar seus selos e endereços em outros aparelhos.'}
            </div>
          </div>
          ${state.user.loggedIn
            ? `<button type="button" class="btn btn--secondary btn--sm" data-action="logout">Sair</button>`
            : `<button type="button" class="btn btn--primary btn--sm" data-action="open-login">Entrar</button>`}
        </section>

        <section class="card" aria-label="Preferências de acessibilidade">
          <h2 style="font-size:1.0625rem;margin-bottom:8px">Conforto de leitura e acessibilidade</h2>
          <div class="pref-row">
            <div>
              <div style="font-weight:600;font-size:0.9375rem">Texto ampliado</div>
              <div style="font-size:0.8125rem;color:var(--ink-2)">Aumenta o tamanho base das letras para facilitar a leitura.</div>
            </div>
            <button type="button" role="switch" aria-checked="${state.prefs.largeText}" aria-label="Ativar texto ampliado" class="switch" data-action="toggle-pref" data-pref="largeText"></button>
          </div>
          <div class="pref-row">
            <div>
              <div style="font-weight:600;font-size:0.9375rem">Reduzir animações</div>
              <div style="font-size:0.8125rem;color:var(--ink-2)">Remove transições de tela e brilho dos carregamentos.</div>
            </div>
            <button type="button" role="switch" aria-checked="${state.prefs.reducedMotion}" aria-label="Ativar redução de animações" class="switch" data-action="toggle-pref" data-pref="reducedMotion"></button>
          </div>
        </section>

        <section class="card" style="display:flex;flex-direction:column;gap:8px" aria-label="Sobre o restaurante">
          <h2 style="font-size:1.0625rem">Tacho · Cozinha Mineira</h2>
          <div style="font-size:0.875rem;color:var(--ink-2)">${esc(RESTAURANT.address)}</div>
          <div style="font-size:0.875rem;color:var(--ink-2)">Terça a domingo · 11h às 22h30</div>
          <div style="font-size:0.875rem;color:var(--ink-2)">Telefone: ${esc(RESTAURANT.phone)} · WhatsApp: ${esc(RESTAURANT.whatsapp)}</div>
          <button type="button" class="btn btn--secondary btn--block" style="margin-top:4px" data-action="open-support">
            ${icon('help-circle', { size: 17 })}
            <span>Central de ajuda e contato</span>
          </button>
        </section>

        <section class="card" style="display:flex;flex-direction:column;gap:8px" aria-label="Testes de resiliência">
          <h2 style="font-size:1rem">Simulação de estados (IHC)</h2>
          <p style="font-size:0.8125rem;color:var(--ink-2)">Atalhos para testar estados de erro, carregamento e fluxo inicial.</p>
          <div class="chip-wrap">
            <button type="button" class="chip" data-action="toggle-offline">${icon('wifi-off', { size: 15 })}<span>${state.ui.offline ? 'Desativar offline' : 'Simular sem conexão'}</span></button>
            <button type="button" class="chip" data-action="simulate-loading">${icon('refresh', { size: 15 })}<span>Simular skeletons</span></button>
            <button type="button" class="chip" data-action="navigate" data-screen="splash">Ver entrada leve</button>
          </div>
        </section>
      </div>
    </div>`;
}

/* =========================================================
 * ESTADO EXTRA: TELA DE ERRO / SEM CONEXÃO
 * ========================================================= */
function renderOfflineScreen() {
  return `
    <div class="screen screen--with-nav">
      ${topBar('Sem conexão', 'go-home')}
      <div class="empty-state" style="padding-top:48px">
        <div style="width:60px;height:60px;border-radius:16px;background:var(--warn-bg);color:var(--warn);border:1px solid var(--warn-border);display:inline-flex;align-items:center;justify-content:center">
          ${icon('wifi-off', { size: 28 })}
        </div>
        <h2 class="empty-state__title">Conexão instável por aqui</h2>
        <p class="empty-state__desc">
          Não conseguimos falar com a cozinha agora. Sua sacola e endereço continuam salvos no aparelho.
        </p>
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:260px;margin-top:6px">
          <button type="button" class="btn btn--primary btn--block" data-action="retry-connection">
            ${icon('refresh', { size: 17 })}
            <span>Tentar novamente</span>
          </button>
          <button type="button" class="btn btn--secondary btn--block" data-action="go-home">
            <span>Continuar vendo o cardápio salvo</span>
          </button>
        </div>
      </div>
    </div>`;
}

/* =========================================================
 * NAVEGAÇÃO INFERIOR, BARRA FLUTUANTE E MODAIS
 * ========================================================= */
export function renderFloatingCart(state) {
  const count = getCartCount(state);
  if (state.screen !== 'home' || count === 0) return '';
  const totals = getCartTotals(state);
  const itemsLabel = count === 1 ? '1 item' : `${count} itens`;
  return `
    <div class="floating-cart-wrap">
      <button type="button" class="floating-cart" data-action="navigate" data-screen="cart" aria-label="Abrir sacola com ${itemsLabel}, total ${formatBRL(totals.subtotal)}">
        <span class="floating-cart__left">
          <span class="floating-cart__count tabular">${count}</span>
          <span>Ver sacola</span>
        </span>
        <span class="tabular">${formatBRL(totals.subtotal)}</span>
      </button>
    </div>`;
}

export function renderBottomNav(state) {
  const showOn = ['home', 'orders', 'account', 'tracking', 'offline'];
  const showEmptyCart = state.screen === 'cart' && state.cart.length === 0;
  if (!showOn.includes(state.screen) && !showEmptyCart) return '';

  const count = getCartCount(state);
  const items = [
    { id: 'home', label: 'Cardápio', ico: 'utensils' },
    { id: 'orders', label: 'Pedidos', ico: 'receipt' },
    { id: 'cart', label: 'Sacola', ico: 'shopping-bag', badge: count },
    { id: 'account', label: 'Conta', ico: 'user' }
  ];

  return `
    <nav class="bottom-nav" aria-label="Navegação principal">
      ${items.map((it) => {
        const active = state.screen === it.id || (it.id === 'orders' && state.screen === 'tracking');
        return `
          <button
            type="button"
            class="bottom-nav__item ${active ? 'is-active' : ''}"
            aria-current="${active ? 'page' : 'false'}"
            data-action="navigate"
            data-screen="${it.id}">
            ${icon(it.ico, { size: 21 })}
            <span>${it.label}</span>
            ${it.badge ? `<span class="nav-badge tabular" aria-hidden="true">${it.badge}</span>` : ''}
          </button>`;
      }).join('')}
    </nav>`;
}

export function renderModal(state) {
  if (!state.ui.modal) return '';

  if (state.ui.modal === 'login') {
    const err = state.ui.errors.login;
    return `
      <div class="sheet-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <div class="bottom-sheet">
          <div class="sheet-handle" aria-hidden="true"></div>
          <div class="sheet-header">
            <h2 id="login-title" class="sheet-title">Entrar no Tacho</h2>
            <button type="button" class="btn--icon" data-action="close-modal" aria-label="Fechar">
              ${icon('x', { size: 20 })}
            </button>
          </div>
          <p style="font-size:0.875rem;color:var(--ink-2);margin-bottom:16px">
            Opcional: informe seu telefone ou e-mail para recuperar seus selos de fidelidade e pedidos anteriores.
          </p>
          <form id="login-form" style="display:flex;flex-direction:column;gap:14px" novalidate>
            <div class="field">
              <label for="login-name" class="field__label"><span>Como podemos te chamar?</span></label>
              <input id="login-name" name="name" class="input" placeholder="Ex.: Mariana Souza" value="${esc(state.user.name || 'Mariana Souza')}">
            </div>
            <div class="field ${err ? 'has-error' : ''}">
              <label for="login-contact" class="field__label"><span>Celular ou e-mail</span></label>
              <input id="login-contact" name="contact" class="input" placeholder="(31) 99214-3300 ou email@exemplo.com" value="${esc(state.user.phone || state.user.email || '(31) 99214-3300')}">
              ${err ? `<div class="field__error" role="alert">${icon('alert-circle', { size: 15 })}<span>${esc(err)}</span></div>` : ''}
            </div>
            <button type="submit" class="btn btn--primary btn--block">Entrar</button>
            <button type="button" class="btn btn--ghost btn--block" data-action="close-modal">Continuar como visitante</button>
          </form>
        </div>
      </div>`;
  }

  if (state.ui.modal === 'support') {
    return `
      <div class="sheet-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="support-title">
        <div class="bottom-sheet">
          <div class="sheet-handle" aria-hidden="true"></div>
          <div class="sheet-header">
            <h2 id="support-title" class="sheet-title">Ajuda e contato</h2>
            <button type="button" class="btn--icon" data-action="close-modal" aria-label="Fechar">
              ${icon('x', { size: 20 })}
            </button>
          </div>
          <p style="font-size:0.875rem;color:var(--ink-2);margin-bottom:14px">
            Nosso balcão em Santa Tereza atende diretamente — sem robô.
          </p>
          <div style="display:flex;flex-direction:column;gap:10px">
            <button type="button" class="card card--interactive" data-action="support-topic" data-topic="Atraso na entrega">
              <div style="font-weight:700;font-size:0.9375rem">Meu pedido está atrasado</div>
              <div style="font-size:0.8125rem;color:var(--ink-2)">Consultamos a cozinha e retornamos em até 3 minutos.</div>
            </button>
            <button type="button" class="card card--interactive" data-action="support-topic" data-topic="Item ou adicional incorreto">
              <div style="font-weight:700;font-size:0.9375rem">Veio algo diferente do que pedi</div>
              <div style="font-size:0.8125rem;color:var(--ink-2)">Enviamos a reposição na hora ou estornamos o item.</div>
            </button>
            <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
              <div>
                <div style="font-weight:700;font-size:0.9375rem">Ligar para a cozinha</div>
                <div style="font-size:0.8125rem;color:var(--ink-2)">${esc(RESTAURANT.phone)}</div>
              </div>
              <button type="button" class="btn btn--secondary btn--sm" data-action="support-topic" data-topic="Ligação para o restaurante">
                ${icon('phone', { size: 15 })}
                <span>Ligar</span>
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  return '';
}

export function renderToast(state) {
  if (!state.ui.toast) return '';
  const hasNav = ['home', 'orders', 'account', 'tracking', 'offline'].includes(state.screen) ||
    (state.screen === 'cart' && state.cart.length === 0);
  const hasStickyFooter = state.screen === 'product' ||
    (state.screen === 'cart' && state.cart.length > 0) ||
    (state.screen === 'address' && !state.showNewAddressForm) ||
    state.screen === 'checkout';

  const hasFloatingCart = state.screen === 'home' && getCartCount(state) > 0;
  const posClass = hasFloatingCart
    ? 'is-above-cart'
    : hasStickyFooter
      ? 'is-above-footer'
      : hasNav
        ? ''
        : 'is-low';

  return `
    <div class="toast-layer ${posClass}" role="status" aria-live="polite">
      <div class="toast">
        <div class="toast__left">
          ${icon(state.ui.toast.ico || 'check-circle', { size: 18 })}
          <span>${esc(state.ui.toast.message)}</span>
        </div>
        ${state.ui.toast.undoAction
          ? `<button type="button" class="toast__action" data-action="${state.ui.toast.undoAction}">Desfazer</button>`
          : ''}
      </div>
    </div>`;
}
