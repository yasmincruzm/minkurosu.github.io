import { getFirestore, collection, query, orderBy, limit, onSnapshot, deleteDoc, doc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const CITY_STATS_COLLECTION = 'city_stats';

const esc = v => String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function safeImg(u) {
    const s = String(u || '');
    return /^https?:\/\//i.test(s) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(s) ? s : '';
}

let myIp = null;

async function getMyIp() {
    try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 2500);
        const res  = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal });
        clearTimeout(t);
        const data = await res.json();
        myIp = data.ip || null;
    } catch { myIp = null; }
}

function countryFlag(cc) {
    if (!cc || cc.length !== 2) return '🌐';
    return [...cc.toUpperCase()]
        .map(c => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65))
        .join('');
}

function fmtTime(seconds) {
    if (seconds == null || seconds < 0) return null;
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function timeAgo(date) {
    if (!date) return '—';
    const diff = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diff < 60)    return `${diff}s atrás`;
    if (diff < 3600)  return `${Math.floor(diff / 60)}min atrás`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
    return date.toLocaleDateString('pt-BR');
}

function scrollBar(pct) {
    if (pct == null) return '—';
    pct = Math.max(0, Math.min(100, Number(pct) || 0));
    const filled = Math.round(pct / 10);
    return '█'.repeat(filled) + '░'.repeat(10 - filled) + ` ${pct}%`;
}

function deviceIcon(d) {
    if (d === 'Mobile') return '📱';
    if (d === 'Tablet') return '💻';
    return '🖥️';
}

function browserIcon(b) {
    return ({ Chrome: '🟡', Firefox: '🟠', Safari: '🔵', Edge: '🟢', Opera: '🔴' })[b] || '🌐';
}

function ipAvatar(ip) {
    if (!ip || ip === 'unknown') return '??';
    const parts = ip.split('.');
    if (parts.length >= 2) return parts[0].slice(-1) + parts[1].slice(-1);
    return ip.slice(0, 2);
}

function ipColor(ip) {
    if (!ip) return '#534F4A';
    let hash = 0;
    for (const c of ip) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffffff;
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 30%, 35%)`;
}

function renderCard(d, exit, isMe) {
    const flag     = countryFlag(d.cc || '');
    const ts       = d.timestamp?.toDate();
    const ago      = timeAgo(ts);
    const location = [d.city, d.region, d.country]
        .filter(v => v && v !== 'unknown' && v !== '')
        .join(', ') || 'localização desconhecida';

    const isNew    = d.isNewVisitor || d.visitCount === 1;
    const visitLabel = isNew
        ? `<span class="vc-badge vc-badge-new">novo visitante</span>`
        : `<span class="vc-badge vc-badge-return">visita #${esc(d.visitCount)}</span>`;

    const firstVisitLine = d.firstVisit && !isNew
        ? `<div class="vc-row"><span class="vc-key">1ª visita</span><span class="vc-val">${new Date(d.firstVisit).toLocaleDateString('pt-BR')}</span></div>`
        : '';

    const referrerDisplay = !d.referrer || d.referrer === 'direct'
        ? 'direto'
        : d.referrer.length > 35 ? d.referrer.slice(0, 35) + '…' : d.referrer;

    const activeTimeStr = exit?.activeTime != null ? fmtTime(exit.activeTime) : null;
    const clickStr      = exit?.clickCount  != null ? `${exit.clickCount} cliques` : null;
    const scrollStr     = (exit?.maxScroll ?? d.maxScroll) != null ? scrollBar(exit?.maxScroll ?? d.maxScroll) : null;

    const avatar    = ipAvatar(d.ip);
    const avatarBg  = isMe ? '#3a3330' : ipColor(d.ip);
    const meBadge   = isMe ? `<span class="vc-me">👑 eu</span>` : '';

    const pagesVisited = (d.pagesVisited && d.pagesVisited.length ? d.pagesVisited : [d.page]).filter(Boolean);
    const pagesHtml = pagesVisited.length > 1
        ? `<div class="vc-row" style="align-items:flex-start;">
               <span class="vc-key">páginas (${pagesVisited.length})</span>
               <span class="vc-val">${pagesVisited.map(p => `<span class="vc-page-tag">${esc(p)}</span>`).join('')}</span>
           </div>`
        : `<div class="vc-row"><span class="vc-key">página</span><span class="vc-val">${esc(d.page || '—')}</span></div>`;

    return `
    <div class="vc-card${isMe ? ' vc-card-me' : ''}" data-ip="${esc(d.ip)}">
        <div class="vc-header">
            <div class="vc-avatar" style="background:${avatarBg}">${esc(avatar)}</div>
            <div class="vc-header-info">
                <span class="vc-location">${flag} ${esc(location)}${meBadge}</span>
                <span class="vc-ago">${ago}</span>
            </div>
            ${visitLabel}
        </div>
        <div class="vc-body">
            <div class="vc-row"><span class="vc-key">dispositivo</span><span class="vc-val">${deviceIcon(d.device)} ${esc(d.device)} · ${browserIcon(d.browser)} ${esc(d.browser)} · ${esc(d.os)}</span></div>
            ${pagesHtml}
            <div class="vc-row"><span class="vc-key">origem</span><span class="vc-val">${esc(referrerDisplay)}</span></div>
            <div class="vc-row"><span class="vc-key">idioma</span><span class="vc-val">${esc(d.lang || '—')}</span></div>
            ${firstVisitLine}
            <div class="vc-divider"></div>
            <div class="vc-row"><span class="vc-key">scroll</span><span class="vc-val vc-mono">${esc(scrollStr || '—')}</span></div>
            ${activeTimeStr ? `<div class="vc-row"><span class="vc-key">tempo ativo</span><span class="vc-val">${esc(activeTimeStr)}</span></div>` : ''}
            ${clickStr      ? `<div class="vc-row"><span class="vc-key">cliques</span><span class="vc-val">${esc(clickStr)}</span></div>` : ''}
        </div>
    </div>`;
}

