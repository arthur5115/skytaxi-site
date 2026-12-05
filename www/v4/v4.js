/* 新版（v4）共用：語言切換鍵狀態 */
(function(){
  var bs=document.querySelectorAll('.lsw button');
  function mark(){var l=(window.SKY&&SKY.lang())||'zh';bs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l)});}
  bs.forEach(function(b){b.addEventListener('click',function(){SKY.setLang(b.dataset.l);mark();});});
  document.addEventListener('skylang',mark);mark();
})();
