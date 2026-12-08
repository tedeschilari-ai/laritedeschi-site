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
    /* computador (tela larga ou mouse): setas dos lados para passar as pastas, uma por clique.
       A da esquerda some no início e a da direita no fim. No celular não há setas. */
    if(largo.matches||comMouse){
      var st=[-1,1].map(function(dir){
        var b=d.createElement('button');b.type='button';b.className='fx-seta '+(dir<0?'esq':'dir');b.setAttribute('aria-label',dir<0?'Pastas anteriores':'Próximas pastas');
        b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(dir<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6')+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        b.addEventListener('click',function(){var i=Math.max(0,Math.min(pastas.length-1,perto()+dir));trilho.scrollTo({left:alvo(i),behavior:calmo?'auto':'smooth'})});
        fx.appendChild(b);return b});
      var ts=false,veSetas=function(){ts=false;var max=trilho.scrollWidth-trilho.clientWidth;st[0].classList.toggle('some',trilho.scrollLeft<8);st[1].classList.toggle('some',max<8||trilho.scrollLeft>=max-8)};
      trilho.addEventListener('scroll',function(){if(!ts){ts=true;requestAnimationFrame(veSetas)}},{passive:true});addEventListener('resize',veSetas);veSetas();
    }
    /* celular: avança sozinho de pasta em pasta, só para mostrar que dá para passar. Começa logo (0,5 s depois
       de a pasta aparecer) e troca a cada 2,5 s; para quando a pessoa toca ou arrasta e volta 5 s depois.
       Computador (tela larga ou mouse): não avança sozinho; as folhas sobem ao passar o mouse. */
    if(!calmo&&!largo.matches&&!comMouse){
      var toca=function(){pausa=Date.now()+5000;anim=0};
      ['touchstart','pointerdown','wheel'].forEach(function(e){trilho.addEventListener(e,toca,{passive:true})});
      var naTela=false;if(temIO)new IntersectionObserver(function(e){naTela=e[0].isIntersecting},{threshold:.5}).observe(trilho);else naTela=true;
      /* troca curta (0,38 s), feita aqui para não depender do tempo da rolagem suave do navegador */
      var anim=0;
      function desliza(ate){
        var de=trilho.scrollLeft,t0=performance.now(),id=++anim;trilho.style.scrollSnapType='none';
        (function q(t){if(id!==anim){trilho.style.scrollSnapType='';return}
          var k=Math.min(1,(t-t0)/380),e=1-Math.pow(1-k,3);trilho.scrollLeft=de+(ate-de)*e;
          if(k<1)requestAnimationFrame(q);else{trilho.style.scrollSnapType='';anim=0}})(t0);
      }
      var andou=false;
      function passo(){
        setTimeout(passo,2500);
        if(!naTela||!visto||Date.now()<pausa||d.hidden)return;
        var i=perto(),prox=i>=pastas.length-1?0:i+1;desliza(alvo(prox));
      }
      function liga(){if(andou||!visto)return;andou=true;setTimeout(passo,500)}
      addEventListener('scroll',liga,{passive:true});liga();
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
