const LINE_Y = 400, COL_W = 195, START = 80, LEAD = 60, CARD_H = 280;


// assign x positions
let xi = 0;
[2023,2024,2025,2026].forEach(yr => {
  books.filter(b => b.year === yr).forEach(b => { b._x = xi++; });
});

const canvas = document.getElementById('tlCanvas');
const totalW = START + xi * COL_W + START;
canvas.style.minWidth = totalW + 'px';
canvas.style.height = '900px';
document.getElementById('tlLine').style.top = LINE_Y + 'px';

let xi2 = 0;
[2023,2024,2025,2026].forEach(yr => {
  const grp = books.filter(b => b.year === yr);
  const bandLeft = START + xi2 * COL_W - COL_W * 0.5;
  const midX = START + (xi2 + grp.length/2 - 0.5) * COL_W;
  const band = document.createElement('div');
  band.className = 'year-band';
  band.style.cssText = `left:${bandLeft}px;width:${grp.length*COL_W}px;`;
  canvas.appendChild(band);
  const marker = document.createElement('div');
  marker.className = 'year-marker';
  marker.style.cssText = `left:${midX}px;top:${LINE_Y}px;`;
  marker.innerHTML = `<div class="year-tick"></div><div class="year-label">${yr}</div>`;
  canvas.appendChild(marker);
  xi2 += grp.length;
});

function getTag(b) {
  if (b.reviewed) return {bg:'var(--c-reviewed-bg)',c:'var(--c-reviewed)',label:'⭐ Reviewed'};
  if (b.type === 'nonfiction') return {bg:'var(--c-nonfic-bg)',c:'var(--c-nonfic)',label:'Non-Fiction'};
  return {bg:'var(--c-fiction-bg)',c:'var(--c-fiction)',label:'Fiction'};
}
function getDot(b) {
  if (b.reviewed) return {size:14,border:'2.5px solid var(--yellow)'};
  if (b.type === 'nonfiction') return {size:10,border:'2px solid var(--c-nonfic)'};
  return {size:10,border:'2px solid var(--c-fiction)'};
}

// Covers are self-hosted at /images/books/<id>.jpg (downloaded by fetch_covers.py).
// A missing file falls back to the text placeholder via each img's onerror.
function fetchCover(b, callback) {
  callback(`/images/books/${b.id}.jpg`);
}

books.forEach(b => {
  const px = START + b._x * COL_W;
  const isAbove = b.pos === 'above';
  const dc = getDot(b);
  const ts = getTag(b);

  const dot = document.createElement('div');
  dot.className = 'event-dot';
  dot.style.cssText = `left:${px}px;top:${LINE_Y}px;width:${dc.size}px;height:${dc.size}px;border:${dc.border};background:var(--bg);`;
  dot.addEventListener('click', () => openModal(b));
  canvas.appendChild(dot);

  const leader = document.createElement('div');
  leader.style.cssText = `position:absolute;width:1px;background:var(--border-mid);left:${px}px;top:${isAbove?LINE_Y-LEAD:LINE_Y}px;height:${LEAD}px;transform:translateX(-50%);`;
  canvas.appendChild(leader);

  const card = document.createElement('div');
  card.className = 'event-card';
  card.style.cssText = `left:${px}px;top:${isAbove?LINE_Y-LEAD-CARD_H-10:LINE_Y+LEAD+8}px;`;

  let seriesHtml = '';
  if (b.isSeries && b.series) {
    const show = b.series.slice(0,3);
    const more = b.series.length - 3;
    seriesHtml = `<div class="sub-books">${show.map(s=>`<div class="sub-book">${s}</div>`).join('')}${more>0?`<div class="sub-book">+${more} more</div>`:''}</div>`;
  }

  card.innerHTML = `
    <div class="card-cover-placeholder">···</div>
    <span class="card-tag" style="background:${ts.bg};color:${ts.c};">${ts.label}</span>
    <div class="card-title">${b.title}</div>
    <div class="card-author">${b.author}</div>
    ${b.reviewed ? `<div class="card-rating">${b.rating}</div>` : ''}
    ${seriesHtml}
  `;
  card.addEventListener('click', () => openModal(b));
  canvas.appendChild(card);

  const coverPh = card.querySelector('.card-cover-placeholder');
  fetchCover(b, url => {
    if (url) {
      const img = document.createElement('img');
      img.className = 'card-cover';
      img.src = url;
      img.alt = b.title;
      img.onerror = () => { coverPh.textContent = b.title.length > 16 ? b.title.slice(0,16) + '…' : b.title; };
      img.onload = () => coverPh.replaceWith(img);
    } else {
      coverPh.textContent = b.title.length > 16 ? b.title.slice(0,16) + '…' : b.title;
    }
  });
});

