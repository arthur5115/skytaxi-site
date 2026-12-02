# 把 Claude 簡報（Slides 類型）的原始檔打包成網站上的單一 HTML 播放頁
# 用法：python3 tools/build_deck.py [來源資料夾] [輸出 index.html]
#   預設：tools/deck/hutoupi-showcase → www/deck/index.html
# 來源資料夾結構：deck.json（order、title、faces）、deck.css、slides/<id>.html
# 修改投影片後重新執行本程式，再執行 python3 tools/add_home.py，提交推送即上線。
import json, pathlib, sys, html, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'tools/deck/hutoupi-showcase'
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'www/deck/index.html'

deck = json.loads((src / 'deck.json').read_text(encoding='utf-8'))
css = (src / 'deck.css').read_text(encoding='utf-8')
slides = '\n'.join((src / 'slides' / f'{i}.html').read_text(encoding='utf-8').strip() for i in deck['order'])
# 雲端簡報的圖址（/_blob/…）對應到網站本地圖檔（images.json），並把用到的圖複製到輸出資料夾
imap = json.loads((src / 'images.json').read_text(encoding='utf-8')) if (src / 'images.json').exists() else {}
used = []
for blob, rel in imap.items():
    if blob in slides:
        slides = slides.replace(f'"{blob}"', f'"{rel}"'); used.append(rel)
assert '/_blob/' not in slides, '有圖址未在 images.json 登錄'
fonts = '\n'.join(f'<link rel="stylesheet" href="{html.escape(f["href"])}">' for f in deck.get('faces', {}).values() if f.get('href'))
title = html.escape(deck.get('title', '簡報'))

PLAYER_CSS = r'''
html,body{margin:0;height:100%;background:#03060d;overflow:hidden;-webkit-font-smoothing:antialiased}
body.idle,body.idle *{cursor:none!important}
p,h1,h2,h3{margin:0}
#stage{position:fixed;inset:0;overflow:hidden}
#deck{position:absolute;left:50%;top:50%;width:1920px;height:1080px;margin:-540px 0 0 -960px}
#deck>section{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;display:none;will-change:transform,opacity}
#deck>section.on{display:flex}
aside{display:none!important}
x-shape,x-icon{display:block}
#deck table{border-collapse:collapse}
#deck th,#deck td{text-align:left;padding:.42em .7em;border-bottom:1px solid #D8D1C2;vertical-align:top}
#deck th{font-weight:700;border-bottom:2px solid #0B1426}
#deck td:first-child{font-weight:700;white-space:nowrap}
x-shape[kind=ellipse]{border-radius:50%}
x-shape[kind=diamond]{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
x-shape[kind=arrow-right]{clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%)}
#bar{position:fixed;left:0;bottom:0;height:3px;background:#F2A93B;box-shadow:0 0 12px rgba(242,169,59,.8);transition:width .6s cubic-bezier(.2,.7,.2,1);z-index:20}
#hud{position:fixed;right:18px;bottom:16px;display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(11,20,38,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(243,239,230,.14);font:600 14px/1 "Space Grotesk","Noto Sans TC",system-ui,sans-serif;color:#F3EFE6;z-index:30;transition:opacity .4s,transform .4s}
body.idle #hud{opacity:0;transform:translateY(12px);pointer-events:none}
#hud button{all:unset;cursor:pointer;min-width:38px;height:38px;padding:0 12px;box-sizing:border-box;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;color:#F3EFE6;font:inherit}
#hud button:hover{background:rgba(243,239,230,.12)}
#hud button:focus-visible{outline:2px solid #F2A93B}
#hud button.act{background:#F2A93B;color:#0B1426}
#cnt{min-width:74px;text-align:center;letter-spacing:1px;font-variant-numeric:tabular-nums}
#notes{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);width:min(900px,86vw);max-height:34vh;overflow:auto;padding:20px 26px;border-radius:16px;background:rgba(11,20,38,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(243,239,230,.16);color:#E6EAF0;font:400 18px/1.7 "Noto Sans TC",system-ui,sans-serif;z-index:25;display:none}
#notes.on{display:block}
#notes b{display:block;color:#F2A93B;font:600 13px/1 "Space Grotesk",sans-serif;letter-spacing:3px;margin-bottom:10px}
#ov{position:fixed;inset:0;z-index:40;background:rgba(3,6,13,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);overflow:auto;display:none;padding:56px 40px 90px;box-sizing:border-box}
#ov.on{display:block}
#ov h2{font:700 22px/1 "Noto Sans TC",system-ui,sans-serif;color:#F3EFE6;margin:0 auto 26px;max-width:1700px;letter-spacing:2px}
#ov .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--tw),1fr));gap:22px;max-width:1700px;margin:0 auto}
#ov .tile{all:unset;cursor:pointer;display:block;position:relative;border-radius:10px;overflow:hidden;outline:1px solid rgba(243,239,230,.14);aspect-ratio:16/9;transition:transform .25s,outline-color .25s}
#ov .tile:hover,#ov .tile:focus-visible{transform:translateY(-4px);outline:2px solid #F2A93B}
#ov .tile.cur{outline:3px solid #F2A93B}
#ov .tile .shrink{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none}
#ov .tile .shrink section{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;display:flex}
#ov .tile .shrink *{animation:none!important;transition:none!important}
#ov .tile .shrink .fragment{opacity:1!important;transform:none!important}
#ov .tile i{position:absolute;left:8px;top:8px;font:700 13px/1 "Space Grotesk",sans-serif;font-style:normal;color:#0B1426;background:#F2A93B;border-radius:6px;padding:5px 7px}
#hint{position:fixed;left:50%;top:24px;transform:translateX(-50%);padding:10px 18px;border-radius:999px;background:rgba(11,20,38,.8);color:#B9C6D8;font:500 14px/1 "Noto Sans TC",system-ui,sans-serif;z-index:30;transition:opacity 1s;pointer-events:none}
#hint.gone{opacity:0}
'''

