/* Kit: tocar num template abre as páginas reais em tela cheia.
   Pinça ou dois toques dão zoom, arrastar move, passar para o lado troca de página.
   As páginas ficam em data-pags="pasta/arquivo-1.webp|..." de cada .mat. */
(function(){
  var mats=[].slice.call(document.querySelectorAll('#o-que-vem .mat[data-pags]'));if(!mats.length)return;
  var lista=[];
  mats.forEach(function(m,mi){
    var nome=m.getAttribute('data-nome')||'';
    m.getAttribute('data-pags').split('|').forEach(function(src,pi,arr){lista.push({src:src,nome:nome,mi:mi,pi:pi,n:arr.length})});
    m.addEventListener('click',function(){abrir(lista.findIndex(function(x){return x.mi===mi}))});
  });

  var ic={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    e:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    d:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    z:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg>'};
  var kz=document.createElement('div');kz.className='kz';kz.setAttribute('role','dialog');kz.setAttribute('aria-modal','true');kz.setAttribute('data-lenis-prevent','');
  kz.innerHTML='<div class="kz-top"><b></b><span></span><button class="kz-x" type="button" aria-label="Fechar">'+ic.x+'</button></div>'+
    '<div class="kz-st"><img alt="" draggable="false"><div class="kz-dica">'+ic.z+'<i style="font-style:normal"></i></div></div>'+
    '<div class="kz-bot"><button class="kz-nav" type="button" data-d="-1" aria-label="Anterior">'+ic.e+'</button><div class="kz-tb"></div><button class="kz-nav" type="button" data-d="1" aria-label="Próxima">'+ic.d+'</button></div>';
  document.body.appendChild(kz);
  var st=kz.querySelector('.kz-st'),img=st.querySelector('img'),tit=kz.querySelector('.kz-top b'),cont=kz.querySelector('.kz-top span'),tb=kz.querySelector('.kz-tb'),dica=kz.querySelector('.kz-dica');
  var toque=window.matchMedia('(pointer:coarse)').matches;
  dica.querySelector('i').textContent=toque?'Toque duas vezes para dar zoom':'Clique duas vezes para dar zoom';

  var at=0,s=1,tx=0,ty=0,bw=0,bh=0,aberto=false,miAtual=-1,volta=null;
  function aplica(suave){img.classList.toggle('suave',!!suave);img.style.transform='translate(calc(-50% + '+tx+'px),calc(-50% + '+ty+'px)) scale('+s+')'}
  function limites(){var W=st.clientWidth,H=st.clientHeight,mx=Math.max(0,(bw*s-W)/2),my=Math.max(0,(bh*s-H)/2);return{mx:mx,my:my}}
  function prende(){var l=limites();tx=Math.min(l.mx,Math.max(-l.mx,tx));ty=Math.min(l.my,Math.max(-l.my,ty))}
  function base(){
    var W=st.clientWidth-20,H=st.clientHeight-20,nw=img.naturalWidth||1600,nh=img.naturalHeight||1131,k=Math.min(W/nw,H/nh);
    bw=nw*k;bh=nh*k;img.style.width=bw+'px';img.style.height=bh+'px';
  }
  function zera(suave){s=1;tx=0;ty=0;aplica(suave)}
  function miniaturas(mi){
    if(mi===miAtual)return;miAtual=mi;tb.innerHTML='';
    lista.forEach(function(x,i){if(x.mi!==mi)return;var b=document.createElement('button');b.type='button';b.style.backgroundImage='url("'+x.src+'")';b.setAttribute('aria-label','Página '+(x.pi+1));b.dataset.i=i;if(/contrato|scripts|briefing/.test(x.src))b.style.setProperty('--ar','.71');tb.appendChild(b)});
  }
  function mostra(i){
    at=(i+lista.length)%lista.length;var x=lista[at];
    tit.textContent=x.nome;cont.textContent=(x.pi+1)+' / '+x.n;
    miniaturas(x.mi);
    [].forEach.call(tb.children,function(b){var on=+b.dataset.i===at;b.classList.toggle('on',on);if(on&&b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'center'})});
    img.style.opacity=0;
    img.onload=function(){base();zera(false);img.style.opacity=1};
    img.src=x.src;if(img.complete&&img.naturalWidth)img.onload();
    var p=lista[(at+1)%lista.length];(new Image()).src=p.src;
  }
  function abrir(i){
    if(i<0)return;volta=document.activeElement;aberto=true;kz.classList.add('on');document.documentElement.classList.add('kz-aberto');
    dica.classList.remove('some');mostra(i);kz.querySelector('.kz-x').focus({preventScroll:true});
  }
  function fechar(){aberto=false;kz.classList.remove('on');document.documentElement.classList.remove('kz-aberto');if(volta&&volta.focus)volta.focus({preventScroll:true})}
  function anda(d){mostra(at+d)}
  function zoomEm(px,py,ns,suave){
    ns=Math.min(5,Math.max(1,ns));var r=st.getBoundingClientRect(),cx=px-r.left-r.width/2,cy=py-r.top-r.height/2,k=ns/s;
    tx=cx-(cx-tx)*k;ty=cy-(cy-ty)*k;s=ns;prende();aplica(suave);if(s>1)dica.classList.add('some');
  }

  kz.querySelector('.kz-x').addEventListener('click',fechar);
  [].forEach.call(kz.querySelectorAll('.kz-nav'),function(b){b.addEventListener('click',function(){anda(+b.dataset.d)})});
  tb.addEventListener('click',function(e){var b=e.target.closest('button');if(b)mostra(+b.dataset.i)});
  document.addEventListener('keydown',function(e){if(!aberto)return;if(e.key==='Escape')fechar();else if(e.key==='ArrowRight')anda(1);else if(e.key==='ArrowLeft')anda(-1)});
  window.addEventListener('resize',function(){if(aberto){base();prende();aplica()}});
  st.addEventListener('wheel',function(e){e.preventDefault();zoomEm(e.clientX,e.clientY,s*(e.deltaY<0?1.18:1/1.18))},{passive:false});

  /* gestos */
  var pts={},ini=null,ultimoToque=0,ultX=0,ultY=0,moveu=false;
  function dois(){var k=Object.keys(pts);return k.length>=2?[pts[k[0]],pts[k[1]]]:null}
  st.addEventListener('pointerdown',function(e){
    try{st.setPointerCapture(e.pointerId)}catch(_){}
    pts[e.pointerId]={x:e.clientX,y:e.clientY};img.classList.remove('suave');st.classList.add('pega');
    var d=dois();
    if(d){ini={tipo:'pinca',dist:Math.hypot(d[0].x-d[1].x,d[0].y-d[1].y),s:s}}
    else{ini={tipo:'um',x:e.clientX,y:e.clientY,tx:tx,ty:ty,t:Date.now()};moveu=false}
  });
  st.addEventListener('pointermove',function(e){
    if(!pts[e.pointerId]||!ini)return;pts[e.pointerId]={x:e.clientX,y:e.clientY};
    var d=dois();
    if(d&&ini.tipo==='pinca'){
      var dist=Math.hypot(d[0].x-d[1].x,d[0].y-d[1].y);
      zoomEm((d[0].x+d[1].x)/2,(d[0].y+d[1].y)/2,ini.s*dist/ini.dist);return;
    }
    if(ini.tipo!=='um')return;
    var dx=e.clientX-ini.x,dy=e.clientY-ini.y;if(Math.abs(dx)+Math.abs(dy)>8)moveu=true;
    if(s>1.02){tx=ini.tx+dx;ty=ini.ty+dy;var l=limites();
      /* no fim da página ampliada, continuar puxando para o lado troca de página */
      ini.sobra=tx>l.mx?tx-l.mx:tx<-l.mx?tx+l.mx:0;prende();aplica()}
    else{tx=dx;ty=Math.max(0,dy)*(Math.abs(dy)>Math.abs(dx)?1:0);aplica()}
  });
  function solta(e){
    if(!pts[e.pointerId])return;delete pts[e.pointerId];st.classList.remove('pega');
    if(!ini)return;var i=ini;
    if(Object.keys(pts).length){var k=Object.keys(pts)[0];ini={tipo:'um',x:pts[k].x,y:pts[k].y,tx:tx,ty:ty,t:Date.now()};moveu=true;return}
    ini=null;
    if(i.tipo==='pinca'){if(s<1.05)zera(true);return}
    var dx=e.clientX-i.x,dy=e.clientY-i.y;
    if(!moveu){
      var agora=Date.now();
      if(agora-ultimoToque<320&&Math.hypot(e.clientX-ultX,e.clientY-ultY)<40){ultimoToque=0;if(s>1.05)zera(true);else zoomEm(e.clientX,e.clientY,2.6,true)}
      else{ultimoToque=agora;ultX=e.clientX;ultY=e.clientY}
      return;
    }
    if(s>1.02){if(Math.abs(i.sobra||0)>70)anda(i.sobra<0?1:-1);return}
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)){anda(dx<0?1:-1);return}
    if(dy>110&&Math.abs(dy)>Math.abs(dx)){fechar();return}
    zera(true);
  }
  st.addEventListener('pointerup',solta);st.addEventListener('pointercancel',solta);
})();
/* teclado: Enter ou espaço num card também abre */
document.addEventListener('keydown',function(e){var m=e.target&&e.target.closest&&e.target.closest('#o-que-vem .mat[data-pags]');if(m&&(e.key==='Enter'||e.key===' ')){e.preventDefault();m.click()}});
