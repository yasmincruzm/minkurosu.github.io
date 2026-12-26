(function () {
if (window.siteScriptLoaded) return;
window.siteScriptLoaded = true;


const DESIGN_WIDTH = 1400;     
const MAX_ZOOM = 5;


const EXTRA_SCRIPTS = [
  
];

function loadExtraScripts() {
    EXTRA_SCRIPTS.forEach(({ src, module }) => {
        if (document.querySelector('script[src="' + src + '"]')) return;
        const el = document.createElement('script');
        el.src = src;
        if (module) el.type = 'module';
        document.head.appendChild(el);
    });
}

function lockViewport() {
    try {
        if (window.__viewportLocked) return;
        window.__viewportLocked = true;

        const isTouch = (navigator.maxTouchPoints || 0) > 0 &&
            window.matchMedia('(pointer: coarse)').matches;
        if (!isTouch) return;                      

        const landscape = window.matchMedia('(orientation: landscape)').matches;
        const deviceWidth = landscape
            ? Math.max(screen.width, screen.height)
            : Math.min(screen.width, screen.height);

        let content;
        if (deviceWidth >= DESIGN_WIDTH) {
            content = 'width=device-width, initial-scale=1, maximum-scale=' + MAX_ZOOM + ', user-scalable=yes';
        } else {
            const scale = Math.floor((deviceWidth / DESIGN_WIDTH) * 1000) / 1000;
            content = 'width=' + DESIGN_WIDTH +
                ', initial-scale=' + scale +
                ', minimum-scale=' + scale +
                ', maximum-scale=' + MAX_ZOOM +
                ', user-scalable=yes';
        }

        let meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
    } catch (e) { console.error('[viewport]', e); }
}
lockViewport();  


function initCrt() {
    try {
        const crt = document.querySelector('.crt');
        const vv = window.visualViewport;
        if (!crt || !vv || crt.dataset.crtBound) return;
        crt.dataset.crtBound = '1';

        let raf = 0;
        const update = () => {
            raf = 0;
            const scale = vv.scale || 1;
            const still = Math.abs(scale - 1) < 0.01 && !vv.offsetLeft && !vv.offsetTop;

            if (still) {
                ['width', 'height', 'transform'].forEach(p => crt.style.removeProperty(p));
                crt.style.removeProperty('--crtLine');
                return;
            }
            crt.style.width = Math.ceil(vv.width * scale) + 'px';
            crt.style.height = Math.ceil(vv.height * scale) + 'px';
            crt.style.transform = 'translate(' + vv.offsetLeft + 'px,' + vv.offsetTop + 'px) scale(' + (1 / scale) + ')';
            crt.style.setProperty('--crtLine', '2px');
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

        vv.addEventListener('resize', schedule);
        vv.addEventListener('scroll', schedule);
        window.addEventListener('orientationchange', schedule);
        update();
    } catch (e) { console.error('[crt]', e); }
}

function initCarrossel() {
    try {
        document.querySelectorAll('.trackInner, .trackInner2').forEach(inner => {
            if (inner.dataset.duplicated) return;
            const total = inner.children.length;

            Array.from(inner.children).forEach(el => {
                const clone = el.cloneNode(true);
                clone.setAttribute('aria-hidden', 'true');
                inner.appendChild(clone);
            });
            inner.dataset.duplicated = '1';

            if (!inner.style.getPropertyValue('--track-duration')) {
                const perItem = inner.classList.contains('trackInner2') ? 3.3 : 2.7;
                inner.style.setProperty('--track-duration', (total * perItem) + 's');
            }
        });
    } catch (e) { console.error('[carrossel]', e); }
}

function applyTransform(el, x, y, rotation) {
    el.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
}

function initializeDrag() {
    try {
        if (typeof interact === 'undefined') return;
        interact('.draggable').draggable({
            inertia: false,
            modifiers: [interact.modifiers.restrictRect({ restriction: 'parent', endOnly: true })],
            autoScroll: false,
            listeners: {
                move: function (event) {
                    const target = event.target;
                    let x = (parseFloat(target.dataset.x) || 0) + event.dx;
                    let y = (parseFloat(target.dataset.y) || 0) + event.dy;
                    const rotation = parseFloat(target.dataset.rotation) || 0;
                    applyTransform(target, x, y, rotation);
                    target.dataset.x = x;
                    target.dataset.y = y;
                }
            }
        });
        document.querySelectorAll('.draggable').forEach(item => {
            const rotation = parseFloat(item.dataset.rotation) || 0;
            const x = parseFloat(item.dataset.x) || 0;
            const y = parseFloat(item.dataset.y) || 0;
            applyTransform(item, x, y, rotation);
        });
    } catch (e) { console.error('[drag]', e); }
}
window.initializeDrag = initializeDrag;

const slideshowImages = [
    'imgs/feed/gabmin.jpg',
    'imgs/feed/icon.jpeg',
    'imgs/feed/1483620479423991031_229670069.jpg',
    'imgs/feed/1524922613398240955_229670069.jpg',
    'imgs/feed/1654627968603741409_229670069.jpg',
    'imgs/feed/1674197125049388611_229670069.jpg',
    'imgs/feed/1689416963116108364_229670069.jpg',
    'imgs/feed/1720610058268459586_229670069.jpg',
    'imgs/feed/1726412266549399440_229670069.jpg',
    'imgs/feed/2096018120270552890_229670069.jpg',
    'imgs/feed/2159695734637762049_229670069.jpg',
    'imgs/feed/2168410577649652325_229670069.jpg',
    'imgs/feed/2293050206761258322_229670069.jpg',
    'imgs/feed/2362782108473106694_229670069.jpg',
    'imgs/feed/2383073029299357114_229670069.jpg',
    'imgs/feed/2432312693155315138_229670069.jpg',
    'imgs/feed/2448925616640126939_229670069.jpg',
    'imgs/feed/2492410878867095122_229670069.jpg',
    'imgs/feed/2662859113753723303_229670069.jpg',
    'imgs/feed/2743286696488408378_229670069.jpg',
    'imgs/feed/2770073873754817204_229670069.jpg',
    'imgs/feed/2780994255512764384_229670069.jpg',
    'imgs/feed/2843270150327465836_229670069.jpg',
    'imgs/feed/2882826697176595796_229670069.jpg',
    'imgs/feed/2917234270810324686_229670069.jpg',
    'imgs/feed/2948206959959115735_229670069_1.jpg',
    'imgs/feed/2954954501087138821_229670069_1.jpg',
    'imgs/feed/3008520498268011937_229670069.jpg',
    'imgs/feed/3463858598439963487_229670069.jpg',
    'imgs/feed/3471666579232484651_229670069.jpg',
    'imgs/feed/3479649688154517773_229670069.jpg',
    'imgs/feed/3479649688406064191_229670069.jpg',
    'imgs/feed/351458387_603312831770766_8700257408493077192_n_17992145362876247.png',
    'imgs/feed/352813613_1778060222614022_3453599044081414371_n_17976573269112644.png',
    'imgs/feed/359676570_1281671176051603_6240681789574852749_n_17844844440017402.png',
    'imgs/feed/409224427_374549895085404_8735905788697766129_n_17977704635479745.png',
    'imgs/feed/Screenshot_20260207_174513_Gallery.jpg',
    'imgs/feed/a.jpg',
    'imgs/feed/buzi-us.JPG',
    'imgs/feed/carnaval2025.jpg',
    'imgs/feed/mcrshow1.jpg',
    'imgs/feed/mcrshow2.jpg',
    'imgs/feed/mcrshow6.jpg',
    'imgs/feed/morcego.png'
];

function initializeSlideshow() {
    const slideshowArea = document.querySelector('.slideshowArea');
    if (!slideshowArea) return;

    if (window.slideshowInterval) clearInterval(window.slideshowInterval);
    if (window.slideshowTimeout) clearTimeout(window.slideshowTimeout);

    const shuffle = (items) => {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        return items;
    };

    const shuffled = shuffle([...new Set(slideshowImages)]);

    const motionOff = document.documentElement.classList.contains('motionOff');

    slideshowArea.setAttribute('role', 'img');
    slideshowArea.setAttribute('aria-label', 'slideshow with photos from my feed');
    slideshowArea.innerHTML = shuffled
        .map(src => `<img src="${src}" loading="lazy" alt="">`)
        .join('');

    let slides = Array.from(slideshowArea.querySelectorAll('img'));

    slides.forEach(img => {
        img.addEventListener('error', () => {
            console.warn('[slideshow] error:', img.src);
            img.remove();
            slides = slides.filter(s => s !== img);
            if (!slides.length) {
                slideshowArea.innerHTML = '<p style="color:#888; font-size:0.8em; text-align:center; padding:1rem;">error</p>';
            }
        });
    });

    let activeSlide = null;

    function showRandomSlide() {
        if (!slides.length) {
            window.slideshowTimeout = setTimeout(showRandomSlide, 2000);
            return;
        }
        const availableSlides = slides.filter(s => s !== activeSlide);
        const slide = availableSlides[Math.floor(Math.random() * availableSlides.length)] || slides[0];
        if (activeSlide && activeSlide !== slide) activeSlide.classList.remove('active');
        slide.classList.add('active');
        activeSlide = slide;
        if (motionOff) return;
        window.slideshowTimeout = setTimeout(showRandomSlide, 2000);
    }

    showRandomSlide();
}
window.initializeSlideshow = initializeSlideshow;

function freezeGif(img) {
    try {
        if (img.dataset.gifSrc || img.dataset.gifFail) return;
        const src = img.currentSrc || img.src;
        if (!/\.(gif|webp)(\?|$)/i.test(src)) return;
        if (!img.naturalWidth) return;

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);

        const still = canvas.toDataURL('image/png');
        img.dataset.gifSrc = img.getAttribute('src');
        img.src = still;
    } catch (e) {
        img.dataset.gifFail = '1';
    }
}

function playGif(img) {
    if (!img.dataset.gifSrc) return;
    img.src = img.dataset.gifSrc;
    delete img.dataset.gifSrc;
}

function applyMotion() {
    try {
        const motionOff = document.documentElement.classList.contains('motionOff');

        document.querySelectorAll('img').forEach(img => {
            if (!motionOff) {
                playGif(img);
                return;
            }
            if (img.complete) {
                freezeGif(img);
            } else {
                img.addEventListener('load', () => {
                    if (document.documentElement.classList.contains('motionOff')) freezeGif(img);
                }, { once: true });
            }
        });
    } catch (e) { console.error('[motion]', e); }
}
window.applyMotion = applyMotion;

document.addEventListener('click', function (event) {
    try {
        const botao = event.target.closest('.portfolioNavigation');
        if (!botao) return;

        event.preventDefault();
        event.stopPropagation();

        const idDaPagina = botao.dataset.page;
        const pagina = document.getElementById(idDaPagina);
        if (!pagina) return;

        document.querySelectorAll('.portfolioPage').forEach(function (outraPagina) {
            outraPagina.classList.remove('isActive');
        });
        document.querySelectorAll('.portfolioNavigation').forEach(function (outroBotao) {
            outroBotao.classList.remove('isActive');
        });

        pagina.classList.add('isActive');
        botao.classList.add('isActive');
    } catch (error) {
        console.error('[portfolioNavigation]', error);
    }
});

(function () {
    'use strict';
    const lastFmUsername = 'minkurosu';
    const lfmFeedUrl = `https://lfm.xiffy.nl/${encodeURIComponent(lastFmUsername)}`;
    const LAST_FM_REFRESH_INTERVAL_MS = 60 * 1000;

    function sanitizeTrackUrl(url) {
        return /^https?:\/\//i.test(url || '') ? url : `https://www.last.fm/user/${encodeURIComponent(lastFmUsername)}`;
    }

    function splitTitleAndArtist(rawTitle, knownArtist) {
        const title = String(rawTitle || '').trim();
        let artist = String(knownArtist || '').trim();
        let song = title;

        if (artist && title.startsWith(artist + ' - ')) {
            song = title.slice(artist.length + 3).trim();
        } else {
            const sepIndex = title.indexOf(' - ');
            if (sepIndex !== -1) {
                artist = artist || title.slice(0, sepIndex).trim();
                song = title.slice(sepIndex + 3).trim();
            }
        }
        return { song, artist };
    }

    function parseRss2JsonTrack(data) {
        const item = data && data.status === 'ok' && Array.isArray(data.items) ? data.items[0] : null;
        if (!item || !item.title) return null;

        const descDoc = new DOMParser().parseFromString(String(item.description || item.content || ''), 'text/html');
        const artistFromDesc = (descDoc.body.textContent || '').trim();
        const { song, artist } = splitTitleAndArtist(item.title, artistFromDesc);
        if (!song) return null;

        return { song, artist, url: sanitizeTrackUrl(item.link) };
    }

    function parseRssXmlTrack(xmlText) {
        const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
        const item = doc.querySelector('item');
        if (!item) return null;

        const getTag = (localName) => {
            const el = item.getElementsByTagNameNS('*', localName)[0] || item.getElementsByTagName(localName)[0];
            return el ? (el.textContent || '').trim() : '';
        };

        const title = getTag('title');
        let artist = getTag('artist');
        let song = getTag('track');
        const url = sanitizeTrackUrl(getTag('track_url') || getTag('link'));

        if (!song && title) {
            ({ song, artist } = splitTitleAndArtist(title, artist));
        }
        if (!song) return null;

        return { song, artist, url };
    }

    async function fetchViaRss2Json() {
        const feedUrl = `${lfmFeedUrl}?_=${Date.now()}`;
        const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}&_=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        return parseRss2JsonTrack(data);
    }

    async function fetchViaAllOrigins() {
        const feedUrl = `${lfmFeedUrl}?_=${Date.now()}`;
        const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}&_=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const xmlText = await res.text();
        return parseRssXmlTrack(xmlText);
    }

    async function fetchLastFmTrack() {
        const cell = document.getElementById('lastfm-song-cell');
        if (!cell) return;

        try {
            let track = null;
            try {
                track = await fetchViaRss2Json();
            } catch (primaryErr) {
                console.warn('[last.fm] primary feed failed, trying fallback:', primaryErr);
            }

            if (!track) {
                track = await fetchViaAllOrigins();
            }

            if (track && track.song) {
                const label = track.artist
                    ? `${track.song.toLowerCase()} - ${track.artist.toLowerCase()}`
                    : track.song.toLowerCase();
                const anchor = document.createElement('a');
                anchor.href = track.url;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
                anchor.textContent = label;
                cell.replaceChildren(anchor);
            } else {
                cell.textContent = 'no recent tracks.';
            }
        } catch (err) {
            console.error('[last.fm]', err);
            cell.textContent = 'error.';
        }
    }

    window.inicializarLastFmWidget = function () {
        setTimeout(fetchLastFmTrack, 100);
        if (!window.lastFmWidgetRefresh) {
            window.lastFmWidgetRefresh = window.setInterval(fetchLastFmTrack, LAST_FM_REFRESH_INTERVAL_MS);
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => window.inicializarLastFmWidget());
    } else {
        window.inicializarLastFmWidget();
    }
})();

