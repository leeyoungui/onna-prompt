(function(){
  let deferredPrompt = null;
  const IOS_DISMISS_KEY = 'onnaPromptIosInstallDismiss';
  const GENERIC_DISMISS_KEY = 'onnaPromptInstallDismiss';
  const ONE_WEEK = 1000 * 60 * 60 * 24 * 7;
  function isStandalone(){ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
  function isIOS(){ return /iPad|iPhone|iPod/i.test(navigator.userAgent); }
  function isAndroid(){ return /Android/i.test(navigator.userAgent); }
  function isInApp(){
    const ua = navigator.userAgent || navigator.vendor || window.opera;
    return /Instagram|FBAN|FBAV|Line|KAKAOTALK|NAVER|DaumApps|WebView/i.test(ua);
  }
  function $(s){ return document.querySelector(s); }
  function canShow(key){
    const until = Number(localStorage.getItem(key) || '0');
    return Date.now() > until;
  }
  function dismiss(key){ localStorage.setItem(key, String(Date.now() + ONE_WEEK)); hideBanner(); }
  function hideBanner(){ const b = $('#installBanner'); if(b) b.hidden = true; }
  function showBanner(mode){
    const b = $('#installBanner');
    if(!b || isStandalone()) return;
    const title = $('#installTitle');
    const text = $('#installText');
    const btn = $('#installAction');
    const learn = $('#installLearn');
    if(mode === 'android' && deferredPrompt){
      title.textContent = 'ONNA Prompt를 앱처럼 설치할까요?';
      text.textContent = '홈 화면에 두면 다음에는 링크를 찾지 않고 바로 열 수 있어요.';
      btn.textContent = '앱처럼 설치하기';
      learn.hidden = true;
      b.dataset.mode = 'android';
      b.hidden = false;
      window.trackEvent && window.trackEvent('install_prompt_shown', { platform: 'android' });
      return;
    }
    if(mode === 'ios'){
      title.textContent = 'ONNA Prompt를 홈 화면에 저장해두세요';
      text.textContent = isInApp() ? '인스타/Threads 안 브라우저에서는 설치가 제한될 수 있어요. Safari에서 열면 홈 화면에 추가할 수 있어요.' : 'Safari의 공유 버튼을 누른 뒤 “홈 화면에 추가”를 선택하면 앱처럼 열 수 있어요.';
      btn.textContent = isInApp() ? '설치 방법 보기' : '홈 화면에 추가 방법';
      learn.hidden = false;
      b.dataset.mode = 'ios';
      b.hidden = false;
      window.trackEvent && window.trackEvent('install_prompt_shown', { platform: 'ios', in_app: isInApp() });
    }
  }
  async function installApp(){
    if(deferredPrompt){
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      window.trackEvent && window.trackEvent('install_prompt_result', { platform: 'android', outcome: result.outcome });
      deferredPrompt = null;
      hideBanner();
      return;
    }
    $('#installHelp')?.showModal();
    window.trackEvent && window.trackEvent('install_help_opened', { platform: isIOS() ? 'ios' : 'other', in_app: isInApp() });
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });
  window.addEventListener('appinstalled', () => {
    hideBanner();
    window.trackEvent && window.trackEvent('pwa_installed', { platform: isAndroid() ? 'android' : 'unknown' });
  });
  document.addEventListener('DOMContentLoaded', () => {
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW register failed', err));
    }
    $('#installAction')?.addEventListener('click', installApp);
    $('#installDismiss')?.addEventListener('click', () => dismiss(isIOS() ? IOS_DISMISS_KEY : GENERIC_DISMISS_KEY));
    $('#installLearn')?.addEventListener('click', () => { $('#installHelp')?.showModal(); window.trackEvent && window.trackEvent('install_help_opened', { platform: isIOS() ? 'ios' : 'other', in_app: isInApp() }); });
    $('#closeInstallHelp')?.addEventListener('click', () => $('#installHelp')?.close());

    function maybePromptInstall(){
      if(isStandalone()) return;
      if(isIOS()){
        if(canShow(IOS_DISMISS_KEY)) showBanner('ios');
      }else if(isAndroid() && deferredPrompt){
        if(canShow(GENERIC_DISMISS_KEY)) showBanner('android');
      }
    }
    document.querySelector('#copyPrompt')?.addEventListener('click', () => setTimeout(maybePromptInstall, 500));
    document.querySelector('#copyFix')?.addEventListener('click', () => setTimeout(maybePromptInstall, 500));
  });
})();
