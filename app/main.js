// App bootstrap: state, filters, sorting, and the hash routes
//   #/            the deal list
//   #/deal/<id>   one deal's detail page
// A filtered view can also be shared with a query string, e.g.
//   ?cat=TV&store=Best+Buy&minoff=40&sort=pct&q=oled

import { DEALS, META, CATEGORIES, STORES } from './data.js';
import { dealList, dealDetail, discountPct, savings, dealScore } from './views.js';

const $ = (id) => document.getElementById(id);
const viewEl = $('view');
const statsEl = $('stats');
const resultEl = $('resultLine');

// The check time is one fact for the whole list, stamped onto each deal.
const DEALS_CHECKED = DEALS.map((d) => ({ ...d, checkedAt: META.checkedAt }));

const SORTS = {
  score: (a, b) => dealScore(b) - dealScore(a),
  pct: (a, b) => discountPct(b) - discountPct(a),
  save: (a, b) => savings(b) - savings(a),
  price: (a, b) => a.sale - b.sale,
};

function readInitialState() {
  const params = new URLSearchParams(location.search);
  return {
    q: params.get('q') || '',
    cat: CATEGORIES.includes(params.get('cat')) ? params.get('cat') : 'Semua',
    store: STORES.includes(params.get('store')) ? params.get('store') : 'Semua',
    minoff: [0, 20, 30, 40, 50].includes(Number(params.get('minoff'))) ? Number(params.get('minoff')) : 0,
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'score',
  };
}

const state = readInitialState();

function fillSelect(el, options, value) {
  el.innerHTML = options.map((o) => '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>').join('');
}

function renderStats() {
  const lows = DEALS_CHECKED.filter((d) => d.signal === 'low').length;
  const totalSave = DEALS_CHECKED.reduce((s, d) => s + savings(d), 0);
  const bestPct = Math.max(...DEALS_CHECKED.map(discountPct));
  statsEl.innerHTML =
    '<span class="stat"><strong>' + DEALS_CHECKED.length + '</strong> deal dicek</span>' +
    '<span class="stat"><strong>' + lows + '</strong> harga terendah baru</span>' +
    '<span class="stat">Diskon sampai <strong>' + bestPct + '%</strong></span>' +
    '<span class="stat">Total hemat <strong>$' + Math.round(totalSave).toLocaleString('en-US') + '</strong></span>';
}

function currentFilter() {
  return {
    q: $('q').value.trim().toLowerCase(),
    cat: $('cat').value,
    store: $('store').value,
    minoff: Number($('minoff').value),
    sort: $('sort').value,
  };
}

function applyFilter(f) {
  let out = DEALS_CHECKED.filter((d) => {
    if (f.cat !== 'Semua' && d.cat !== f.cat) return false;
    if (f.store !== 'Semua' && d.store !== f.store) return false;
    if (discountPct(d) < f.minoff) return false;
    if (f.q) {
      const hay = (d.name + ' ' + d.store + ' ' + d.cat + ' ' + d.blurb).toLowerCase();
      if (!hay.includes(f.q)) return false;
    }
    return true;
  });
  out = out.slice().sort(SORTS[f.sort] || SORTS.score);
  return out;
}

function renderList() {
  const f = currentFilter();
  const list = applyFilter(f);
  viewEl.innerHTML = dealList(list);
  const reset = $('resetFilters');
  if (reset) reset.addEventListener('click', () => {
    $('q').value = ''; $('cat').value = 'Semua'; $('store').value = 'Semua';
    $('minoff').value = '0'; $('sort').value = 'score';
    renderList();
  });
  const bits = [];
  if (f.q) bits.push('mencari “' + f.q + '”');
  if (f.cat !== 'Semua') bits.push('kategori ' + f.cat);
  if (f.store !== 'Semua') bits.push('toko ' + f.store);
  if (f.minoff) bits.push('diskon ≥ ' + f.minoff + '%');
  resultEl.textContent = list.length + ' dari ' + DEALS_CHECKED.length + ' deal' +
    (bits.length ? ' — ' + bits.join(', ') : '') + '.';
}

function renderRoute() {
  const hash = location.hash || '#/';
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  const controls = $('controls');
  const intro = $('intro');
  if (match) {
    const deal = DEALS_CHECKED.find((d) => d.id === match[1]);
    controls.style.display = 'none';
    intro.style.display = 'none';
    if (!deal) {
      viewEl.innerHTML = '<div class="empty"><p><strong>Deal tidak ditemukan.</strong></p>' +
        '<p><a href="#/">Kembali ke semua deal</a></p></div>';
      return;
    }
    const related = DEALS_CHECKED
      .filter((d) => d.cat === deal.cat && d.id !== deal.id)
      .sort((a, b) => dealScore(b) - dealScore(a))
      .slice(0, 3);
    viewEl.innerHTML = dealDetail(deal, related);
    window.scrollTo(0, 0);
  } else {
    controls.style.display = '';
    intro.style.display = '';
    renderList();
  }
}

function init() {
  fillSelect($('cat'), CATEGORIES, state.cat);
  fillSelect($('store'), STORES, state.store);
  $('q').value = state.q;
  $('minoff').value = String(state.minoff);
  $('sort').value = state.sort;
  renderStats();
  ['q', 'cat', 'store', 'minoff', 'sort'].forEach((id) => {
    $(id).addEventListener('input', () => { if (!location.hash.startsWith('#/deal/')) renderList(); });
    $(id).addEventListener('change', () => { if (!location.hash.startsWith('#/deal/')) renderList(); });
  });
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

init();