function renderAnalytics(byIp) {
    const section = document.getElementById('analytics-section');
    if (!section) return;

    const all = Object.values(byIp);
    const total   = all.length;
    const newV    = all.filter(d => d.isNewVisitor || d.visitCount === 1).length;
    const returnV = total - newV;

    const pages    = {}, countries = {}, devices = {}, browsers = {}, refs = {};
    all.forEach(d => {
        const pgs = (d.pagesVisited && d.pagesVisited.length ? d.pagesVisited : [d.page]).filter(Boolean);
        pgs.forEach(p => { pages[p] = (pages[p] || 0) + 1; });

        if (d.country && d.country !== 'unknown') countries[d.country] = (countries[d.country] || 0) + 1;
        if (d.device)  devices[d.device]   = (devices[d.device]   || 0) + 1;
        if (d.browser) browsers[d.browser] = (browsers[d.browser] || 0) + 1;
        const r = (!d.referrer || d.referrer === 'direct') ? 'direto' : d.referrer;
        refs[r] = (refs[r] || 0) + 1;
    });

    const top = (obj, n = 5) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
    const bar = (v, max) => {
        const pct = max ? Math.round((v / max) * 100) : 0;
        return `<span class="an-bar" style="--pct:${pct}%"></span>`;
    };
    const tbl = (title, rows) => {
        if (!rows.length) return '';
        const max = rows[0][1];
        return `<div class="an-block"><span class="an-label">${title}</span>${
            rows.map(([k, v]) => `<div class="an-row"><span class="an-key">${esc(k)}</span>${bar(v, max)}<span class="an-val">${v}</span></div>`).join('')
        }</div>`;
    };

    section.innerHTML = `
    <div class="an-stats">
        <div class="an-stat"><span class="an-n">${total}</span><span class="an-l">visitantes únicos</span></div>
        <div class="an-stat"><span class="an-n">${newV}</span><span class="an-l">novos</span></div>
        <div class="an-stat"><span class="an-n">${returnV}</span><span class="an-l">retornos</span></div>
    </div>
    <div class="an-grid">
        ${tbl('páginas', top(pages))}
        ${tbl('países', top(countries))}
        ${tbl('dispositivos', top(devices))}
        ${tbl('navegadores', top(browsers))}
        ${tbl('origem', top(refs))}
    </div>`;
}

function renderCityList(rows) {
    const container = document.getElementById('city-list');
    if (!container) return;

    if (!rows.length) {
        container.innerHTML = `<p class="tracker-empty">nenhuma cidade registrada ainda.</p>`;
        return;
    }

    container.innerHTML = rows.map(d => {
        const flag = countryFlag(d.cc || '');
        const location = [d.city, d.region, d.country]
            .filter(v => v && v !== 'unknown' && v !== '')
            .join(', ') || 'localização desconhecida';
        const last = d.lastVisit?.toDate ? d.lastVisit.toDate().toLocaleDateString('pt-BR') : '—';

        return `
        <div class="city-row">
            <span class="city-flag">${flag}</span>
            <span class="city-name">${esc(location)}</span>
            <span class="city-count">${esc(d.count || 1)}x</span>
            <span class="city-last">${last}</span>
        </div>`;
    }).join('');
}

export async function loadCityList(app) {
    const db        = getFirestore(app);
    const container = document.getElementById('city-list');
    if (!container) return;

    const q = query(collection(db, CITY_STATS_COLLECTION), orderBy('count', 'desc'), limit(1000));

    onSnapshot(q, snapshot => {
        const rows = snapshot.docs.map(doc => doc.data());
        renderCityList(rows);
    }, err => {
        console.warn('loadCityList:', err);
        container.innerHTML = `<p class="tracker-empty">erro ao carregar cidades.</p>`;
    });
}

