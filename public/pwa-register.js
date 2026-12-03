if ('serviceWorker' in navigator) {
  let registration, reloading = false, pending = false, lastCheck = 0;
  const hadController = !!navigator.serviceWorker.controller;
  function refreshWhenSafe() {
    if (reloading) return;
    pending = true;
    if (document.querySelector('[data-testid="answer-panel"]')) return;
    reloading = true;
    window.location.reload();
  }
  const observer = new MutationObserver(() => {if (pending) refreshWhenSafe();});
  observer.observe(document.documentElement, {childList:true,subtree:true});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) refreshWhenSafe();
  });
  async function check() {
    if (!navigator.onLine || Date.now()-lastCheck<60000) return;
    lastCheck=Date.now();
    try {
      await registration?.update();
      registration?.waiting?.postMessage({type:'SKIP_WAITING'});
      const build=document.querySelector('meta[name="duyduy-build"]')?.content;
      const response=await fetch('/version.json',{cache:'no-store'});
      if(response.ok && build && (await response.json()).build!==build) refreshWhenSafe();
    } catch { /* Keep the current app usable offline. */ }
  }
  window.addEventListener('load', async () => {
    try {
      registration=await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});
      await check();
    } catch(error) {console.warn('DuyDuy çevrimdışı hazırlığı tamamlanamadı.',error);}
  });
  window.addEventListener('pageshow',()=>void check());
  window.addEventListener('online',()=>{lastCheck=0;void check();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void check();});
}
