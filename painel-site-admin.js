import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, signInWithEmailAndPassword, signInWithPopup, signInWithRedirect,
  getRedirectResult, GoogleAuthProvider, onAuthStateChanged, signOut,
  setPersistence, browserLocalPersistence
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limit,
  onSnapshot, deleteDoc, doc, updateDoc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyA8-Ab2dE48sVOhmT-HfxIL5_rzDMRdcCc",
  authDomain: "minkurosu.firebaseapp.com",
  projectId: "minkurosu",
  storageBucket: "minkurosu.firebasestorage.app",
  messagingSenderId: "290821725607",
  appId: "1:290821725607:web:5e39e561da53ac7c8a2a82",
  measurementId: "G-M7PWC6DDRH"
};

export const ALLOWED_EMAILS = [
  'mincruzm@gmail.com',
  'yasmincruzm@hotmail.com'
];

export function isAllowed(email) {
  return !!email && ALLOWED_EMAILS.includes(String(email).toLowerCase());
}

const IMGBB_API_KEY = '94a7816a5bcd01a3e4a2943ed77faecd';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop|Mobile/i.test(navigator.userAgent);
if (!isMobile) {
  provider.setCustomParameters({ prompt: 'select_account' });
}

export function msg(el, text, type = 'info') {
  if (!el) return;
  el.textContent = text;
  el.className = text ? `message ${type}` : 'message';
}

export const esc = v => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* ---- Crosspost helpers ---- */
const SETTINGS_KEY = 'crosspost_settings_v1';
const LIMITS = { bluesky: 300, x: 280, mastodon: 500 };
const ALLOWED_USER = 'minkurosu';

const isAllowedBsky = handle =>
  String(handle || '').replace(/^@/, '').toLowerCase().split('.')[0] === ALLOWED_USER;

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; }
  catch { return {}; }
}

function saveSettings(s) {
  if (s.bskyHandle && !isAllowedBsky(s.bskyHandle)) {
    throw new Error(`bluesky handle must be @${ALLOWED_USER}...`);
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

function isConfigured(network) {
  const s = loadSettings();
  if (network === 'bluesky') return !!(s.bskyHandle && s.bskyPassword);
  if (network === 'mastodon') return !!(s.mastoInstance && s.mastoToken);
  if (network === 'x') return true;
  return false;
}

function graphemeLength(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].length;
  }
  return [...text].length;
}

function validateLengths(text, networks) {
  const problems = [];
  const len = graphemeLength(text);
  for (const n of networks) {
    const max = n === 'mastodon' ? (loadSettings().mastoMax || LIMITS.mastodon) : LIMITS[n];
    if (len > max) problems.push(`${n}: ${len}/${max}`);
  }
  return problems;
}

async function readError(res) {
  try {
    const j = await res.json();
    return j.message || j.error_description || j.error || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

async function resolveImageBlob({ file, imageUrl }) {
  if (file) return file;
  if (!imageUrl) return null;
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    return blob.type.startsWith('image/') ? blob : null;
  } catch {
    return null;
  }
}

async function shrinkImage(blob, maxBytes = 950_000) {
  if (blob.size <= maxBytes) return blob;
  const bitmap = await createImageBitmap(blob);
  let scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  let quality = 0.9;

  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const out = await new Promise(r => canvas.toBlob(r, 'image/jpeg', quality));
    if (out && out.size <= maxBytes) return out;
    quality = Math.max(0.5, quality - 0.1);
    scale *= 0.85;
  }
  throw new Error('imagem muito grande para o bluesky');
}

const BSKY = 'https://bsky.social/xrpc';
let bskySession = null;

async function bskyLogin(force = false) {
  const s = loadSettings();
  if (!s.bskyHandle || !s.bskyPassword) throw new Error('credenciais bluesky não configuradas');
  if (bskySession && !force) return bskySession;

  const res = await fetch(`${BSKY}/com.atproto.server.createSession`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: s.bskyHandle.replace(/^@/, '').trim(),
      password: s.bskyPassword.trim(),
    }),
  });
  if (!res.ok) throw new Error(`bluesky login: ${await readError(res)}`);
  const sess = await res.json();
  if (!isAllowedBsky(sess.handle)) {
    throw new Error(`bloqueado: conta @${sess.handle}, apenas @${ALLOWED_USER}`);
  }
  bskySession = sess;
  return bskySession;
}