function renderDrawingCard(meta, id) {
    const flag = countryFlag(meta.cc || '');
    const ts   = meta.timestamp?.toDate ? meta.timestamp.toDate() : null;
    const ago  = timeAgo(ts);
    const location = [meta.city, meta.region, meta.country]
        .filter(v => v && v !== 'unknown' && v !== '')
        .join(', ') || 'localização desconhecida';

    return `
    <div class="dw-card" data-id="${esc(id)}">
        <img class="dw-img" src="${esc(safeImg(meta.imageUrl))}" alt="desenho" loading="lazy">
        <div class="dw-body">
            <div class="vc-row"><span class="vc-key">local</span><span class="vc-val">${flag} ${esc(location)}</span></div>
            <div class="vc-row"><span class="vc-key">ip</span><span class="vc-val vc-mono">${esc(meta.ip || 'unknown')}</span></div>
            <div class="vc-row"><span class="vc-key">dispositivo</span><span class="vc-val">${deviceIcon(meta.device)} ${esc(meta.device || '—')} · ${browserIcon(meta.browser)} ${esc(meta.browser || '—')} · ${esc(meta.os || '—')}</span></div>
            <div class="vc-row"><span class="vc-key">quando</span><span class="vc-val">${ago}</span></div>
        </div>
        <button class="dw-delete" data-id="${esc(id)}">deletar</button>
    </div>`;
}

export async function loadDrawings(app) {
    const db        = getFirestore(app);
    const container = document.getElementById('drawings-list');
    if (!container) return;

    const q = query(collection(db, 'drawings_meta'), orderBy('timestamp', 'desc'), limit(300));

    onSnapshot(q, snapshot => {
        if (snapshot.empty) {
            container.innerHTML = `<p class="tracker-empty">nenhum desenho ainda.</p>`;
            return;
        }

        container.innerHTML = snapshot.docs.map(d => renderDrawingCard(d.data(), d.id)).join('');

        container.querySelectorAll('.dw-delete').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!confirm('deletar esse desenho?')) return;
                try {
                    await deleteDoc(doc(db, 'drawings_meta', btn.dataset.id));
                    await deleteDoc(doc(db, 'drawings', btn.dataset.id));
                } catch (err) {
                    alert('erro ao deletar: ' + err.message);
                }
            });
        });
    }, err => {
        console.warn('loadDrawings:', err);
        container.innerHTML = `<p class="tracker-empty">erro ao carregar desenhos.</p>`;
    });
}

export async function loadVisitorTracker(app) {
    getMyIp(); // sem await: não trava o carregamento

    const db        = getFirestore(app);
    const container = document.getElementById('visitor-tracker');
    if (!container) return;

    const q     = query(collection(db, 'visitors'),      orderBy('timestamp', 'desc'), limit(500));
    const qExit = query(collection(db, 'visitors_exit'), orderBy('timestamp', 'desc'), limit(400));

    const exitMap = {};
    onSnapshot(qExit, snap => {
        snap.docs.forEach(doc => {
            const d = doc.data();
            const key = (d.sessionId || '') + (d.page || '');
            if (key && !exitMap[key]) exitMap[key] = d;
        });
    }, err => {
        console.warn('[tracker] visitors_exit error:', err.code, err.message);
    });

    onSnapshot(q, snapshot => {
        if (snapshot.empty) {
            container.innerHTML = `<p class="tracker-empty">nenhum visitante ainda.</p>`;
            return;
        }

        const byIp = {};
        snapshot.docs.forEach(doc => {
            const d = doc.data();
            const hasIp = d.ip && d.ip !== 'unknown';
            const key = d.sessionId ? `sid:${d.sessionId}` : (hasIp ? d.ip : `doc:${doc.id}`);

            if (!byIp[key]) {
                byIp[key] = { ...d, pagesVisited: d.page ? [d.page] : [] };
            } else if (d.page && !byIp[key].pagesVisited.includes(d.page)) {
                byIp[key].pagesVisited.push(d.page);
            }
        });

        try {
        renderAnalytics(byIp);

        const sorted = Object.values(byIp).sort((a, b) => {
            const ta = a.timestamp?.toDate?.()?.getTime() || (a.timestamp?.seconds ? a.timestamp.seconds * 1000 : Date.now());
            const tb = b.timestamp?.toDate?.()?.getTime() || (b.timestamp?.seconds ? b.timestamp.seconds * 1000 : Date.now());
            return tb - ta;
        });

        const html = sorted.map(d => {
            const exit = exitMap[(d.sessionId || '') + (d.page || '')] || {};
            const isMe = (myIp && d.ip === myIp) || d.isAdmin === true;
            return renderCard(d, exit, isMe);
        }).join('');

        container.innerHTML = html;
        } catch (e) {
            console.error('[tracker] render error:', e);
            container.innerHTML = `<p class="tracker-empty" style="color:#bf6a6a;">erro ao renderizar: ${esc(e.message)}</p>`;
        }
    }, err => {
        console.error('[tracker] visitors error:', err.code, err.message);
        container.innerHTML = `<p class="tracker-empty" style="color:#bf6a6a;">erro ao carregar visitas: ${err.code || err.message}<br><small>verifique as regras do Firestore no Firebase Console</small></p>`;
    });
}