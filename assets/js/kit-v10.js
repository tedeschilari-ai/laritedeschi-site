/* Kit Design Studio · versão 10: carrossel de pastas fechadas, com as folhas inteiras abrindo em leque e comportamentos da página */
(function(){
  var d=document,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,temIO='IntersectionObserver' in window;
  var largo=matchMedia('(min-width:900px)'),comMouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  d.documentElement.classList.add('js');
  function todos(s,r){return [].slice.call((r||d).querySelectorAll(s))}

  /* entrada dos blocos ao rolar, igual à das outras páginas (escola.js): um depois do outro, 70 ms de diferença */
  var rv=todos('.rv');
  if(!temIO||calmo){rv.forEach(function(e){e.classList.add('in')})}
  else{var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){
    var ir=[].slice.call(e.target.parentElement.children).filter(function(x){return x.classList.contains('rv')});
    if(!e.target.classList.contains('print'))e.target.style.transitionDelay=Math.min(ir.indexOf(e.target),6)*70+'ms';
    e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});rv.forEach(function(e){io.observe(e)})}

  /* ---------- pastas ---------- */
  var fx=d.querySelector('.fx');
  if(fx){
    var trilho=fx.querySelector('.fx-pastas'),pastas=todos('.fx-p',fx),pontos=fx.querySelector('.fx-dots'),setas=todos('.fx-ctrl button',fx),pts=[],atual=-1;
    pastas.forEach(function(p){todos('.folhas img',p).forEach(function(im,k){im.setAttribute('data-k',k);im.style.setProperty('--k',k)});pts.push(pontos.appendChild(d.createElement('i')))});
    /* a pasta em destaque levanta as folhas, em leque; a ordem das folhas é fixa (a mais informativa na frente) */
    function destaca(i){
      if(i===atual)return;atual=i;pastas.forEach(function(p,k){p.classList.toggle('ab',k===i)});
    }
    function alvo(i){var p=pastas[Math.max(0,Math.min(pastas.length-1,i))];return largo.matches?p.offsetLeft-trilho.offsetLeft-6:p.offsetLeft-trilho.offsetLeft-(trilho.clientWidth-p.offsetWidth)/2}
    function perto(){var c=largo.matches?trilho.scrollLeft:trilho.scrollLeft+trilho.clientWidth/2,b=0,m=1e9;pastas.forEach(function(p,i){var x=Math.abs((largo.matches?p.offsetLeft-trilho.offsetLeft-6:p.offsetLeft-trilho.offsetLeft+p.offsetWidth/2)-c);if(x<m){m=x;b=i}});return b}
    var tk=false,visto=false;
    function marca(){tk=false;var b=perto(),fim=trilho.scrollLeft>=trilho.scrollWidth-trilho.clientWidth-4;
      pts.forEach(function(e,i){e.classList.toggle('on',i===b)});
      if(setas[0])setas[0].disabled=largo.matches?trilho.scrollLeft<4:b===0;if(setas[1])setas[1].disabled=largo.matches?fim:b===pastas.length-1;
      if(!largo.matches&&visto)destaca(b)}
    trilho.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(marca)}},{passive:true});
    setas.forEach(function(s){s.addEventListener('click',function(){trilho.scrollTo({left:alvo(perto()+(+s.getAttribute('data-d'))),behavior:calmo?'auto':'smooth'})})});
    /* computador: a primeira pasta já aparece aberta e o mouse passa o destaque para a pasta apontada */
    pastas.forEach(function(p,i){p.addEventListener('mouseenter',function(){if(comMouse)destaca(i)})});
    /* as folhas sobem assim que a pasta aparece inteira na tela, ainda na parte de baixo (celular e computador) */
    function chegou(){if(visto)return;var r=pastas[0].querySelector('.pasta').getBoundingClientRect();if(r.bottom<=innerHeight&&r.bottom>0){visto=true;destaca(comMouse?0:perto());removeEventListener('scroll',chegou)}}
    addEventListener('scroll',chegou,{passive:true});chegou();
    marca();
  }

  /* 3 passos e bônus: um card aceso por vez. O 1º já começa aceso; o seguinte só acende
     quando o meio dele chega a 62% da altura da tela (um pouco abaixo do meio), ao descer a página. */
  function umPorVez(sel){
    var cs=todos(sel);if(!cs.length)return null;var at=-1,t=false;
    function liga(i){if(i===at)return;at=i;cs.forEach(function(c,k){c.classList.toggle('on',k===i)})}
    function ve(){t=false;var meio=innerHeight*.62,i=0;cs.forEach(function(c,k){var r=c.getBoundingClientRect();if(r.top+r.height/2<=meio)i=k});liga(i)}
    addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(ve)}},{passive:true});addEventListener('resize',ve);ve();
    return {liga:liga,ve:ve,cs:cs};
  }
  umPorVez('.pilha article');
  var bn=umPorVez('.bn');
  if(bn&&comMouse)bn.cs.forEach(function(c,k){c.addEventListener('mouseenter',function(){bn.liga(k)});c.addEventListener('mouseleave',function(){bn.ve()})});

  /* passo 2: a capa do documento troca de cor, como quem personaliza */
  var capa=d.querySelector('.doc .capa'),cores=todos('.doc .cores i');
  if(capa&&cores.length&&!calmo){var ci=0;setInterval(function(){if(!capa.closest('article').classList.contains('on'))return;ci=(ci+1)%cores.length;capa.style.background=cores[ci].style.background;cores.forEach(function(c,k){c.classList.toggle('at',k===ci)})},1800)}

  /* depoimentos: carrossel para o lado, com setas, bolinhas e arrastar com o mouse */
  var car=d.querySelector('.depos'),dpd=d.querySelector('.dp-dots'),dps=todos('.dp-ctrl button');
  if(car&&dpd){
    var ps=[].slice.call(car.children),bol=ps.map(function(){return dpd.appendChild(d.createElement('i'))}),dt=false;
    function pos(i){var p=ps[Math.max(0,Math.min(ps.length-1,i))];return largo.matches?p.offsetLeft-car.offsetLeft-6:p.offsetLeft-car.offsetLeft-(car.clientWidth-p.offsetWidth)/2}
    function qual(){var b=0,m=1e9;ps.forEach(function(p,i){var x=Math.abs(pos(i)-car.scrollLeft);if(x<m){m=x;b=i}});return b}
    function mdp(){dt=false;var b=qual(),fim=car.scrollLeft>=car.scrollWidth-car.clientWidth-4;if(fim&&largo.matches)b=ps.length-1;
      bol.forEach(function(e,i){e.classList.toggle('on',i===b)});
      if(dps[0])dps[0].disabled=car.scrollLeft<4;if(dps[1])dps[1].disabled=fim||(!largo.matches&&b===ps.length-1)}
    car.addEventListener('scroll',function(){if(!dt){dt=true;requestAnimationFrame(mdp)}},{passive:true});
    dps.forEach(function(s){s.addEventListener('click',function(){car.scrollTo({left:pos(qual()+(+s.getAttribute('data-d'))),behavior:calmo?'auto':'smooth'})})});
    /* computador: segurar e arrastar com o mouse */
    var seg=null;
    car.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;seg={x:e.clientX,l:car.scrollLeft};car.classList.add('pega')});
    addEventListener('pointermove',function(e){if(seg)car.scrollLeft=seg.l-(e.clientX-seg.x)});
    addEventListener('pointerup',function(){if(seg){seg=null;car.classList.remove('pega')}});
    mdp();
  }

  /* WhatsApp: no celular só aparece depois da primeira tela */
  var wa=d.querySelector('.wa');
  if(wa){var f=function(){wa.classList.toggle('no-topo',scrollY<200)};addEventListener('scroll',f,{passive:true});f()}

  /* checkout: leva as UTMs da página para a Kiwify e avisa o pixel (igual ao escola.js) */
  var params=new URLSearchParams(location.search);
  todos('a[href*="pay.kiwify.com.br"]').forEach(function(a){
    try{var url=new URL(a.href);params.forEach(function(v,key){if(/^(utm_|src|sck|fbclid)/.test(key)&&!url.searchParams.has(key))url.searchParams.set(key,v)});a.href=url.toString()}catch(e){}
    a.addEventListener('click',function(){try{if(window.fbq)fbq('track','InitiateCheckout',{content_name:d.body.dataset.curso||''})}catch(e){}});
  });
})();
