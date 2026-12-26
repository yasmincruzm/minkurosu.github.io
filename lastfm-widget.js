(function() {
    'use strict';

    const LASTFM_USERNAME = 'minkurosu';
    const LFM_FEED_URL = `https://lfm.xiffy.nl/${encodeURIComponent(LASTFM_USERNAME)}`;
    const REFRESH_INTERVAL_MS = 60 * 1000;

    function sanitizeTrackUrl(url) {
        return /^https?:\/\//i.test(url || '') ? url : `https://www.last.fm/user/${encodeURIComponent(LASTFM_USERNAME)}`;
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
        const feedUrl = `${LFM_FEED_URL}?_=${Date.now()}`;
        const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}&_=${Date.now()}`;
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`http error! status: ${response.status}`);
        const data = await response.json();
        return parseRss2JsonTrack(data);
    }

    async function fetchViaAllOrigins() {
        const feedUrl = `${LFM_FEED_URL}?_=${Date.now()}`;
        const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}&_=${Date.now()}`;
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`http error! status: ${response.status}`);
        const xmlText = await response.text();
        return parseRssXmlTrack(xmlText);
    }

    async function fetchLastFmTrack() {
        const lastfmSongCell = document.getElementById('lastfm-song-cell');
        if (!lastfmSongCell) return;

        try {
            let track = null;
            try {
                track = await fetchViaRss2Json();
            } catch (primaryErr) {
                console.warn("[last.fm] primary feed failed, trying fallback:", primaryErr);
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
                lastfmSongCell.replaceChildren(anchor);
            } else {
                lastfmSongCell.textContent = 'no recent tracks.';
            }
        } catch (error) {
            console.error("[last.fm] failed to fetch api data:", error);
            lastfmSongCell.textContent = 'error.';
        }
    }

    window.inicializarLastFmWidget = function() {
        setTimeout(fetchLastFmTrack, 100);
        if (!window.lastFmWidgetRefresh) {
            window.lastFmWidgetRefresh = window.setInterval(fetchLastFmTrack, REFRESH_INTERVAL_MS);
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => window.inicializarLastFmWidget());
    } else {
        window.inicializarLastFmWidget();
    }
})();