PLAYER_JS = r'''
(function(){
'use strict';
var deck=document.getElementById('deck'), S=[].slice.call(deck.children).filter(function(e){return e.tagName==='SECTION'&&!e.hidden});
var N=S.length, i=0, busy=false, scale=1, timers=[];
var bar=document.getElementById('bar'), cnt=document.getElementById('cnt'), notes=document.getElementById('notes'), ov=document.getElementById('ov');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* x-connector → svg line */
[].forEach.call(document.querySelectorAll('x-connector'),function(c){
  var a=function(k){return parseFloat(c.getAttribute(k))||0};
  var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), ln=document.createElementNS(ns,'line');
  svg.setAttribute('width','1920');svg.setAttribute('height','1080');svg.setAttribute('aria-hidden','true');
  svg.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;overflow:visible';
  var st=c.getAttribute('style')||'', col=(st.match(/color:\s*([^;]+)/)||[])[1]||'#F2A93B', w=parseFloat((st.match(/border-width:\s*([\d.]+)/)||[])[1]||2);
  ln.setAttribute('x1',a('x1'));ln.setAttribute('y1',a('y1'));ln.setAttribute('x2',a('x2'));ln.setAttribute('y2',a('y2'));
  ln.setAttribute('stroke',col.trim());ln.setAttribute('stroke-width',w);
  if(/dashed/.test(st))ln.setAttribute('stroke-dasharray',(w*4)+' '+(w*3));
  if(/dotted/.test(st)){ln.setAttribute('stroke-dasharray','0 '+(w*2.5));ln.setAttribute('stroke-linecap','round')}
  svg.appendChild(ln);c.parentNode.replaceChild(svg,c);
});

function fit(){scale=Math.min(innerWidth/1920,innerHeight/1080);deck.style.transform='scale('+scale+')'}
addEventListener('resize',fit);fit();

function frags(s){return [].slice.call(s.querySelectorAll('.fragment')).map(function(e,k){return {e:e,k:k,x:+(e.getAttribute('data-fragment-index')||1e6)}}).sort(function(a,b){return a.x-b.x||a.k-b.k}).map(function(o){return o.e})}
function setFrags(s,all){frags(s).forEach(function(e){e.classList.toggle('visible',all);e.classList.remove('current-fragment')})}

/* number count-up */
function stopCounts(){timers.forEach(function(t){cancelAnimationFrame(t.id);t.el.textContent=t.final});timers=[]}
function countUp(s){
  if(reduce)return;
  [].forEach.call(s.querySelectorAll('.kpi-n,.stat-n,.link-n'),function(el){
    if(el.children.length)return;
    var fin=el.dataset.final||(el.dataset.final=el.textContent), m=fin.match(/^(約 |≤ |)([\d,]+(?:\.\d+)?)([\s\S]*)$/);
    if(!m)return;
    var raw=m[2], val=parseFloat(raw.replace(/,/g,'')), dec=(raw.split('.')[1]||'').length, comma=raw.indexOf(',')>=0;
    var fmt=function(v){var t=v.toFixed(dec);if(comma){var p=t.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');t=p.join('.')}return m[1]+t+m[3]};
    var t0=performance.now()+260, dur=1500, rec={el:el,final:fin,id:0};
    el.textContent=fmt(0);
    (function step(now){var p=Math.min(1,Math.max(0,(now-t0)/dur)),e=1-Math.pow(1-p,4);el.textContent=p>=1?fin:fmt(val*e);if(p<1)rec.id=requestAnimationFrame(step)})(performance.now());
    timers.push(rec);
  });
}
function restartSvg(s){[].forEach.call(s.querySelectorAll('svg'),function(v){if(v.setCurrentTime&&!(v.parentNode&&v.parentNode.closest&&v.parentNode.closest('svg'))){try{v.setCurrentTime(0);v.unpauseAnimations()}catch(e){}}})}

function ui(){
  bar.style.width=((i+1)/N*100)+'%';
  cnt.textContent=String(i+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
  var a=S[i].querySelector('aside');notes.innerHTML='<b>講稿 · '+String(i+1).padStart(2,'0')+'</b>'+(a?a.innerHTML:'（本頁無講稿）');
  try{history.replaceState(null,'','#slide-'+(i+1))}catch(e){}
  [].forEach.call(ov.querySelectorAll('.tile'),function(t,k){t.classList.toggle('cur',k===i)});
}

function animate(el,kf,o){return el.animate?el.animate(kf,o):{finished:Promise.resolve(),cancel:function(){}}}

function go(n,dir,instant){
  if(n<0||n>=N||n===i&&!instant||busy)return;
  dir=dir||(n>i?1:-1);
  var cur=S[i], nxt=S[n], type=(dir>0?cur:nxt).getAttribute('data-transition')||'fade';
  stopCounts();
  setFrags(nxt,dir<0);
  S.forEach(function(s){s.style.zIndex=''});
  cur.style.zIndex=1;nxt.style.zIndex=2;
  nxt.classList.add('on');restartSvg(nxt);countUp(nxt);
  i=n;ui();
  if(instant||reduce||cur===nxt){if(cur!==nxt)cur.classList.remove('on');return}
  busy=true;
  var D=900,E='cubic-bezier(.65,0,.2,1)',anims=[],hidden=[];
  if(type==='push'){
    anims.push(animate(cur,[{transform:'translateX(0) scale(1)',opacity:1,filter:'blur(0px)'},{transform:'translateX('+(-dir*28)+'%) scale(.9)',opacity:0,filter:'blur(8px)'}],{duration:D,easing:E,fill:'both'}));
    anims.push(animate(nxt,[{transform:'translateX('+(dir*100)+'%)'},{transform:'translateX(0)'}],{duration:D,easing:E}));
  }else if(type==='magic'){
    D=1000;
    [].forEach.call(nxt.querySelectorAll('[id]'),function(b){
      var a=cur.querySelector('#'+CSS.escape(b.id));if(!a||a===cur)return;
      var ra=a.getBoundingClientRect(), rb=b.getBoundingClientRect(), dx=(ra.left-rb.left)/scale, dy=(ra.top-rb.top)/scale;
      a.style.visibility='hidden';hidden.push(a);
      anims.push(animate(b,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:D,easing:'cubic-bezier(.5,0,.15,1)'}));
    });
    anims.push(animate(cur,[{opacity:1},{opacity:0}],{duration:450,easing:'ease-out',fill:'both'}));
    anims.push(animate(nxt,[{opacity:0},{opacity:1}],{duration:500,easing:'ease-in'}));
  }else{
    anims.push(animate(cur,[{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:0,transform:'scale(1.06)',filter:'blur(6px)'}],{duration:800,easing:'ease-in',fill:'both'}));
    anims.push(animate(nxt,[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'}));
  }
  Promise.all(anims.map(function(x){return x.finished})).catch(function(){}).then(function(){
    cur.classList.remove('on');anims.forEach(function(x){try{x.cancel()}catch(e){}});
    hidden.forEach(function(h){h.style.visibility=''});busy=false;
  });
  setTimeout(function(){busy=false},D+150);
}
function next(){var f=frags(S[i]).filter(function(e){return !e.classList.contains('visible')});if(f.length){frags(S[i]).forEach(function(e){e.classList.remove('current-fragment')});f[0].classList.add('visible','current-fragment');return}go(i+1,1)}
function prev(){var v=frags(S[i]).filter(function(e){return e.classList.contains('visible')});if(v.length&&S[i].dataset.fwd==='1'){var l=v[v.length-1];l.classList.remove('visible','current-fragment');return}go(i-1,-1)}
var _go=go;go=function(n,d,ins){var was=i;_go(n,d,ins);if(i!==was||ins)S[i].dataset.fwd=(d||1)>0?'1':'0'};

/* overview */
function buildOv(){
  if(ov.dataset.built)return;ov.dataset.built=1;
  var g=ov.querySelector('.grid');
  S.forEach(function(s,k){
    var t=document.createElement('button');t.className='tile';t.setAttribute('aria-label','第 '+(k+1)+' 頁');
    var w=document.createElement('div');w.className='shrink';var c=s.cloneNode(true);c.classList.add('on');c.style.cssText='';
    [].forEach.call(c.querySelectorAll('[id]'),function(e){e.removeAttribute('id')});
    w.appendChild(c);t.appendChild(w);var lab=document.createElement('i');lab.textContent=String(k+1).padStart(2,'0');t.appendChild(lab);
    t.addEventListener('click',function(){toggleOv(false);go(k,k>i?1:-1,true);setFrags(S[k],false)});
    g.appendChild(t);
    [].forEach.call(c.querySelectorAll('svg'),function(v){try{v.pauseAnimations&&v.pauseAnimations();v.setCurrentTime&&v.setCurrentTime(30)}catch(e){}});
  });
  sizeOv();
}
function sizeOv(){var tw=Math.max(220,Math.min(330,(innerWidth-160)/5));ov.style.setProperty('--tw',tw+'px');[].forEach.call(ov.querySelectorAll('.tile'),function(t){var w=t.getBoundingClientRect().width;t.firstChild.style.transform='scale('+(w/1920)+')'})}
function toggleOv(on){if(on===undefined)on=!ov.classList.contains('on');if(on)buildOv();ov.classList.toggle('on',on);document.getElementById('b-ov').classList.toggle('act',on);if(on){sizeOv();ui();var c=ov.querySelector('.tile.cur');c&&c.focus()}}
addEventListener('resize',function(){if(ov.classList.contains('on'))sizeOv()});
function toggleNotes(){notes.classList.toggle('on');document.getElementById('b-nt').classList.toggle('act',notes.classList.contains('on'))}
function fs(){var d=document;if(!d.fullscreenElement){(d.documentElement.requestFullscreen||d.documentElement.webkitRequestFullscreen||function(){}).call(d.documentElement)}else{(d.exitFullscreen||d.webkitExitFullscreen).call(d)}}

document.getElementById('b-prev').onclick=function(e){e.stopPropagation();prev()};
document.getElementById('b-next').onclick=function(e){e.stopPropagation();next()};
document.getElementById('b-ov').onclick=function(e){e.stopPropagation();toggleOv()};
document.getElementById('b-nt').onclick=function(e){e.stopPropagation();toggleNotes()};
document.getElementById('b-fs').onclick=function(e){e.stopPropagation();fs()};

addEventListener('keydown',function(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return;var k=e.key;
  if(ov.classList.contains('on')){if(k==='Escape'||k==='o'||k==='O'){toggleOv(false);e.preventDefault()}return}
  if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].indexOf(k)>=0){next();e.preventDefault()}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].indexOf(k)>=0){prev();e.preventDefault()}
  else if(k==='Home'){go(0,-1)}else if(k==='End'){go(N-1,1)}
  else if(k==='f'||k==='F'){fs()}else if(k==='o'||k==='O'||k==='Escape'){if(k!=='Escape'||!document.fullscreenElement)toggleOv(true)}
  else if(k==='n'||k==='N'||k==='s'||k==='S'){toggleNotes()}
});
document.getElementById('stage').addEventListener('click',function(e){if(e.target.closest('a,button'))return;(e.clientX<innerWidth*0.3?prev:next)()});
var wl=0;addEventListener('wheel',function(e){if(ov.classList.contains('on'))return;var t=Date.now();if(t-wl<900||Math.abs(e.deltaY)<30)return;wl=t;(e.deltaY>0?next:prev)()},{passive:true});
var tx=null,ty=null;addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){(dx<0?next:prev)()}},{passive:true});
var idle;function wake(){document.body.classList.remove('idle');clearTimeout(idle);idle=setTimeout(function(){if(!notes.classList.contains('on')&&!ov.classList.contains('on'))document.body.classList.add('idle')},2600)}
addEventListener('mousemove',wake);wake();
setTimeout(function(){document.getElementById('hint').classList.add('gone')},4200);

var h=(location.hash.match(/slide-(\d+)/)||[])[1];i=h?Math.min(N-1,Math.max(0,h-1)):0;
S[i].classList.add('on');S[i].dataset.fwd='1';restartSvg(S[i]);countUp(S[i]);ui();
})();
'''

