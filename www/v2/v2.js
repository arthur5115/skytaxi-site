/* Skytaxi 官網 V2：頁首捲動底色、中英切換 */
(function(){
  var top=document.querySelector('.top');
  function f(){top&&top.classList.toggle('solid',window.scrollY>40)}
  addEventListener('scroll',f,{passive:true});f();

  var KEY='sky-lang',zhTitle=document.title;
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  function apply(lang){
    var en=lang==='en';
    document.documentElement.lang=en?'en':'zh-Hant-TW';
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(el.dataset.zh===undefined)el.dataset.zh=el.innerHTML;
      el.innerHTML=en?el.dataset.en:el.dataset.zh;
    });
    document.querySelectorAll('[data-en-alt]').forEach(function(el){
      if(el.dataset.zhAlt===undefined)el.dataset.zhAlt=el.alt;
      el.alt=en?el.dataset.enAlt:el.dataset.zhAlt;
    });
    var t=document.querySelector('meta[name=title-en]');
    document.title=en&&t?t.content:zhTitle;
    document.querySelectorAll('.lang').forEach(function(b){
      b.innerHTML=en?'<i>中文</i> ｜ <b>EN</b>':'<b>中文</b> ｜ <i>EN</i>';
      b.setAttribute('aria-label',en?'切換為中文':'Switch to English');
    });
  }
  var cur=get()==='en'?'en':'zh';apply(cur);
  document.querySelectorAll('.lang').forEach(function(b){
    b.addEventListener('click',function(){cur=cur==='en'?'zh':'en';put(cur);apply(cur)});
  });
})();