// ── MOBILE LAYOUT: vertical list, newest first (shown via CSS at <=700px) ──
const tlMobile = document.getElementById('tlMobile');
if (tlMobile) {
  [2026,2025,2024,2023].forEach(yr => {
    const grp = books.filter(b => b.year === yr).reverse();
    if (!grp.length) return;
    const yEl = document.createElement('div');
    yEl.className = 'tlm-year';
    yEl.textContent = yr;
    tlMobile.appendChild(yEl);
    const list = document.createElement('div');
    list.className = 'tlm-list';
    grp.forEach(b => {
      const ts = getTag(b);
      const dc = getDot(b);
      const row = document.createElement('div');
      row.className = 'tlm-item';
      row.innerHTML = `
        <span class="tlm-dot" style="width:${dc.size}px;height:${dc.size}px;border:${dc.border};"></span>
        <div class="tlm-cover"><div class="tlm-cover-ph"></div></div>
        <div class="tlm-info">
          <span class="card-tag" style="background:${ts.bg};color:${ts.c};">${ts.label}</span>
          <div class="card-title">${b.title}</div>
          <div class="card-author">${b.author}</div>
          ${b.isSeries && b.series ? `<div class="tlm-sub">${b.series.length} books</div>` : ''}
          ${b.reviewed ? `<div class="card-rating">${b.rating}</div>` : ''}
        </div>`;
      row.addEventListener('click', () => openModal(b));
      list.appendChild(row);
      const ph = row.querySelector('.tlm-cover-ph');
      fetchCover(b, url => {
        if (!url) return;
        const img = document.createElement('img');
        img.src = url; img.alt = b.title;
        img.onload = () => ph.replaceWith(img);
      });
    });
    tlMobile.appendChild(list);
  });
}


function openModal(b) {
  const ts = getTag(b);
  let seriesHtml = '';
  if (b.isSeries && b.series) {
    seriesHtml = `<div class="modal-series-list"><div class="modal-series-title">Books in series</div>${b.series.map(s=>`<div class="modal-series-book">${s}</div>`).join('')}</div>`;
  }

  document.getElementById('modalInner').innerHTML = `
    <div class="modal-cover-placeholder">Loading cover...</div>
    <span class="modal-tag" style="background:${ts.bg};color:${ts.c};">${ts.label}</span>
    <div class="modal-title">${b.title}</div>
    <div class="modal-author">${b.author}</div>
    <div class="modal-meta">
      <div class="modal-meta-item"><strong>Published:</strong> ${b.published}</div>
      <div class="modal-meta-item"><strong>Genre:</strong> ${b.subgenre}</div>
      ${b.isSeries ? `<div class="modal-meta-item"><strong>Books:</strong> ${b.series.length}</div>` : ''}
    </div>
    ${b.reviewed ? `<div class="modal-rating">${b.rating}</div>` : ''}
    ${b.reviewed && b.reviewLink ? `<a href="/swag${b.reviewLink}" class="modal-review-link">Read full review →</a>` : ''}
    ${seriesHtml}
  `;

  fetchCover(b, url => {
    const ph = document.querySelector('.modal-cover-placeholder');
    if (!ph) return;
    if (url) {
      const img = document.createElement('img');
      img.className = 'modal-cover';
      img.src = url;
      img.alt = b.title;
      img.onerror = () => ph.remove();
      img.onload = () => ph.replaceWith(img);
    } else {
      ph.textContent = 'Cover unavailable';
    }
  });

  document.getElementById('modalOverlay').classList.add('open');
}

document.getElementById('modalClose').addEventListener('click', () => document.getElementById('modalOverlay').classList.remove('open'));
document.getElementById('modalOverlay').addEventListener('click', e => { if(e.target.id==='modalOverlay') document.getElementById('modalOverlay').classList.remove('open'); });

const outer = document.getElementById('timelineOuter');
let down=false, sx, sl;
outer.addEventListener('mousedown', e => { down=true; sx=e.pageX-outer.offsetLeft; sl=outer.scrollLeft; });
outer.addEventListener('mouseleave', () => down=false);
outer.addEventListener('mouseup', () => down=false);
outer.addEventListener('mousemove', e => { if(!down)return; e.preventDefault(); outer.scrollLeft=sl-(e.pageX-outer.offsetLeft-sx); });
