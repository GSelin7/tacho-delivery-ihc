// Componentes reutilizáveis de interface (formatadores, selos, alertas, esqueletos, cards)

import { icon, emptyPotIllustration } from './icons.js';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

export function formatBRL(value) {
  return brlFormatter.format(Number(value) || 0);
}

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function badge(text, variant = 'neutral', icoName = '') {
  return `
    <span class="badge badge--${variant}">
      ${icoName ? icon(icoName, { size: 13 }) : ''}
      <span>${esc(text)}</span>
    </span>`;
}

export function alertBox({ variant = 'info', title = '', message = '', icoName = '' }) {
  const defaultIcons = {
    info: 'info',
    success: 'check-circle',
    warn: 'alert-triangle',
    error: 'alert-circle'
  };
  const chosenIcon = icoName || defaultIcons[variant] || 'info';
  return `
    <div class="alert alert--${variant}" role="${variant === 'error' ? 'alert' : 'status'}">
      ${icon(chosenIcon, { size: 18 })}
      <div class="alert__body">
        ${title ? `<div class="alert__title">${esc(title)}</div>` : ''}
        <div>${esc(message)}</div>
      </div>
    </div>`;
}

export function dishBadgeMarkup(label) {
  if (label === 'Mais pedido') return badge(label, 'terracotta', 'flame');
  if (label === 'Vegetariano' || label === 'Natural') return badge(label, 'olive', 'leaf');
  if (label.startsWith('Serve')) return badge(label, 'neutral', 'users');
  return badge(label, 'neutral');
}

export function dishRowCard(item) {
  return `
    <button type="button" class="dish-row" data-action="open-product" data-id="${item.id}">
      <div class="dish-row__info">
        ${item.badges.length ? `<div class="dish-row__badges">${item.badges.map(dishBadgeMarkup).join('')}</div>` : ''}
        <div class="dish-row__name">${esc(item.name)}</div>
        <p class="dish-row__desc">${esc(item.shortDesc)}</p>
        <div class="dish-row__foot">
          <span class="dish-row__price tabular">${formatBRL(item.price)}</span>
          <span class="dish-row__weight">· ${esc(item.weight)}</span>
        </div>
      </div>
      <img class="dish-row__thumb food-photo" src="${item.image}" alt="${esc(item.imageAlt)}" decoding="async" width="96" height="96">
    </button>`;
}

export function menuSkeletons() {
  const row = `
    <div style="display:grid;grid-template-columns:1fr 96px;gap:12px;padding:16px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="skel" style="width:36%;height:16px"></div>
        <div class="skel" style="width:78%;height:18px"></div>
        <div class="skel" style="width:94%;height:14px"></div>
        <div class="skel" style="width:45%;height:16px;margin-top:4px"></div>
      </div>
      <div class="skel" style="width:96px;height:96px;border-radius:12px"></div>
    </div>`;
  return `
    <div class="menu-section" aria-busy="true" aria-label="Carregando pratos do cardápio">
      <div class="skel" style="width:100%;height:190px;border-radius:18px;margin-bottom:20px"></div>
      <div class="skel" style="width:140px;height:22px;margin-bottom:12px"></div>
      ${row}${row}${row}
    </div>`;
}

export function emptyState({ title, description, ctaLabel = '', ctaAction = '', extraHtml = '' }) {
  return `
    <div class="empty-state">
      ${emptyPotIllustration()}
      <h2 class="empty-state__title">${esc(title)}</h2>
      <p class="empty-state__desc">${esc(description)}</p>
      ${ctaLabel ? `<button type="button" class="btn btn--primary" data-action="${ctaAction}">${esc(ctaLabel)}</button>` : ''}
      ${extraHtml}
    </div>`;
}

export function topBar(title, backAction = 'go-back', rightHtml = '') {
  return `
    <header class="top-bar">
      <button type="button" class="btn--icon" data-action="${backAction}" aria-label="Voltar">
        ${icon('arrow-left', { size: 22 })}
      </button>
      <h1 class="top-bar__title">${esc(title)}</h1>
      ${rightHtml}
    </header>`;
}

export function formatTimeClock(date) {
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function maskCEP(val) {
  const digits = val.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 5) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return digits;
}

export function maskPhone(val) {
  const d = val.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function maskCardNumber(val) {
  const d = val.replace(/\D/g, '').slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function maskCardExpiry(val) {
  const d = val.replace(/\D/g, '').slice(0, 4);
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}
