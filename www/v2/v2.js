/* Skytaxi 官網 V2：頁首捲動底色、中／英／日 三語切換 */
/* 網址 ?lang=en|ja 指定語言（供搜尋引擎多語索引與分享連結） */
try{var _q=new URLSearchParams(location.search).get('lang');if(_q==='zh'||_q==='en'||_q==='ja')localStorage.setItem('sky-lang',_q)}catch(e){}
(function(){
  var top=document.querySelector('.top');
  function f(){top&&top.classList.toggle('solid',window.scrollY>40)}
  addEventListener('scroll',f,{passive:true});f();

  var KEY='sky-lang',zhTitle=document.title,LANGS=['zh','en','ja'];
  var HTML_LANG={zh:'zh-Hant-TW',en:'en',ja:'ja'};
  var LABEL={zh:'切換為中文',en:'Switch to English',ja:'日本語に切り替え'};
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  var jpFonts=false;
  function loadJp(){
    if(jpFonts)return;jpFonts=true;
    var l=document.createElement('link');l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600;900&display=swap';
    document.head.appendChild(l);
  }
  function tr(lang,en){
    if(lang==='en')return en;
    var d=window.SKY_JA||{};
    return Object.prototype.hasOwnProperty.call(d,en)?d[en]:en;
  }
  function apply(lang){
    if(LANGS.indexOf(lang)<0)lang='zh';
    if(lang==='ja')loadJp();
    document.documentElement.lang=HTML_LANG[lang];
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(el.dataset.zh===undefined)el.dataset.zh=el.innerHTML;
      el.innerHTML=lang==='zh'?el.dataset.zh:tr(lang,el.dataset.en);
    });
    document.querySelectorAll('[data-en-alt]').forEach(function(el){
      if(el.dataset.zhAlt===undefined)el.dataset.zhAlt=el.alt;
      el.alt=lang==='zh'?el.dataset.zhAlt:tr(lang,el.dataset.enAlt);
    });
    var t=document.querySelector('meta[name=title-en]');
    document.title=lang==='zh'||!t?zhTitle:tr(lang,t.content);
    document.querySelectorAll('.lang button[data-l]').forEach(function(b){
      var on=b.dataset.l===lang;
      b.setAttribute('aria-pressed',on?'true':'false');
      b.setAttribute('aria-label',LABEL[b.dataset.l]);
    });
  }
  var cur=get();if(LANGS.indexOf(cur)<0)cur='zh';apply(cur);
  document.querySelectorAll('.lang button[data-l]').forEach(function(b){
    b.addEventListener('click',function(){cur=b.dataset.l;put(cur);apply(cur)});
  });
})();
