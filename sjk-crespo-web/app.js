(function(){
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))},$=function(s,r){return (r||document).querySelector(s)};
var store={get:function(){try{return localStorage.getItem('lang')}catch(e){return null}},set:function(v){try{localStorage.setItem('lang',v)}catch(e){}}};
var es=false;$$('[data-es]').forEach(function(e){e.dataset.enT=e.textContent});
function lang(v){es=v;$$('[data-es]').forEach(function(e){e.textContent=es?e.dataset.es:e.dataset.enT});document.documentElement.lang=es?'es':'en';$('#lang').textContent=es?'EN':'ES';store.set(es?'es':'en')}
$('#lang').onclick=function(){lang(!es)};if(store.get()==='es')lang(true);
var nav=$('#nav'),mb=$('#menu'),hd=$('header');function menu(o){nav.classList.toggle('open',o);hd.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)}
mb.onclick=function(){menu(!nav.classList.contains('open'))};$$('a',nav).forEach(function(a){a.addEventListener('click',function(){menu(false)})});
window.upd=function(){var solid=scrollY>20||!$('.page:not([hidden]) .top, main>.top');hd.classList.toggle('up',solid)};addEventListener('scroll',upd,{passive:true});upd();
$$('.op').forEach(function(b){b.onclick=function(){$$('.op').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.hero .bg').forEach(function(x){x.classList.toggle('on',x.dataset.s===b.dataset.i)});$('#go').setAttribute('href','contact.html'+(b.dataset.k?'?service='+b.dataset.k:''))}});
$$('.anatomy').forEach(function(s){$$('[data-spot]',s).forEach(function(b){b.onclick=function(){$$('[data-spot]',s).forEach(function(x){x.setAttribute('aria-pressed',x.dataset.spot===b.dataset.spot)});if(b.classList.contains('dot')&&innerWidth<=1020)$('.parts [data-spot="'+b.dataset.spot+'"]',s).scrollIntoView({block:'nearest'})}})});
$$('[data-f]').forEach(function(b){b.onclick=function(){var f=b.dataset.f,s=b.closest('section');$$('[data-f]',s).forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.tile',s).forEach(function(x){x.hidden=f!=='all'&&x.dataset.g!==f});$('.gallery',s).classList.toggle('all',f==='all')}});
var box=$('#box'),list=[],cur=0;
function show(i){cur=(i+list.length)%list.length;var x=list[cur];$('#big').src=$('img',x).src;$('#big').alt=x.dataset.en;$('#bcap').textContent=es?x.dataset.esCap:x.dataset.en;if(!box.open)box.showModal()}
$$('.tile').forEach(function(x){x.onclick=function(){list=$$('.tile',x.parentNode).filter(function(y){return !y.hidden});show(list.indexOf(x))}});
$('#prev').onclick=function(){show(cur-1)};$('#next').onclick=function(){show(cur+1)};$('[data-close]').onclick=function(){box.close()};box.onclick=function(e){if(e.target===box)box.close()};
box.onkeydown=function(e){if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)};
function copy(s){return navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()}
$$('[data-copy]').forEach(function(b){b.onclick=function(){copy(b.dataset.copy).then(function(){var v=$('b',b);b.classList.add('ok');v.textContent=es?'Copiado':'Copied';setTimeout(function(){v.textContent=b.dataset.copy;b.classList.remove('ok')},1400)}).catch(function(){})}});
var form=$('#form');
window.pickService=function(k){if(form&&k&&$('option[value="'+k+'"]',form))form.service.value=k};
pickService(new URLSearchParams(location.search).get('service'));
if(form){var msg=function(){var d=new FormData(form),s=form.service.selectedOptions[0].textContent;return{s:s,b:(es?'Nombre':'Name')+': '+d.get('name')+'\n'+(es?'Teléfono':'Phone')+': '+d.get('phone')+'\n'+(es?'Servicio':'Service')+': '+s+'\n\n'+d.get('msg')}};
form.onsubmit=function(e){e.preventDefault();var m=msg();location.href='mailto:sjkhvacr@gmail.com?subject='+encodeURIComponent((es?'Solicitud: ':'Service request: ')+m.s)+'&body='+encodeURIComponent(m.b)};
$('#copymsg').onclick=function(){if(!form.reportValidity())return;copy(msg().b).then(function(){$('#status').textContent=es?'Mensaje copiado. Envíalo a sjkhvacr@gmail.com.':'Message copied. Send it to sjkhvacr@gmail.com.'}).catch(function(){$('#status').textContent=es?'No se pudo copiar. Llama al 240-388-0051.':'Could not copy. Call 240-388-0051.'})}}
})();
(function(){
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('.hx').forEach(function(h){var sec=h.closest('section');
function pick(k){h.dataset.active=k;$$('.side button',h).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.sys===k)});$$('.info',h).forEach(function(x){x.hidden=x.dataset.sys!==k});$$('.pin',h).forEach(function(p){p.classList.toggle('on',p.dataset.sys===k)})}
$$('.side button,.pin',h).forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.sys)})});pick('cool');
$$('[data-season]',sec).forEach(function(b){b.onclick=function(){var w=b.dataset.season==='winter';$$('[data-season]',sec).forEach(function(x){x.setAttribute('aria-pressed',x===b)});h.classList.toggle('winter',w);h.classList.toggle('summer',!w);h.querySelector('.temp').textContent=w?'68':'72';pick(w?'heat':'cool')}})});
var bar=document.createElement('div');bar.className='bar-top';document.body.appendChild(bar);
function sc(){var m=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')';if(!calm&&scrollY<1200)$$('.hero .bg,.phead .bg').forEach(function(i){i.style.setProperty('--py',scrollY*.28+'px')})}
addEventListener('scroll',sc,{passive:true});sc();
if(!calm&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
$$('.sh,.head,.pc,.row figure,.row>div,.duo2>*,.gallery,.hx,.steps li,.review blockquote,.cta .wrap,.cases>*,.why>*,.pane,.map,.faq>*').forEach(function(e){var i=Array.prototype.indexOf.call(e.parentNode.children,e);e.style.setProperty('--d',(e.matches('.pc,.steps li,.pane')?i*.12:0)+'s');if(e.matches('.pc')&&matchMedia('(max-width:760px)').matches)return;e.classList.add('rv');io.observe(e)})}
var dock=document.querySelector('.dock'),small=matchMedia('(max-width:760px)');
function dk(){dock.classList.toggle('show',scrollY>420&&!document.querySelector('.page:not([hidden]) .contactTop, main>.contactTop'))}addEventListener('scroll',dk,{passive:true});dk();
function vb(){$$('.house').forEach(function(s){s.setAttribute('viewBox',small.matches?'145 45 840 575':'70 30 920 590')})}small.addEventListener('change',vb);vb();
$$('.side button,.pin,[data-season]').forEach(function(b){b.addEventListener('click',function(){var ol=document.querySelector('.side ol'),a=ol&&ol.querySelector('[aria-pressed=true]');if(a&&small.matches)ol.scrollTo({left:a.parentNode.offsetLeft-20,behavior:'smooth'})})});
$$('.night').forEach(function(n){n.addEventListener('pointermove',function(e){var r=n.getBoundingClientRect();n.style.setProperty('--mx',e.clientX-r.left+'px');n.style.setProperty('--my',e.clientY-r.top+'px')})})})();
