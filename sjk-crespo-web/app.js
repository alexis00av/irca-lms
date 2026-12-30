(function(){
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))},$=function(s,r){return (r||document).querySelector(s)};
var store={get:function(){try{return localStorage.getItem('lang')}catch(e){return null}},set:function(v){try{localStorage.setItem('lang',v)}catch(e){}}};
var es=false;$$('[data-es]').forEach(function(e){e.dataset.enT=e.textContent});
function lang(v){es=v;$$('[data-es]').forEach(function(e){e.textContent=es?e.dataset.es:e.dataset.enT});document.documentElement.lang=es?'es':'en';$('#lang').textContent=es?'EN':'ES';store.set(es?'es':'en')}
$('#lang').onclick=function(){lang(!es)};if(store.get()==='es')lang(true);
var nav=$('#nav'),mb=$('#menu');function menu(o){nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)}
mb.onclick=function(){menu(!nav.classList.contains('open'))};$$('a',nav).forEach(function(a){a.addEventListener('click',function(){menu(false);a.blur()})});
function up(){$('header').classList.toggle('up',scrollY>20)}addEventListener('scroll',up,{passive:true});up();
$$('[data-mode]').forEach(function(b){b.onclick=function(){var m=b.dataset.mode;$('#hero').dataset.m=m;$$('[data-mode]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.m').forEach(function(x){x.hidden=x.dataset.for!==m});$$('.shot img').forEach(function(x){x.classList.toggle('on',x.dataset.for===m)});$('#heroGo').setAttribute('href','contact.html?service='+{cool:'cooling',heat:'cooling',water:'water'}[m])}});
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