// Sends / to /he/ or /en/ (saved choice first, then browser language), keeping any #route.
(()=>{let l=null;try{l=localStorage.getItem('trip-lang')}catch(_){}
if(l!=='he'&&l!=='en')l=(navigator.languages||[navigator.language||'']).some(x=>/^(he|iw)\b/i.test(x))?'he':'en';
location.replace(l+'/'+location.hash);})();