function initRouter() {
    const homePage = 'home';
    const pageAliases = {
        
        'comissions': 'commission',
        'commissions': 'commission',
        'trip': 'visualizer',
    };

    const container = document.getElementById('container');
    if (!container) return;

    const baseTitle = document.title;

    const cache = new Map();
    let controller = null;

    window.addEventListener('message', event => {
        if (event.origin !== window.location.origin || event.data?.type !== 'drawbox:resize') return;
        const frame = container.querySelector('iframe.drawboxHomeFrame');
        if (!frame || event.source !== frame.contentWindow) return;
        const height = Number(event.data.height);
        if (!Number.isFinite(height) || height < 240) return;
        frame.style.height = Math.ceil(Math.min(height, 1600)) + 'px';
    });

    const resolve = name => pageAliases[name] || name;

    const urlFor = (name, anchorId) => {
        if (anchorId) return '/#' + name + '/' + anchorId;
        return name === homePage ? '/' : '/' + name;
    };

    function getRouteFromHash(hashText) {
        const routeMatch = decodeURIComponent(hashText.replace(/^#/, '')).match(/^([\w-]+)\/([\w-]+)$/);
        if (!routeMatch) return null;

        const pageName = routeMatch[1];
        const hasNavLink = document.querySelector('[data-page="' + pageName + '"]');
        if (!hasNavLink) return null;

        return { page: pageName, anchor: routeMatch[2] };
    }

    function revealAnchor(anchorId) {
        if (!anchorId) return;

        const anchorTarget = document.getElementById(anchorId);
        if (!anchorTarget) return;

        const parentDetails = anchorTarget.closest('details');
        if (parentDetails) parentDetails.open = true;

        requestAnimationFrame(() => anchorTarget.scrollIntoView({ block: 'start' }));
    }

    function loadPage(name, pushState, anchorId) {
        name = resolve(name);

        if (controller) controller.abort();
        controller = new AbortController();

        const promise = cache.has(name)
            ? Promise.resolve(cache.get(name))
            : fetch(name + '.html', { signal: controller.signal })
                .then(r => {
                    if (!r.ok) throw new Error(r.statusText);
                    return r.text();
                })
                .then(html => {
                    cache.set(name, html);
                    return html;
                });

        promise.then(html => {
            const doc = new DOMParser().parseFromString(html, 'text/html');

         
            
            let corpo = null;
            const principal = doc.querySelector('#containerprincipal');
            const interno = doc.querySelector('#container');

            if (principal && principal.innerHTML.trim()) corpo = principal;
            else if (interno) corpo = interno;
            else if (doc.body) corpo = doc.body;

          
            
            const estilos = Array.from(doc.querySelectorAll('head style'))
                .filter(s => !s.hasAttribute('data-standalone'))
                .map(s => s.outerHTML)
                .join('');

            doc.querySelectorAll('head link[rel="stylesheet"]').forEach(l => {
                const href = l.getAttribute('href');
                if (!href) return;
                const path = new URL(href, document.baseURI).pathname;
                const exists = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
                    .some(x => new URL(x.href, document.baseURI).pathname === path);
                if (!exists) document.head.appendChild(l.cloneNode());
            });

            container.innerHTML = estilos + (corpo ? corpo.innerHTML : '');

          
            
            container.querySelectorAll('script').forEach(old => {
                
                
                if (old.src && /(^|\/)script\.js(\?|$)/.test(old.getAttribute('src'))) {
                    old.remove();
                    return;
                }

                if (old.src && /translate\.google\.com\/translate_a\/element\.js/.test(old.src)) {
                    old.remove();
                    return;
                }

                const novo = document.createElement('script');
                for (let i = 0; i < old.attributes.length; i++) {
                    const attr = old.attributes[i];
                    novo.setAttribute(attr.name, attr.value);
                }
                if (old.src) {
                    novo.async = false;
                  
                    if (novo.type === 'module') {
                        const u = new URL(old.src, document.baseURI);
                        u.searchParams.set('_r', Date.now());
                        novo.src = u.href;
                    }
                } else novo.textContent = old.textContent;

                old.remove();
                document.body.appendChild(novo);
            });

            document.querySelectorAll('.navLink').forEach(l => {
                const isActive = resolve(l.getAttribute('data-page')) === name;
                l.classList.toggle('active', isActive);
                if (isActive) l.setAttribute('aria-current', 'page');
                else l.removeAttribute('aria-current');
            });

            document.title = name === homePage ? baseTitle : name + ' - ' + baseTitle;

            [initCarrossel, initializeDrag, initializeSlideshow, applyMotion].forEach(fn => {
                try { fn(); } catch (e) { console.error('[pos-load] ' + fn.name, e); }
            });

            if (typeof window.markVisit === 'function') window.markVisit(name);
            if (pushState) history.pushState({ page: name }, '', urlFor(name, anchorId));
            revealAnchor(anchorId);
            if (pushState) container.focus({ preventScroll: true });
        }).catch(err => {
            if (err.name === 'AbortError') return;
            console.error('[router] erro:', err);
            container.innerHTML = '<p role="alert" style="text-align:center;color:#888;">erro ao carregar</p>';
        });
    }

    window.navigateTo = name => loadPage(name, true);

    document.addEventListener('click', function (e) {
        const link = e.target.closest('[data-page]');
        if (!link) return;
        
        
        if (link.classList.contains('portfolioNavigation')) return;
        e.preventDefault();
        const page = link.getAttribute('data-page');
        if (page) loadPage(page, true);
    });

    document.addEventListener('toggle', function (e) {
        const openedDetails = e.target;
        if (!(openedDetails instanceof HTMLDetailsElement)) return;
        if (!openedDetails.open || !openedDetails.id) return;

        const currentPage = history.state && history.state.page;
        if (!currentPage || currentPage === homePage) return;

        history.replaceState(history.state, '', urlFor(currentPage, openedDetails.id));
    }, true);

    window.addEventListener('popstate', function (e) {
        const hashRoute = getRouteFromHash(location.hash);
        if (hashRoute) {
            loadPage(hashRoute.page, false, hashRoute.anchor);
            return;
        }
        loadPage((e.state && e.state.page) || homePage, false);
    });

    const initialRoute = getRouteFromHash(location.hash);
    const initialPage = initialRoute ? initialRoute.page : homePage;
    const initialAnchor = initialRoute ? initialRoute.anchor : null;

    history.replaceState({ page: resolve(initialPage) }, '', initialRoute ? urlFor(initialPage, initialAnchor) : urlFor(homePage));
    console.log('[router] iniciado');
    loadPage(initialPage, false, initialAnchor);
}

function initAll() {

    [loadExtraScripts, initCrt, initRouter, initCarrossel, initializeDrag, initializeSlideshow, applyMotion].forEach(fn => {
        try { fn(); } catch (e) { console.error('[init] ' + fn.name, e); }
    });
}
window.initCarrossel = initCarrossel;
window.initCrt = initCrt;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
} else {
    initAll();
}

})();
