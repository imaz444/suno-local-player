// app-showcase
{
  const me = document.currentScript, repo = me.dataset.repo;
  // Browsers start a video silently, so the voice needs a press. It then starts at the beginning, and only one video is heard.
  const videos = [...document.querySelectorAll('video')], hush = one => { for (const v of videos) if (v !== one && !v.muted) { v.pause(); v.muted = true; } };
  for (const v of videos) {
    const b = v.nextElementSibling, loops = v.loop; b.hidden = false;
    b.onclick = () => { v.muted = false; if (!v.volume) v.volume = 1; v.currentTime = 0; v.play().catch(() => {}); };
    v.addEventListener('volumechange', () => { const on = !v.muted && v.volume > 0; v.loop = loops && !on; b.hidden = on; if (on) hush(v); });
    v.addEventListener('play', () => { if (!v.muted) hush(v); });
  }
  // A clip plays while most of it is on screen; one the visitor paused stays paused.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver(l => { for (const e of l) { const v = e.target; if (e.isIntersecting) { if (!v.dataset.stop && v.muted) v.play().catch(() => {}); } else if (!v.paused && v.muted) { v.dataset.auto = 1; v.pause(); } } }, { threshold: .6 });
    for (const v of document.querySelectorAll('video[data-clip]')) { seen.observe(v); v.addEventListener('pause', () => { if (v.dataset.auto) delete v.dataset.auto; else if (!v.ended && !v.seeking) v.dataset.stop = 1; }); v.addEventListener('play', () => { delete v.dataset.stop; }); }
  }
  // The buttons lead to the newest release's own files; without an answer they open the release page.
  fetch(`https://api.github.com/repos/${repo}/releases/latest`).then(r => r.ok ? r.json() : Promise.reject()).then(r => {
    for (const a of document.querySelectorAll('[data-file]')) { const f = r.assets.find(x => x.name.endsWith(a.dataset.file) && x.browser_download_url.startsWith(`https://github.com/${repo}/releases/download/`)); if (f) a.href = f.browser_download_url; }
    const v = document.getElementById('ver'); if (v) v.textContent = `Version ${r.tag_name.replace(/^v/, '')}. ${me.dataset.platform}`;
  }).catch(() => {});
}