function buildFacets(text) {
  const enc = new TextEncoder();
  const facets = [];
  const byteIndex = charIdx => enc.encode(text.slice(0, charIdx)).length;

  for (const m of text.matchAll(/https?:\/\/[^\s<]+/g)) {
    const url = m[0].replace(/[).,;:!?'"\\]}]+$/, '');
    const start = m.index;
    facets.push({
      index: { byteStart: byteIndex(start), byteEnd: byteIndex(start + url.length) },
      features: [{ $type: 'app.bsky.richtext.facet#link', uri: url }],
    });
  }

  for (const m of text.matchAll(/(^|\s)#([\p{L}\p{N}_]+)/gu)) {
    const tag = m[2];
    if (/^\d+$/.test(tag)) continue;
    const start = m.index + m[1].length;
    const end = start + tag.length + 1;
    facets.push({
      index: { byteStart: byteIndex(start), byteEnd: byteIndex(end) },
      features: [{ $type: 'app.bsky.richtext.facet#tag', tag }],
    });
  }
  return facets;
}

async function bskyRequest(path, init, retry = true) {
  const sess = await bskyLogin();
  const res = await fetch(`${BSKY}/${path}`, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${sess.accessJwt}` },
  });
  if (res.status === 401 && retry) {
    await bskyLogin(true);
    return bskyRequest(path, init, false);
  }
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

async function fetchJson(url, ms = 5000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const RE_EMBED = {
  image: /\.(gif|png|jpe?g|webp|avif|svg)(\?\S*)?$/i,
  video: /\.(mp4|webm|ogv|mov)(\?\S*)?$/i,
  audio: /\.(mp3|wav|m4a|aac|flac|oga|ogg|opus)(\?\S*)?$/i,
  youtube: /(?:youtube\.com\/watch\?(?:\S*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{6,})/,
  vimeo: /vimeo\.com\/(?:video\/)?(\d{6,})/,
  spotify: /open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]+)/,
  soundcloud: /soundcloud\.com\/[\w-]+\/(?:sets\/)?[\w-]+/,
  apple: /music\.apple\.com\/[a-z]{2}\/(album|playlist|song)\/[^\s?#]+/i,
};

function stripTrailingPunctuation(url) {
  const trailChars = /[).,;:!?'"\\]}]$/;
  let core = url, trail = '';
  while (trailChars.test(core)) {
    const last = core.slice(-1);
    if (last === ')') {
      const opens = (core.match(/\(/g) || []).length;
      const closes = (core.match(/\)/g) || []).length;
      if (closes <= opens) break;
    }
    trail = last + trail;
    core = core.slice(0, -1);
  }
  return { core, trail };
}

function isEmbeddable(url) {
  return Object.values(RE_EMBED).some(re => re.test(url));
}

function isRichLink(url) {
  return ['youtube', 'vimeo', 'spotify', 'soundcloud', 'apple'].some(k => RE_EMBED[k].test(url));
}

function firstRichLink(text) {
  for (const m of text.matchAll(/https?:\/\/[^\s<]+/g)) {
    const { core } = stripTrailingPunctuation(m[0]);
    if (isRichLink(core)) return core;
  }
  return null;
}

async function buildBskyCard(text) {
  const link = firstRichLink(text);
  if (!link) return null;
  const q = encodeURIComponent(link);
  const meta = (RE_EMBED.spotify.test(link) && await fetchJson(`https://open.spotify.com/oembed?url=${q}`))
    || await fetchJson(`https://noembed.com/embed?url=${q}`);

  const host = new URL(link).hostname.replace(/^www\./, '');
  const card = {
    uri: link,
    title: String(meta?.title || host).slice(0, 300),
    description: String(meta?.author_name || meta?.provider_name || '').slice(0, 300),
  };

  if (meta?.thumbnail_url) {
    try {
      const res = await fetch(meta.thumbnail_url);
      if (res.ok) {
        const blob = await shrinkImage(await res.blob());
        const up = await bskyRequest('com.atproto.repo.uploadBlob', {
          method: 'POST',
          headers: { 'Content-Type': blob.type || 'image/jpeg' },
          body: blob,
        });
        card.thumb = up.blob;
      }
    } catch {}
  }
  return { $type: 'app.bsky.embed.external', external: card };
}

async function postToBluesky({ text, file, imageUrl }) {
  const sess = await bskyLogin();
  let finalText = text;
  let embed;

  const raw = await resolveImageBlob({ file, imageUrl });
  if (raw) {
    try {
      const blob = await shrinkImage(raw);
      const up = await bskyRequest('com.atproto.repo.uploadBlob', {
        method: 'POST',
        headers: { 'Content-Type': blob.type || 'image/jpeg' },
        body: blob,
      });
      embed = { $type: 'app.bsky.embed.images', images: [{ alt: '', image: up.blob }] };
    } catch {
      if (imageUrl && !finalText.includes(imageUrl)) finalText += `\n${imageUrl}`;
    }
  } else if (imageUrl && !finalText.includes(imageUrl)) {
    finalText += `\n${imageUrl}`;
  }

  if (!embed) {
    try { embed = await buildBskyCard(finalText); } catch {}
  }

  const record = { $type: 'app.bsky.feed.post', text: finalText, createdAt: new Date().toISOString() };
  const facets = buildFacets(finalText);
  if (facets.length) record.facets = facets;
  if (embed) record.embed = embed;

  const out = await bskyRequest('com.atproto.repo.createRecord', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo: sess.did, collection: 'app.bsky.feed.post', record }),
  });

  const rkey = out.uri.split('/').pop();
  return { uri: out.uri, url: `https://bsky.app/profile/${sess.handle}/post/${rkey}` };
}

