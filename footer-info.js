/* Keep footer information in-page so the persistent music iframe is never replaced. */
(() => {
  'use strict';
  if (window.mewatiFooterInfo) return;
  window.mewatiFooterInfo = true;
  const paths = /^\/(about|contact|cookies|privacy|terms)(?:\.html)?\/?$/;
  const style = document.createElement('style');
  style.textContent = `
#footerInfo{box-sizing:border-box;width:calc(100% - 32px);max-width:800px;max-height:90vh;max-height:calc(100dvh - 32px);padding:0;border:1px solid #ffffff40;border-radius:22px;background:#2b2b2b;color:#f2f2ee;font:15px/1.65 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain}
#footerInfo::backdrop{background:#0009}
#footerInfo .info-tools{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 20px;background:#2b2b2b;border-bottom:1px solid #ffffff24}
#footerInfo a{color:#b6ebd4;overflow-wrap:anywhere}#footerInfo a:hover{color:#dfbf77}
#footerInfo button{min-width:44px;min-height:44px;padding:6px 14px;border:1px solid #82cbb1;border-radius:8px;background:#333;color:#b6ebd4;font:inherit;cursor:pointer}
#footerInfo :focus-visible{outline:3px solid #82cbb1;outline-offset:3px}
#footerInfoContent{padding:20px}#footerInfo .info-card{display:block;box-sizing:border-box;background:#333;border:1px solid #ffffff24;border-radius:22px;padding:24px;margin:0;max-width:none}
#footerInfo h1{font-family:Georgia,serif;color:#b6ebd4;font-weight:500;font-size:clamp(32px,7vw,60px);line-height:1.18;margin:8px 0 24px}#footerInfo p{margin:0 0 18px}#footerInfo p:last-child{margin-bottom:0}
#footerInfo .info-credit{color:#dfbf77;padding:0 20px 20px;font-size:13px;text-align:center;margin:0}
`;
  document.head.append(style);
  const dialog = document.createElement('dialog');
  dialog.id = 'footerInfo';
  dialog.setAttribute('aria-label', 'Mewati Geet information');
  dialog.innerHTML = '<div class="info-tools"><a id="footerInfoFull" target="_blank" rel="noopener">Open full page ↗</a><button type="button" autofocus>Close ×</button></div><div id="footerInfoContent" aria-live="polite"></div><p class="info-credit">Initiative By Saqlain Mustaque, Punhana Haryana</p>';
  document.body.append(dialog);
  const content = dialog.querySelector('#footerInfoContent');
  const full = dialog.querySelector('#footerInfoFull');
  let request, previousFocus, previousOverflow;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => {
    request?.abort();
    document.body.style.overflow = previousOverflow;
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  });
  document.addEventListener('click', async e => {);
  
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || a.target && a.target !== '_self') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !paths.test(url.pathname) || !(a.closest('nav[aria-label="Footer links"]') || dialog.contains(a)) || typeof dialog.showModal !== 'function') return;
    e.preventDefault();
    request?.abort();
    const current = request = new AbortController();
    if (!dialog.open) {
      previousFocus = a;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dialog.showModal();
    }
    full.href = url.href;
    dialog.setAttribute('aria-label', a.textContent.trim());
    content.textContent = 'Loading…';
    dialog.scrollTop = 0;
    try {
      const response = await fetch(url.href, {signal:current.signal});
      if (!response.ok) throw new Error('Page unavailable');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const card = page.querySelector('main .card');
      if (!card) throw new Error('Page content unavailable');
      card.querySelectorAll('script,iframe,object,embed').forEach(node => node.remove());
      card.className = 'info-card';
      if (current.signal.aborted) return;
      content.replaceChildren(document.importNode(card, true));
      if (typeof window.gtag === 'function') window.gtag('event', 'footer_info_open', {info_page:url.pathname});
    } catch (error) {
      if (!current.signal.aborted) content.textContent = 'This information could not be loaded. Please use Open full page above; it opens in a new tab without interrupting your music.';
    }
  }, true);
})();

/* Keep displayed catalog counts current without changing mewati-room-app.js. */
(() => {
  const counts = {'1349 songs':'1356 songs','1325 modern favourites':'1332 modern favourites','226 songs':'230 songs','226 Mewati songs':'230 Mewati songs','129 Mewati songs':'230 Mewati songs','38 songs':'39 songs','38 Mewati songs':'39 Mewati songs','31 songs':'32 songs','31 Mewati songs':'32 Mewati songs','22 songs':'23 songs','22 Mewati songs':'23 Mewati songs'};
  const pattern = /\b(?:1349 songs|1325 modern favourites|226 songs|226 Mewati songs|129 Mewati songs|38 songs|38 Mewati songs|31 songs|31 Mewati songs|22 songs|22 Mewati songs)\b/g;
  function refreshCounts() {
    document.querySelectorAll('.stats, .spot p, .artist-chip small').forEach(el => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const next = node.nodeValue.replace(pattern, text => counts[text]);
        if (next !== node.nodeValue) node.nodeValue = next;
      }
    });
  }
  refreshCounts();
  new MutationObserver(refreshCounts).observe(document.body, {childList:true, subtree:true, characterData:true});
})();

