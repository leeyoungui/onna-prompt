(function(){
  const config = {
    gaId: document.querySelector('meta[name="onna-ga-id"]')?.content || '',
    debug: new URLSearchParams(location.search).get('debug_analytics') === '1'
  };
  const state = { started: false };
  function injectGtag(id){
    if(!id || /^G-XXXX/.test(id)) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', id, { anonymize_ip: true });
  }
  injectGtag(config.gaId);
  window.trackEvent = function(name, params){
    const payload = Object.assign({
      page_location: location.href,
      page_path: location.pathname,
      source: new URLSearchParams(location.search).get('utm_source') || new URLSearchParams(location.search).get('source') || '(direct)',
      medium: new URLSearchParams(location.search).get('utm_medium') || '(none)',
      campaign: new URLSearchParams(location.search).get('utm_campaign') || '(none)'
    }, params || {});
    if(window.gtag && config.gaId && !/^G-XXXX/.test(config.gaId)){
      window.gtag('event', name, payload);
    }
    if(config.debug || !config.gaId){
      console.info('[ONNA analytics]', name, payload);
    }
  };
  function selectedValue(name){ return document.querySelector(`input[name="${name}"]:checked`)?.value || ''; }
  document.addEventListener('DOMContentLoaded', function(){
    trackEvent('app_view', {
      challenge: new URLSearchParams(location.search).get('challenge') || '',
      is_ios: /iPhone|iPad|iPod/i.test(navigator.userAgent),
      is_android: /Android/i.test(navigator.userAgent)
    });

    document.querySelector('[data-go="1"]')?.addEventListener('click', function(){
      if(!state.started){ state.started = true; trackEvent('start_clicked', { entry: 'hero' }); }
    });
    document.querySelector('#challengeStart')?.addEventListener('click', function(){
      if(!state.started){ state.started = true; trackEvent('start_clicked', { entry: 'challenge' }); }
      trackEvent('challenge_opened', { style: selectedValue('style') || new URLSearchParams(location.search).get('challenge') || '' });
    });
    document.querySelector('#originalFile')?.addEventListener('change', function(ev){
      if(ev.target.files && ev.target.files[0]) trackEvent('photo_selected', { subject: selectedValue('subject') || '' });
    });
    document.querySelectorAll('input[name="purpose"]').forEach(el=>el.addEventListener('change', function(){
      trackEvent('purpose_selected', { purpose: this.value });
    }));
    document.querySelectorAll('input[name="style"]').forEach(el=>el.addEventListener('change', function(){
      trackEvent('style_selected', { style: this.value, purpose: selectedValue('purpose') });
    }));
    document.querySelector('#generateBtn')?.addEventListener('click', function(){
      trackEvent('prompt_generated', { style: selectedValue('style'), purpose: selectedValue('purpose'), subject: selectedValue('subject') });
    });
    document.querySelector('#copyPrompt')?.addEventListener('click', function(){
      trackEvent('prompt_copied', { style: selectedValue('style'), purpose: selectedValue('purpose') });
    });
    document.querySelectorAll('.ai-grid a').forEach(a=>a.addEventListener('click', function(){
      trackEvent('ai_opened', { ai_label: this.textContent.trim(), style: selectedValue('style') });
    }));
    document.querySelector('#makeFix')?.addEventListener('click', function(){
      trackEvent('fix_generated', { style: selectedValue('style') });
    });
    document.querySelector('#shareChallenge')?.addEventListener('click', function(){
      trackEvent('challenge_shared', { style: selectedValue('style') });
    });
    document.querySelector('#shareApp')?.addEventListener('click', function(){ trackEvent('app_shared', { from: 'complete' }); });
    document.querySelector('#shareApp2')?.addEventListener('click', function(){ trackEvent('app_shared', { from: 'fix' }); });
    document.querySelector('#copyCaption')?.addEventListener('click', function(){
      trackEvent('caption_copied', { style: selectedValue('style') });
    });
    document.querySelectorAll('.sns-links a').forEach(a=>a.addEventListener('click', function(){
      trackEvent('social_clicked', { network: this.textContent.includes('Instagram') ? 'instagram' : 'threads' });
    }));
  });
})();