function normalizeMastoInstance(raw) {
  let v = String(raw || '').trim().replace(/^https?:\/\//i, '');
  v = v.split(/[\/?#]/)[0];
  if (v.includes('@')) v = v.split('@').pop();
  return v.replace(/\.+$/, '').toLowerCase();
}

function mastoBase() {
  const s = loadSettings();
  if (!s.mastoInstance || !s.mastoToken) throw new Error('credenciais mastodon não configuradas');
  const host = normalizeMastoInstance(s.mastoInstance);
  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d+)?$/.test(host)) {
    throw new Error('instância mastodon inválida');
  }
  const scheme = /^http:\/\//i.test(s.mastoInstance.trim()) ? 'http' : 'https';
  return { base: `${scheme}://${host}`, token: s.mastoToken.trim() };
}

async function refreshMastodonLimit() {
  try {
    const { base } = mastoBase();
    const res = await fetch(`${base}/api/v2/instance`);
    if (!res.ok) return;
    const j = await res.json();
    const max = j?.configuration?.statuses?.max_characters;
    if (max) saveSettings({ ...loadSettings(), mastoMax: max });
  } catch {}
}

async function mastoUploadMedia(base, token, blob) {
  const form = new FormData();
  form.append('file', blob, blob.name || 'image');
  const res = await fetch(`${base}/api/v2/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error(`upload: ${await readError(res)}`);
  const media = await res.json();

  if (res.status === 202) {
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 1000));
      const check = await fetch(`${base}/api/v1/media/${media.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (check.status === 200) break;
    }
  }
  return media.id;
}

const mastoVerified = new Set();

async function assertMastodonIsMine(base, token) {
  const key = `${base}|${token}`;
  if (mastoVerified.has(key)) return;
  const res = await fetch(`${base}/api/v1/accounts/verify_credentials`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error('adicione a permissão read:accounts ao token');
  }
  if (!res.ok) throw new Error(`mastodon: ${await readError(res)}`);
  const me = await res.json();
  if (String(me.username || '').toLowerCase() !== ALLOWED_USER) {
    throw new Error(`bloqueado: conta @${me.username}, apenas @${ALLOWED_USER}`);
  }
  mastoVerified.add(key);
}

async function postToMastodon({ text, file, imageUrl }) {
  const { base, token } = mastoBase();
  await assertMastodonIsMine(base, token);
  let finalText = text;
  const mediaIds = [];

  const blob = await resolveImageBlob({ file, imageUrl });
  if (blob) {
    try { mediaIds.push(await mastoUploadMedia(base, token, blob)); }
    catch { if (imageUrl && !finalText.includes(imageUrl)) finalText += `\n${imageUrl}`; }
  } else if (imageUrl && !finalText.includes(imageUrl)) {
    finalText += `\n${imageUrl}`;
  }

  const body = { status: finalText, visibility: loadSettings().mastoVisibility || 'public' };
  if (mediaIds.length) body.media_ids = mediaIds;

  const res = await fetch(`${base}/api/v1/statuses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  return { url: j.url, id: j.id };
}

function openXWindow() {
  return window.open('about:blank', '_blank') || null;
}

function fillXWindow(win, { text, imageUrl }) {
  let t = text;
  if (imageUrl && !t.includes(imageUrl)) t += `\n${imageUrl}`;
  const url = `https://x.com/intent/post?text=${encodeURIComponent(t)}`;
  if (win && !win.closed) {
    win.location.href = url;
    return true;
  }
  return false;
}

async function crosspostAll({ networks, text, file, imageUrl }) {
  const tasks = [];
  if (networks.includes('bluesky')) tasks.push(['bluesky', postToBluesky({ text, file, imageUrl })]);
  if (networks.includes('mastodon')) tasks.push(['mastodon', postToMastodon({ text, file, imageUrl })]);

  const settled = await Promise.allSettled(tasks.map(t => t[1]));
  const results = {};
  settled.forEach((r, i) => {
    const name = tasks[i][0];
    results[name] = r.status === 'fulfilled'
      ? { ok: true, ...r.value }
      : { ok: false, error: r.reason?.message || String(r.reason) };
  });
  return results;
}

function buildEmbedHtml(url) {
  const u = esc(url);
  const media = 'max-width:100%;border-radius:10px;margin-top:10px;display:block;';
  const box = 'margin-top:10px;border-radius:10px;overflow:hidden;';
  const ratio = (src, title) => `<div style="margin-top:10px;border-radius:10px;overflow:hidden;position:relative;padding-top:56.25%;">
      <iframe src="${src}" title="${title}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>
    </div>`;
  const player = (src, height, allow) => `<div style="${box}">
      <iframe src="${src}" width="100%" height="${height}" frameborder="0" allow="${allow}" loading="lazy"></iframe>
    </div>`;

  if (RE_EMBED.image.test(url)) return `<img src="${u}" alt="" loading="lazy" style="${media}">`;
  if (RE_EMBED.video.test(url)) return `<video src="${u}" controls preload="metadata" style="${media}"></video>`;
  if (RE_EMBED.audio.test(url)) return `<audio src="${u}" controls preload="none" style="width:100%;margin-top:10px;display:block;"></audio>`;

  let m = url.match(RE_EMBED.youtube);
  if (m) return ratio(`https://www.youtube.com/embed/${m[1]}`, 'youtube');
  m = url.match(RE_EMBED.vimeo);
  if (m) return ratio(`https://player.vimeo.com/video/${m[1]}`, 'vimeo');
  m = url.match(RE_EMBED.spotify);
  if (m) {
    const height = (m[1] === 'track' || m[1] === 'episode') ? 152 : 352;
    return player(`https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`, height, 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
  }
  if (RE_EMBED.soundcloud.test(url)) {
    const height = /\/sets\//.test(url) ? 300 : 166;
    const src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23666666&auto_play=false&hide_related=true&show_comments=false`;
    return player(esc(src), height, 'autoplay');
  }
  m = url.match(RE_EMBED.apple);
  if (m) {
    const height = m[1] === 'song' ? 175 : 450;
    return player(esc(url.replace('://music.apple.com', '://embed.music.apple.com')), height, 'autoplay *; encrypted-media *; fullscreen *; clipboard-write');
  }
  return '';
}

function buildEmbeds(text) {
  const seen = new Set();
  let html = '';
  for (const m of text.matchAll(/(https?:\/\/[^\s<]+)/g)) {
    const { core } = stripTrailingPunctuation(m[1]);
    if (seen.has(core)) continue;
    seen.add(core);
    html += buildEmbedHtml(core);
  }
  return html;
}

function linkify(text) {
  return esc(text)
    .replace(/(https?:\/\/[^\s<]+)/g, raw => {
      const { core, trail } = stripTrailingPunctuation(raw);
      if (isEmbeddable(core)) return trail;
      return `<a href="${core}" target="_blank" rel="noopener">${core}</a>${trail}`;
    })
    .replace(/(^|\s)#([\p{L}\p{N}_]+)/gu, '$1<span style="color:#d4d4d4;text-decoration:underline;">#$2</span>');
}

function renderContent(text) {
  if (!text) return '';
  return `<p style="white-space:pre-wrap;word-wrap:break-word;">${linkify(text)}</p>${buildEmbeds(text)}`;
}

/* ---- Visitor Analytics & Mailbox (monochrome) ---- */
let myIp = null;
async function getMyIp() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal });
    clearTimeout(t);
    const data = await res.json();
    myIp = data.ip || null;
  } catch { myIp = null; }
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
  if (diff < 60) return `${diff}s atrás`;
  if (diff < 3600) return `${Math.floor(diff / 60)}min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
  return date.toLocaleDateString('pt-BR');
}

function scrollBar(pct) {
  if (pct == null) return '—';
  pct = Math.max(0, Math.min(100, Number(pct) || 0));
  const filled = Math.round(pct / 10);
  return '█'.repeat(filled) + '░'.repeat(10 - filled) + ` ${pct}%`;
}

function ipAvatar(ip) {
  if (!ip || ip === 'unknown') return '??';
  const parts = ip.split('.');
  return parts.length >= 2 ? parts[0].slice(-1) + parts[1].slice(-1) : ip.slice(0, 2);
}

function renderCard(d, exit, isMe) {
  const ts = d.timestamp?.toDate();
  const ago = timeAgo(ts);
  const location = [d.city, d.region, d.country]
    .filter(v => v && v !== 'unknown' && v !== '')
    .join(', ') || 'local desconhecido';

  const isNew = d.isNewVisitor || d.visitCount === 1;
  const visitLabel = isNew
    ? `<span class="vc-badge">novo</span>`
    : `<span class="vc-badge">visita #${esc(d.visitCount)}</span>`;

  const referrerDisplay = !d.referrer || d.referrer === 'direct'
    ? 'direto'
    : d.referrer.length > 36 ? d.referrer.slice(0, 36) + '…' : d.referrer;

  const activeTimeStr = exit?.activeTime != null ? fmtTime(exit.activeTime) : null;
  const clickStr = exit?.clickCount != null ? `${exit.clickCount} cliques` : null;
  const scrollStr = (exit?.maxScroll ?? d.maxScroll) != null ? scrollBar(exit?.maxScroll ?? d.maxScroll) : null;

  const pagesVisited = (d.pagesVisited && d.pagesVisited.length ? d.pagesVisited : [d.page]).filter(Boolean);
  const pagesHtml = pagesVisited.length > 1
    ? `<div class="vc-row"><span class="vc-key">páginas (${pagesVisited.length})</span><span class="vc-val">${pagesVisited.map(p => `<span class="vc-page-tag">${esc(p)}</span>`).join('')}</span></div>`
    : `<div class="vc-row"><span class="vc-key">página</span><span class="vc-val">${esc(d.page || '—')}</span></div>`;

  return `
  <div class="vc-card${isMe ? ' vc-card-me' : ''}">
    <div class="vc-header">
      <div class="vc-avatar">${esc(ipAvatar(d.ip))}</div>
      <div class="vc-header-info">
        <span class="vc-location">${esc(location)}${isMe ? '<span class="vc-me">eu</span>' : ''}</span>
        <span class="vc-ago">${ago}</span>
      </div>
      ${visitLabel}
    </div>
    <div class="vc-body">
      <div class="vc-row"><span class="vc-key">device</span><span class="vc-val">${esc(d.device || '—')} · ${esc(d.browser || '—')} · ${esc(d.os || '—')}</span></div>
      ${pagesHtml}
      <div class="vc-row"><span class="vc-key">origem</span><span class="vc-val">${esc(referrerDisplay)}</span></div>
      <div class="vc-divider"></div>
      <div class="vc-row"><span class="vc-key">scroll</span><span class="vc-val mono">${esc(scrollStr || '—')}</span></div>
      ${activeTimeStr ? `<div class="vc-row"><span class="vc-key">tempo</span><span class="vc-val">${esc(activeTimeStr)}</span></div>` : ''}
      ${clickStr ? `<div class="vc-row"><span class="vc-key">cliques</span><span class="vc-val">${esc(clickStr)}</span></div>` : ''}
    </div>
  </div>`;
}

function renderAnalytics(byIp) {
  const section = document.getElementById('analytics-section');
  if (!section) return;

  const all = Object.values(byIp);
  const total = all.length;
  const newV = all.filter(d => d.isNewVisitor || d.visitCount === 1).length;
  const returnV = total - newV;

  const pages = {}, countries = {}, devices = {}, browsers = {}, refs = {};
  all.forEach(d => {
    const pgs = (d.pagesVisited && d.pagesVisited.length ? d.pagesVisited : [d.page]).filter(Boolean);
    pgs.forEach(p => { pages[p] = (pages[p] || 0) + 1; });
    if (d.country && d.country !== 'unknown') countries[d.country] = (countries[d.country] || 0) + 1;
    if (d.device) devices[d.device] = (devices[d.device] || 0) + 1;
    if (d.browser) browsers[d.browser] = (browsers[d.browser] || 0) + 1;
    const r = (!d.referrer || d.referrer === 'direct') ? 'direto' : d.referrer;
    refs[r] = (refs[r] || 0) + 1;
  });

  const top = (obj, n = 5) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
  const tbl = (title, rows) => {
    if (!rows.length) return '';
    const max = rows[0][1];
    return `<div class="an-block"><span class="an-label">${title}</span>${
      rows.map(([k, v]) => {
        const pct = max ? Math.round((v / max) * 100) : 0;
        return `<div class="an-row"><span class="an-key">${esc(k)}</span><span class="an-bar" style="--pct:${pct}%"></span><span class="an-val">${v}</span></div>`;
      }).join('')
    }</div>`;
  };

  section.innerHTML = `
  <div class="an-stats">
    <div class="an-stat"><span class="an-n">${total}</span><span class="an-l">únicos</span></div>
    <div class="an-stat"><span class="an-n">${newV}</span><span class="an-l">novos</span></div>
    <div class="an-stat"><span class="an-n">${returnV}</span><span class="an-l">recorrentes</span></div>
  </div>
  <div class="an-grid">
    ${tbl('páginas', top(pages))}
    ${tbl('países', top(countries))}
    ${tbl('dispositivos', top(devices))}
    ${tbl('navegadores', top(browsers))}
    ${tbl('origens', top(refs))}
  </div>`;
}

let unsubVisitors = null;
let unsubExit = null;
let unsubMailbox = null;

function detachSiteListeners() {
  unsubVisitors?.(); unsubVisitors = null;
  unsubExit?.(); unsubExit = null;
  unsubMailbox?.(); unsubMailbox = null;
}

function loadVisitorTracker() {
  getMyIp();
  const container = document.getElementById('visitor-tracker');
  if (!container) return;

  const q = query(collection(db, 'visitors'), orderBy('timestamp', 'desc'), limit(300));
  const qExit = query(collection(db, 'visitors_exit'), orderBy('timestamp', 'desc'), limit(300));

  const exitMap = {};
  unsubExit = onSnapshot(qExit, snap => {
    snap.docs.forEach(docSnap => {
      const d = docSnap.data();
      const key = (d.sessionId || '') + (d.page || '');
      if (key && !exitMap[key]) exitMap[key] = d;
    });
  }, () => {});

  unsubVisitors = onSnapshot(q, snapshot => {
    if (snapshot.empty) {
      container.innerHTML = `<p class="tracker-empty">nenhum visitante ainda.</p>`;
      return;
    }

    const byIp = {};
    snapshot.docs.forEach(docSnap => {
      const d = docSnap.data();
      const hasIp = d.ip && d.ip !== 'unknown';
      const key = d.sessionId ? `sid:${d.sessionId}` : (hasIp ? d.ip : `doc:${docSnap.id}`);
      if (!byIp[key]) {
        byIp[key] = { ...d, pagesVisited: d.page ? [d.page] : [] };
      } else if (d.page && !byIp[key].pagesVisited.includes(d.page)) {
        byIp[key].pagesVisited.push(d.page);
      }
    });

    renderAnalytics(byIp);

    const sorted = Object.values(byIp).sort((a, b) => {
      const ta = a.timestamp?.toDate?.()?.getTime() || (a.timestamp?.seconds ? a.timestamp.seconds * 1000 : Date.now());
      const tb = b.timestamp?.toDate?.()?.getTime() || (b.timestamp?.seconds ? b.timestamp.seconds * 1000 : Date.now());
      return tb - ta;
    });

    container.innerHTML = sorted.slice(0, 60).map(d => {
      const exit = exitMap[(d.sessionId || '') + (d.page || '')] || {};
      const isMe = (myIp && d.ip === myIp) || d.isAdmin === true;
      return renderCard(d, exit, isMe);
    }).join('');
  }, err => {
    container.innerHTML = `<p class="tracker-empty">erro ao carregar visitantes: ${esc(err.code || err.message)}</p>`;
  });
}

function loadMailbox() {
  const container = document.getElementById('mailbox-list');
  if (!container) return;

  const q = query(collection(db, 'mailbox'), orderBy('timestamp', 'desc'));
  unsubMailbox = onSnapshot(q, snapshot => {
    if (snapshot.empty) {
      container.innerHTML = `<p class="tracker-empty">nenhuma mensagem ainda.</p>`;
      return;
    }

    container.innerHTML = snapshot.docs.map(docSnap => {
      const d = docSnap.data();
      const id = docSnap.id;
      const ts = d.timestamp?.toDate();
      const ago = ts
        ? ts.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—';

      return `
      <div class="mb-card" data-id="${esc(id)}">
        <div class="mb-msg">${esc(d.message || '')}</div>
        <div class="mb-meta">
          <span class="mono">${esc(d.ip || 'desconhecido')} · ${ago}</span>
          <button type="button" class="btn-sm mb-delete" data-id="${esc(id)}">excluir</button>
        </div>
      </div>`;
    }).join('');

    container.querySelectorAll('.mb-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('excluir esta mensagem?')) return;
        try { await deleteDoc(doc(db, 'mailbox', btn.dataset.id)); }
        catch (err) { alert('erro ao excluir: ' + err.message); }
      });
    });
  }, err => {
    container.innerHTML = `<p class="tracker-empty">erro ao carregar mensagens: ${esc(err.code || err.message)}</p>`;
  });
}

function loadLiveTrafficFeed() {
  const container = document.getElementById('ltf-widget-container');
  if (!container) return;
  container.innerHTML = '';

  const widgetUrl = 'https://cdn.livetrafficfeed.com/static/v5/live.js?bc=1b1b1b&tc=e5e5e5&brd1=3f3f3f&lnk=d4d4d4&hc=e5e5e5&hfc=1b1b1b&nc=a3a3a3&vv=409&tft=10&ro=0&tz=America%2FSao_Paulo&res=1&l=https%3A%2F%2Fminkurosu.site%2F';
  const frame = document.createElement('iframe');
  frame.title = 'live traffic feed - minkurosu.site';
  frame.style.cssText = 'display:block;width:100%;max-width:640px;height:380px;border:0;background:transparent;';
  frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;}</style></head><body>'
    + '<script type="text/javascript" src="https://livetrafficfeed.com/static/v5/livetrafficfeed.js"><\/script>'
    + '<script type="text/javascript" src="' + widgetUrl + '"><\/script>'
    + '</body></html>';

  frame.addEventListener('load', () => {
    let frameDoc;
    try { frameDoc = frame.contentDocument; } catch { return; }
    if (!frameDoc || !frameDoc.body) return;
    const fit = () => {
      const h = frameDoc.body.scrollHeight;
      if (h > 40) frame.style.height = h + 'px';
    };
    fit();
    setTimeout(fit, 1200);
    setTimeout(fit, 3500);
  });

  container.appendChild(frame);
}

