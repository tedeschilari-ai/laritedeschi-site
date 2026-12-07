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
    e.target.style.transitionDelay=Math.min(ir.indexOf(e.target),6)*70+'ms';
    e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});rv.forEach(function(e){io.observe(e)})}

  /* ---------- pastas ---------- */
  var fx=d.querySelector('.fx');
  if(fx){
    var trilho=fx.querySelector('.fx-pastas'),pastas=todos('.fx-p',fx),atual=-1,visto=false,sobre=false,pausa=0;
    pastas.forEach(function(p){todos('.folhas img',p).forEach(function(im,k){im.setAttribute('data-k',k);im.style.setProperty('--k',k)})});
    /* a pasta em destaque levanta as folhas, em leque */
    function destaca(i){if(i===atual)return;atual=i;pastas.forEach(function(p,k){p.classList.toggle('ab',k===i)})}
    function alvo(i){var p=pastas[i];return largo.matches?p.offsetLeft-trilho.offsetLeft-6:p.offsetLeft-trilho.offsetLeft-(trilho.clientWidth-p.offsetWidth)/2}
    function perto(){var b=0,m=1e9;pastas.forEach(function(p,i){var x=Math.abs(alvo(i)-trilho.scrollLeft);if(x<m){m=x;b=i}});return b}
    var tk=false;
    function marca(){tk=false;if(visto&&!sobre)destaca(perto())}
    trilho.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(marca)}},{passive:true});
    /* computador: o mouse passa o destaque para a pasta apontada; ao sair, volta para a pasta da vez */
    pastas.forEach(function(p,i){p.addEventListener('mouseenter',function(){if(comMouse){sobre=true;destaca(i)}})});
    fx.addEventListener('mouseleave',function(){if(comMouse){sobre=false;destaca(perto())}});
    /* as folhas sobem assim que a pasta aparece inteira na tela, ainda na parte de baixo */
    function chegou(){if(visto)return;var r=pastas[0].querySelector('.pasta').getBoundingClientRect();if(r.bottom<=innerHeight&&r.bottom>0){visto=true;destaca(perto());removeEventListener('scroll',chegou)}}
    addEventListener('scroll',chegou,{passive:true});chegou();
    /* avança sozinho de pasta em pasta, só para mostrar que dá para passar; para quando a pessoa toca, arrasta ou põe o mouse */
    if(!calmo){
      var toca=function(){pausa=Date.now()+5000};
      ['touchstart','pointerdown','wheel'].forEach(function(e){trilho.addEventListener(e,toca,{passive:true})});
      var naTela=false;if(temIO)new IntersectionObserver(function(e){naTela=e[0].isIntersecting},{threshold:.5}).observe(trilho);else naTela=true;
      /* a 1ª troca vem rápido (1,2 s depois de a dobra aparecer), para a pessoa perceber de cara; depois a cada 3,5 s */
      var andou=false,relogio=null;
      function passo(){
        relogio=setTimeout(passo,3500);
        if(!naTela||!visto||sobre||Date.now()<pausa||d.hidden)return;
        var i=perto(),fim=trilho.scrollLeft>=trilho.scrollWidth-trilho.clientWidth-4,prox=(fim||i>=pastas.length-1)?0:i+1;
        trilho.scrollTo({left:alvo(prox),behavior:'smooth'});
      }
      function liga(){if(andou||!visto)return;andou=true;relogio=setTimeout(passo,1200)}
      addEventListener('scroll',liga,{passive:true});liga();
      fx.addEventListener('mouseenter',function(){if(comMouse)sobre=true});
    }
  }

  /* passo 2: a capa do documento troca de cor, como quem personaliza */
  var capa=d.querySelector('.doc .capa'),cores=todos('.doc .cores i');
  if(capa&&cores.length&&!calmo){var ci=0;setInterval(function(){ci=(ci+1)%cores.length;capa.style.background=cores[ci].style.background;cores.forEach(function(c,k){c.classList.toggle('at',k===ci)})},1800)}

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
