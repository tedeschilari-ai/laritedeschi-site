/* Kit Design Studio · versão 8: pastas fechadas que deixam espiar e comportamentos da página */
(function(){
  var d=document,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,temIO='IntersectionObserver' in window;
  var largo=matchMedia('(min-width:900px)'),comMouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  d.documentElement.classList.add('js');
  function todos(s,r){return [].slice.call((r||d).querySelectorAll(s))}

  /* entrada suave dos blocos */
  var rv=todos('.rv');
  if(!temIO||calmo){rv.forEach(function(e){e.classList.add('in')})}
  else{var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.05});rv.forEach(function(e){io.observe(e)})}

  /* ---------- pastas ---------- */
  var fx=d.querySelector('.fx');
  if(fx){
    var trilho=fx.querySelector('.fx-pastas'),pastas=todos('.fx-p',fx),abas=fx.querySelector('.fx-abas'),bts=[],atual=-1;
    function destaca(i){
      if(i===atual)return;atual=i;
      pastas.forEach(function(p,k){p.classList.toggle('ab',k===i)});
      bts.forEach(function(b,k){b.classList.toggle('at',k===i)});
      var b=bts[i];if(b&&abas.scrollTo&&!largo.matches)abas.scrollTo({left:b.offsetLeft-abas.offsetLeft-(abas.clientWidth-b.offsetWidth)/2,behavior:calmo?'auto':'smooth'});
    }
    pastas.forEach(function(p,i){
      /* celular: os nomes em cima mostram em que pasta a pessoa está e levam até ela */
      var b=d.createElement('button');b.type='button';b.innerHTML='<i></i>';b.appendChild(d.createTextNode(p.getAttribute('data-nome')));
      b.style.setProperty('--c',getComputedStyle(p).getPropertyValue('--c'));
      b.addEventListener('click',function(){trilho.scrollTo({left:p.offsetLeft-trilho.offsetLeft-(trilho.clientWidth-p.offsetWidth)/2,behavior:calmo?'auto':'smooth'})});
      abas.appendChild(b);bts.push(b);
      /* computador: o mouse levanta as folhas da pasta */
      p.addEventListener('mouseenter',function(){if(largo.matches)destaca(i)});
      p.addEventListener('mouseleave',function(){if(largo.matches)destaca(-1)});
    });
    /* celular: a pasta que chega ao centro levanta as folhas */
    var tk=false;
    function centro(){tk=false;if(largo.matches)return;var c=trilho.scrollLeft+trilho.clientWidth/2,b=0,m=1e9;pastas.forEach(function(p,i){var x=Math.abs(p.offsetLeft-trilho.offsetLeft+p.offsetWidth/2-c);if(x<m){m=x;b=i}});destaca(b)}
    trilho.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(centro)}},{passive:true});
    /* só levanta quando a dobra aparece na tela (no celular; no computador espera o mouse) */
    if(temIO&&!largo.matches){var vo=new IntersectionObserver(function(e){if(e[0].isIntersecting){centro();vo.disconnect()}},{threshold:.45});vo.observe(trilho)}
    else if(!largo.matches)centro();
  }

  /* 3 passos e bônus: o card que está no meio da tela acende; no computador o bônus acende com o mouse */
  function acende(sel,um){
    var cs=todos(sel);if(!cs.length)return;
    if(!temIO){cs.forEach(function(c){c.classList.add('on')});return}
    var o=new IntersectionObserver(function(en){
      if(um){var alvo=null;en.forEach(function(e){if(e.isIntersecting&&(!alvo||cs.indexOf(e.target)<cs.indexOf(alvo)))alvo=e.target});if(alvo)cs.forEach(function(c){c.classList.toggle('on',c===alvo)});return}
      en.forEach(function(e){e.target.classList.toggle('on',e.isIntersecting)});
    },{rootMargin:um?'-42% 0px -42% 0px':'-22% 0px -22% 0px',threshold:0});
    cs.forEach(function(c){o.observe(c)});
  }
  acende('.pilha article',true);
  /* bônus: só o card do centro da tela brilha; no computador o mouse também acende */
  var bns=todos('.bn');acende('.bn',true);
  if(comMouse)bns.forEach(function(b){b.addEventListener('mouseenter',function(){bns.forEach(function(x){x.classList.toggle('on',x===b)})})});

  /* passo 2: a capa do documento troca de cor, como quem personaliza */
  var capa=d.querySelector('.doc .capa'),cores=todos('.doc .cores i');
  if(capa&&cores.length&&!calmo){var ci=0;setInterval(function(){if(!capa.closest('article').classList.contains('on'))return;ci=(ci+1)%cores.length;capa.style.background=cores[ci].style.background;cores.forEach(function(c,k){c.classList.toggle('at',k===ci)})},1800)}

  /* depoimentos: bolinhas do carrossel no celular */
  var car=d.querySelector('.depos'),dots=d.querySelector('.dots');
  if(car&&dots){
    var ps=[].slice.call(car.children);ps.forEach(function(){dots.appendChild(d.createElement('i'))});var ds=[].slice.call(dots.children);
    var marca=function(){var c=car.scrollLeft+car.clientWidth/2,b=0,m=1e9;ps.forEach(function(p,i){var x=Math.abs(p.offsetLeft+p.offsetWidth/2-car.offsetLeft-c);if(x<m){m=x;b=i}});ds.forEach(function(e,i){e.classList.toggle('on',i===b)})};
    car.addEventListener('scroll',function(){requestAnimationFrame(marca)},{passive:true});marca();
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