async function uploadImageToImgBB(file) {
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const form = new FormData();
  form.append('key', IMGBB_API_KEY);
  form.append('image', base64);

  const res = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body: form });
  if (!res.ok) throw new Error(`imgbb retornou ${res.status}`);
  const json = await res.json();
  if (!json.success || !json.data?.url) throw new Error(json.error?.message || 'falha no upload imgbb');
  return json.data.url;
}

const XP_NETS = ['bluesky', 'mastodon', 'x'];

function selectedNetworks(prefix) {
  const ids = {
    bluesky: `${prefix}-crosspost-bsky`,
    mastodon: `${prefix}-crosspost-mastodon`,
    x: `${prefix}-crosspost-x`
  };
  return XP_NETS.filter(n => document.getElementById(ids[n])?.checked);
}

function checkCrosspost(networks, text) {
  const problems = validateLengths(text, networks);
  if (problems.length) return `texto muito longo (${problems.join(' · ')}).`;
  const missing = networks.filter(n => !isConfigured(n));
  if (missing.length) return `configure as contas de crosspost ou desmarque: ${missing.join(', ')}`;
  return '';
}

async function runCrosspost({ networks, text, file, imageUrl, xWin, refs }) {
  const results = {};
  const apiNets = networks.filter(n => n !== 'x');
  if (apiNets.length) {
    Object.assign(results, await crosspostAll({ networks: apiNets, text, file, imageUrl }));
  }
  if (networks.includes('x')) {
    results.x = fillXWindow(xWin, { text, imageUrl })
      ? { ok: true }
      : { ok: false, error: 'popup bloqueado' };
  }

  const upd = {};
  for (const [n, r] of Object.entries(results)) {
    if (r.ok && r.url) upd[`crossposted.${n}`] = { url: r.url };
  }
  if (Object.keys(upd).length) {
    for (const ref of refs) {
      try { await updateDoc(ref, upd); } catch {}
    }
  }
  return results;
}

