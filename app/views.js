// Rendering for the deal finder: cards, the detail page, and the small
// numbers every card shows (discount, savings, deal score).

export const SIGNAL_LABEL = {
  low: 'Harga terendah baru',
  strong: 'Diskon kuat',
  routine: 'Diskon biasa',
};

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function savings(deal) {
  return deal.was - deal.sale;
}

// Deal score, 0-100, from three honest inputs: how big the discount is,
// what the price signal says, and how many dollars it saves. The formula
// is shown on the detail page so a shopper can see why a deal scores high.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const signalBonus = { low: 25, strong: 15, routine: 5 }[deal.signal] || 0;
  const saveBonus = Math.min(5, savings(deal) / 100);
  return Math.max(0, Math.min(100, Math.round(pct * 0.7 + signalBonus + saveBonus)));
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function signalTag(deal) {
  return '<span class="tag tag-' + deal.signal + '">' + SIGNAL_LABEL[deal.signal] + '</span>';
}

export function dealCard(deal) {
  return '' +
    '<article class="card">' +
      '<div class="card-top"><span class="store-chip">' + escapeHtml(deal.store) + '</span>' +
      '<span class="cat-chip">' + escapeHtml(deal.cat) + '</span></div>' +
      '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.name) + '</a></h3>' +
      '<p class="blurb">' + escapeHtml(deal.blurb) + '</p>' +
      '<div class="price-row"><span class="sale">' + money(deal.sale) + '</span>' +
      '<span class="was">' + money(deal.was) + '</span>' +
      '<span class="pct">−' + discountPct(deal) + '%</span></div>' +
      '<div class="save-line">Hemat ' + money(savings(deal)) + ' · Skor deal ' + dealScore(deal) + '/100</div>' +
      '<div>' + signalTag(deal) + '</div>' +
      '<p class="meta-line">Dicek ' + escapeHtml(deal.checkedAt || '') + ' · Sumber: ' + escapeHtml(deal.source) +
      ' · Berakhir ' + escapeHtml(deal.ends) + '</p>' +
      '<a class="shop-btn" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">Lihat di ' + escapeHtml(deal.store) + ' ↗</a>' +
    '</article>';
}

export function dealList(deals) {
  if (!deals.length) {
    return '<div class="empty"><p><strong>Tidak ada deal yang cocok.</strong></p>' +
      '<p>Coba kata kunci lain, atau longgarkan saringan kategori, toko, dan diskon.</p>' +
      '<button type="button" id="resetFilters">Tampilkan semua deal</button></div>';
  }
  return '<div class="grid">' + deals.map(dealCard).join('') + '</div>';
}

export function dealDetail(deal, related) {
  const rel = related.length
    ? '<section class="related"><h2>Deal sejenis di kategori ' + escapeHtml(deal.cat) + '</h2>' +
      '<div class="grid">' + related.map(dealCard).join('') + '</div></section>'
    : '';
  return '' +
    '<article class="detail">' +
      '<a class="back-link" href="#/">← Semua deal</a>' +
      '<h1>' + escapeHtml(deal.name) + '</h1>' +
      '<p class="store-line">' + escapeHtml(deal.store) + ' · ' + escapeHtml(deal.cat) + '</p>' +
      '<div class="price-row"><span class="sale">' + money(deal.sale) + '</span>' +
      '<span class="was">Harga biasa ' + money(deal.was) + '</span>' +
      '<span class="pct">−' + discountPct(deal) + '%</span></div>' +
      '<p class="save-line">Hemat ' + money(savings(deal)) + ' · Skor deal ' + dealScore(deal) + '/100</p>' +
      '<div class="verdict"><strong>Putusan kami: ' + SIGNAL_LABEL[deal.signal] + '.</strong>' +
      '<p>' + escapeHtml(deal.note) + '</p></div>' +
      '<h2>Tentang produk ini</h2><p>' + escapeHtml(deal.blurb) + '</p>' +
      '<h2>Fakta harga</h2>' +
      '<ul class="facts">' +
        '<li><b>Harga sale</b><span>' + money(deal.sale) + '</span></li>' +
        '<li><b>Harga biasa</b><span>' + money(deal.was) + '</span></li>' +
        '<li><b>Diskon</b><span>' + discountPct(deal) + '% (hemat ' + money(savings(deal)) + ')</span></li>' +
        '<li><b>Skor deal</b><span>' + dealScore(deal) + '/100 — 70% dari besar diskon, plus sinyal harga dan jumlah yang dihemat</span></li>' +
        '<li><b>Penawaran berakhir</b><span>' + escapeHtml(deal.ends) + '</span></li>' +
        '<li><b>Harga dicek</b><span>' + escapeHtml(deal.checkedAt || '') + '</span></li>' +
        '<li><b>Sumber harga</b><span>' + escapeHtml(deal.source) + '</span></li>' +
      '</ul>' +
      '<p style="margin-top:18px"><a class="shop-btn" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">Lihat di ' + escapeHtml(deal.store) + ' ↗</a></p>' +
    '</article>' + rel;
}