page = f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{title}｜簡報</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="description" content="虎頭埤纜車專案動態簡報：四站一線、站旅共構、全天候隨需發車與專案時程。"><meta property="og:title" content="虎頭埤纜車｜雲上的新化｜簡報"><meta property="og:description" content="虎頭埤纜車專案動態簡報：四站一線、站旅共構、全天候隨需發車與專案時程。"><meta property="og:image" content="https://www.skytaxi.com.tw/img/deck-thumb.jpg"><meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{fonts}
<style>
{css}
{PLAYER_CSS}
</style>
</head>
<body>
<main id="stage" aria-label="{title}">
<div id="deck">
{slides}
</div>
</main>
<div id="bar"></div>
<div id="notes" role="region" aria-label="講稿"></div>
<div id="ov" role="dialog" aria-label="全部投影片"><h2>全部投影片　·　點選跳至該頁（Esc 關閉）</h2><div class="grid"></div></div>
<div id="hint">← → 換頁　·　F 全螢幕　·　O 總覽　·　N 講稿</div>
<nav id="hud" aria-label="簡報控制">
<button id="b-prev" aria-label="上一頁">‹</button>
<span id="cnt" aria-live="polite">01 / 01</span>
<button id="b-next" aria-label="下一頁">›</button>
<button id="b-ov" title="總覽（O）">總覽</button>
<button id="b-nt" title="講稿（N）">講稿</button>
<button id="b-fs" title="全螢幕（F）">全螢幕</button>
</nav>
<script>{PLAYER_JS}</script>
</body>
</html>
'''
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')
for rel in used:
    (out.parent / rel).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src / rel, out.parent / rel)
print('wrote', out.relative_to(ROOT) if out.is_relative_to(ROOT) else out, f'{len(page.encode()):,} bytes', len(deck['order']), 'slides', len(used), 'images')