let previewObjectUrl = null;
function updatePreview() {
  const box = document.getElementById('post-preview');
  if (!box) return;
  const content = (document.getElementById('post-content')?.value || '').trim();
  const imgUrl = (document.getElementById('post-image-url')?.value || '').trim();
  const file = document.getElementById('post-image-file')?.files?.[0];
  const imgStyle = 'max-width:100%;border-radius:10px;margin-top:10px;display:block;';

  if (previewObjectUrl) { URL.revokeObjectURL(previewObjectUrl); previewObjectUrl = null; }
  let html = renderContent(content);
  if (/^https?:\/\//i.test(imgUrl)) {
    html += isEmbeddable(imgUrl)
      ? buildEmbeds(imgUrl)
      : `<img src="${esc(imgUrl)}" alt="" style="${imgStyle}" onerror="this.remove()">`;
  }
  if (file) {
    previewObjectUrl = URL.createObjectURL(file);
    html += `<img src="${previewObjectUrl}" alt="" style="${imgStyle}">`;
  }
  box.innerHTML = html || '<p class="tracker-empty">a prévia com os embeds aparece aqui</p>';
}

function resetPostForm() {
  ['post-content', 'post-image-url', 'post-image-file'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['post-crosspost-mastodon', 'post-crosspost-bsky', 'post-crosspost-x', 'post-crosspost-rss']
    .forEach(id => { const cb = document.getElementById(id); if (cb) cb.checked = true; });
  updatePreview();
}

/* ---- Auth + Tab Init ---- */
setPersistence(auth, browserLocalPersistence).catch(() => {});

getRedirectResult(auth)
  .then(cred => {
    if (!cred) return;
    if (!isAllowed(cred.user.email)) {
      signOut(auth);
      msg(document.getElementById('login-message'), 'acesso negado.', 'error');
      return;
    }
    localStorage.setItem('min_admin', '1');
    localStorage.setItem('mku_admin', '1');
  })
  .catch(err => {
    msg(document.getElementById('login-message'), `erro no login: ${err.code || err.message}`, 'error');
  });

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const loginEmailForm = document.getElementById('login-email-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginMessage = document.getElementById('login-message');
  const appShell = document.getElementById('app-shell');
  const userEmailLabel = document.getElementById('user-email-label');
  const logoutBtn = document.getElementById('logout-btn');
  const googleLoginBtn = document.getElementById('google-login-btn');

  let ltfLoaded = false;

  onAuthStateChanged(auth, user => {
    if (user) {
      if (!isAllowed(user.email)) {
        signOut(auth);
        msg(loginMessage, 'acesso negado para este email.', 'error');
        return;
      }

      loginForm?.classList.add('hidden');
      appShell?.classList.remove('hidden');
      if (userEmailLabel) userEmailLabel.textContent = user.email || 'admin';

      if (!ltfLoaded) {
        ltfLoaded = true;
        loadLiveTrafficFeed();
      }

      detachSiteListeners();
      loadVisitorTracker();
      loadMailbox();

      window.dispatchEvent(new CustomEvent('painel:auth', { detail: { user } }));
    } else {
      ltfLoaded = false;
      detachSiteListeners();
      appShell?.classList.add('hidden');
      loginForm?.classList.remove('hidden');
      window.dispatchEvent(new CustomEvent('painel:auth', { detail: { user: null } }));
    }
  });

  loginEmailForm?.addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const cred = await signInWithEmailAndPassword(auth, loginEmail.value.trim(), loginPassword.value);
      if (!isAllowed(cred.user.email)) {
        await signOut(auth);
        msg(loginMessage, 'acesso negado.', 'error');
        return;
      }
      localStorage.setItem('min_admin', '1');
      localStorage.setItem('mku_admin', '1');
      msg(loginMessage, 'logado!', 'success');
    } catch (err) {
      msg(loginMessage, `erro: ${err.message}`, 'error');
    }
  });

  googleLoginBtn?.addEventListener('click', async () => {
    msg(loginMessage, 'abrindo login google...', 'info');
    if (isMobile) {
      try { await signInWithRedirect(auth, provider); }
      catch (err) { msg(loginMessage, `erro: ${err.code || err.message}`, 'error'); }
      return;
    }

    try {
      const cred = await signInWithPopup(auth, provider);
      if (!isAllowed(cred.user.email)) {
        await signOut(auth);
        msg(loginMessage, 'acesso negado. use uma conta autorizada.', 'error');
        return;
      }
      localStorage.setItem('min_admin', '1');
      localStorage.setItem('mku_admin', '1');
      msg(loginMessage, 'logado!', 'success');
    } catch (err) {
      const popupIssues = ['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/operation-not-supported-in-this-environment'];
      if (popupIssues.includes(err.code)) {
        msg(loginMessage, 'redirecionando para o google...', 'info');
        try { await signInWithRedirect(auth, provider); }
        catch (err2) { msg(loginMessage, `erro: ${err2.code || err2.message}`, 'error'); }
        return;
      }
      msg(loginMessage, `erro: ${err.code || err.message}`, 'error');
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('min_admin');
      localStorage.removeItem('mku_admin');
      msg(loginMessage, 'saiu da conta.', 'info');
    } catch (err) {
      msg(loginMessage, `erro ao sair: ${err.message}`, 'error');
    }
  });

  /* ---- Crosspost credentials ---- */
  const bskyPass = document.getElementById('bsky-app-password');
  const bskyCredMsg = document.getElementById('bsky-cred-message');
  const mastoInstance = document.getElementById('masto-instance');
  const mastoToken = document.getElementById('masto-token');
  const mastoCredMsg = document.getElementById('masto-cred-message');

  const xpSaved = loadSettings();
  if (bskyPass) bskyPass.value = xpSaved.bskyPassword || '';
  if (mastoInstance) mastoInstance.value = normalizeMastoInstance(xpSaved.mastoInstance);
  if (mastoToken) mastoToken.value = xpSaved.mastoToken || '';

  document.getElementById('save-bsky-btn')?.addEventListener('click', () => {
    try {
      saveSettings({ ...loadSettings(), bskyHandle: 'minkurosu.bsky.social', bskyPassword: (bskyPass?.value || '').trim() });
      msg(bskyCredMsg, '✓ salvo neste navegador.', 'success');
    } catch (err) {
      msg(bskyCredMsg, `erro: ${err.message}`, 'error');
    }
  });

  document.getElementById('save-masto-btn')?.addEventListener('click', () => {
    try {
      const host = normalizeMastoInstance(mastoInstance?.value);
      if (mastoInstance) mastoInstance.value = host;
      saveSettings({ ...loadSettings(), mastoInstance: host, mastoToken: (mastoToken?.value || '').trim() });
      msg(mastoCredMsg, '✓ salvo neste navegador.', 'success');
      refreshMastodonLimit();
    } catch (err) {
      msg(mastoCredMsg, `erro: ${err.message}`, 'error');
    }
  });

  /* ---- Post & Dream publishing ---- */
  const postContent = document.getElementById('post-content');
  const postImageUrl = document.getElementById('post-image-url');
  const postImageFile = document.getElementById('post-image-file');
  const publishBtn = document.getElementById('publish-post-btn');
  const postMsg = document.getElementById('post-message');

  [postContent, postImageUrl, postImageFile].forEach(el => {
    el?.addEventListener('input', updatePreview);
    el?.addEventListener('change', updatePreview);
  });

  publishBtn?.addEventListener('click', async () => {
    const content = (postContent?.value || '').trim();
    const enteredUrl = (postImageUrl?.value || '').trim();
    const file = postImageFile?.files[0];

    if (!content && !enteredUrl && !file) {
      msg(postMsg, 'escreva algo primeiro.', 'error');
      return;
    }

    const networks = selectedNetworks('post');
    const xpError = checkCrosspost(networks, content);
    if (xpError) {
      msg(postMsg, xpError, 'error');
      if (networks.some(n => !isConfigured(n))) document.getElementById('xp-accounts')?.setAttribute('open', '');
      return;
    }

    const inRss = !!document.getElementById('post-crosspost-rss')?.checked;
    const xWin = networks.includes('x') ? openXWindow() : null;

    try {
      msg(postMsg, 'publicando...', 'info');
      let fileUrl = '';
      if (file) {
        msg(postMsg, 'enviando imagem...', 'info');
        fileUrl = await uploadImageToImgBB(file);
      }

      const parts = [];
      if (content) parts.push(content);
      if (enteredUrl) parts.push(enteredUrl);
      if (fileUrl) parts.push(fileUrl);
      const finalContent = parts.join('\n');

      const postRef = await addDoc(collection(db, 'posts'), {
        content: finalContent,
        imageUrl: fileUrl || enteredUrl || '',
        type: 'personal',
        profile: 'personal',
        rss: inRss,
        timestamp: serverTimestamp()
      });

      resetPostForm();

      if (networks.length) {
        msg(postMsg, 'publicado no site! enviando para redes...', 'info');
        const results = await runCrosspost({
          networks, text: content, file, imageUrl: fileUrl || enteredUrl, xWin, refs: [postRef]
        });
        const summary = Object.entries(results).map(([n, r]) => r.ok ? `✓ ${n}` : `✗ ${n}: ${r.error}`).join(' · ');
        const failed = Object.values(results).some(r => !r.ok);
        msg(postMsg, summary ? `post publicado! ${summary}` : 'post publicado!', failed ? 'error' : 'success');
      } else {
        msg(postMsg, 'post publicado no site!', 'success');
      }
    } catch (err) {
      if (xWin && !xWin.closed) xWin.close();
      msg(postMsg, `erro: ${err.message}`, 'error');
    }
  });

  const dreamContent = document.getElementById('dream-content');
  const publishDream = document.getElementById('publish-dream-btn');
  const dreamMsg = document.getElementById('dream-message');

  publishDream?.addEventListener('click', async () => {
    const content = (dreamContent?.value || '').trim();
    if (!content) { msg(dreamMsg, 'escreva algo primeiro.', 'error'); return; }
    try {
      msg(dreamMsg, 'salvando...', 'info');
      await addDoc(collection(db, 'dreams'), { content, timestamp: serverTimestamp() });
      msg(dreamMsg, 'sonho salvo!', 'success');
      if (dreamContent) dreamContent.value = '';
    } catch (err) {
      msg(dreamMsg, `erro: ${err.message}`, 'error');
    }
  });
});
