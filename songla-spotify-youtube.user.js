// ==UserScript==
// @name         耳熟能詳 (songla.codegi.org) 加上 Spotify / YouTube 連結
// @namespace    https://github.com/RedKFC/WhatsMusic
// @version      1.0.2
// @description  在「耳熟能詳」猜歌網站的每題揭曉畫面與最後「這局的歌」清單中，自動加上 Spotify 與 YouTube 完整歌曲連結（支援 Android 手機與電腦）。
// @homepageURL  https://github.com/RedKFC/WhatsMusic
// @updateURL    https://raw.githubusercontent.com/RedKFC/WhatsMusic/main/songla-spotify-youtube.user.js
// @downloadURL  https://raw.githubusercontent.com/RedKFC/WhatsMusic/main/songla-spotify-youtube.user.js
// @match        https://songla.codegi.org/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'sl-spotify-yt-style';
  const WRAP_CLASS = 'sl-ext-links';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .${WRAP_CLASS} {
        display: inline;
        white-space: nowrap;
      }
      .${WRAP_CLASS} a {
        text-decoration: none;
        margin-left: 0 !important;
        transition: opacity 0.15s ease;
      }
      .${WRAP_CLASS} a:hover {
        text-decoration: underline;
        opacity: 0.9;
      }
      .${WRAP_CLASS} a.sl-sp {
        color: #1ed760 !important;
        font-weight: 600;
      }
      .${WRAP_CLASS} a.sl-yt {
        color: #ff6b6b !important;
        font-weight: 600;
      }
      #rv-meta .${WRAP_CLASS}.sl-no-dot {
        margin-left: 6px;
      }
      @media (max-width: 959px) {
        .${WRAP_CLASS} {
          display: inline-block;
          margin-top: 2px;
        }
        .${WRAP_CLASS} a {
          display: inline-block;
          padding: 3px 5px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * 從 <small> 或 #rv-meta 中排除既有 <a> 與注入節點後，擷取歌手名稱。
   */
  function extractArtist(container) {
    if (!container) return '';
    let rawText = '';
    for (const node of container.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        rawText += node.textContent;
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName !== 'A' &&
        !node.classList.contains(WRAP_CLASS)
      ) {
        rawText += node.textContent;
      }
    }

    const parts = rawText
      .split(/\s*·\s*/)
      .map((s) => s.trim())
      .filter((s) => s && !/^\d{4}$/.test(s));

    const nonWorkParts = parts.filter((s) => !s.startsWith('出自'));
    const picked = nonWorkParts.length > 0 ? nonWorkParts : parts;
    return picked.join(' ').replace(/[、，,]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /**
   * 若文字中含有 < / ＜ / 〈（例如「頭文字D 動畫・歌曲〈around the world〉」），
   * 捨棄該符號前方的文字，並移除括號本身以提升 Spotify / YouTube 搜尋準確度。
   */
  function stripBeforeAngle(text) {
    let cleaned = text || '';
    const match = cleaned.match(/[<＜〈]/);
    if (match && match.index > 0) {
      cleaned = cleaned.slice(match.index);
    }
    return cleaned.replace(/[<＜〈>＞〉]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function buildQuery(rawTitle, artist) {
    const title = (rawTitle || '')
      .replace(/^《|》$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const combined = [title, artist].filter(Boolean).join(' ');
    return stripBeforeAngle(combined);
  }

  function extractRevealTitle() {
    const srcEl = document.getElementById('rv-src');
    if (srcEl && /[<＜〈]/.test(srcEl.textContent || '')) {
      return srcEl.textContent;
    }
    const titleEl = document.getElementById('rv-title');
    if (!titleEl) return '';
    let text = '';
    for (const node of titleEl.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        !node.classList.contains('rv-kind')
      ) {
        text += node.textContent;
      }
    }
    return text;
  }

  function createLinksElement(query, includeLeadingDot) {
    const encoded = encodeURIComponent(query);
    const wrap = document.createElement('span');
    wrap.className = includeLeadingDot ? WRAP_CLASS : `${WRAP_CLASS} sl-no-dot`;
    wrap.dataset.slQuery = query;

    if (includeLeadingDot) {
      wrap.appendChild(document.createTextNode(' · '));
    }

    const sp = document.createElement('a');
    sp.className = 'sl-sp';
    sp.href = `https://open.spotify.com/search/${encoded}`;
    sp.target = '_blank';
    sp.rel = 'noopener noreferrer';
    sp.textContent = 'Spotify ↗';
    sp.title = `在 Spotify 搜尋「${query}」`;
    sp.addEventListener('click', (e) => e.stopPropagation());

    const yt = document.createElement('a');
    yt.className = 'sl-yt';
    yt.href = `https://www.youtube.com/results?search_query=${encoded}`;
    yt.target = '_blank';
    yt.rel = 'noopener noreferrer';
    yt.textContent = 'YouTube ↗';
    yt.title = `在 YouTube 搜尋「${query}」`;
    yt.addEventListener('click', (e) => e.stopPropagation());

    wrap.appendChild(sp);
    wrap.appendChild(document.createTextNode(' · '));
    wrap.appendChild(yt);
    return wrap;
  }

  function upsertLinks(container, query, includeLeadingDot) {
    if (!container || !query) return;
    const existing = container.querySelector(`.${WRAP_CLASS}`);
    if (existing) {
      if (existing.dataset.slQuery === query) return;
      existing.remove();
    }
    container.appendChild(createLinksElement(query, includeLeadingDot));
  }

  function enhanceResultList() {
    const items = document.querySelectorAll('#res-list li.song');
    for (const item of items) {
      const titleEl = item.querySelector('.info b');
      const metaEl = item.querySelector('.info small');
      if (!titleEl || !metaEl) continue;

      const artist = extractArtist(metaEl);
      const query = buildQuery(titleEl.textContent, artist);
      upsertLinks(metaEl, query, true);
    }
  }

  function enhanceInRoundReveal() {
    const metaEl = document.getElementById('rv-meta');
    const rawTitle = extractRevealTitle();
    if (!rawTitle || !metaEl) return;

    const artist = extractArtist(metaEl);
    const query = buildQuery(rawTitle, artist);
    const hasExistingLink = Boolean(metaEl.querySelector(`a:not(.${WRAP_CLASS} a)`));
    upsertLinks(metaEl, query, hasExistingLink);
  }

  let scheduled = false;
  function scheduleEnhance() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      injectStyle();
      enhanceResultList();
      enhanceInRoundReveal();
    });
  }

  injectStyle();
  enhanceResultList();
  enhanceInRoundReveal();

  const observer = new MutationObserver(scheduleEnhance);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
})();
