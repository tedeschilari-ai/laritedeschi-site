/* Kit Design Studio · versão 9: carrossel de pastas fechadas, com as folhas inteiras subindo para espiar e comportamentos da página */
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
    var trilho=fx.querySelector('.fx-pastas'),pastas=todos('.fx-p',fx),pontos=fx.querySelector('.fx-dots'),setas=todos('.fx-ctrl button',fx),ds=[],atual=-1,roda=null;
    pastas.forEach(function(p){todos('.folhas img',p).forEach(function(im,k){im.setAttribute('data-k',k);im.style.setProperty('--k',k)});ds.push(pontos.appendChild(d.createElement('i')))});
    /* a pasta em destaque levanta as folhas; a folha da frente vai trocando, para dar para ver todas */
    function destaca(i){
      if(i===atual)return;atual=i;clearInterval(roda);
      pastas.forEach(function(p,k){p.classList.toggle('ab',k===i)});
      var p=pastas[i];if(!p||calmo)return;var imgs=todos('.folhas img',p),n=imgs.length;if(n<2)return;
      roda=setInterval(function(){imgs.forEach(function(im){var k=(+im.getAttribute('data-k')+n-1)%n;im.setAttribute('data-k',k);im.style.setProperty('--k',k)})},2600);
    }
    function alvo(i){var p=pastas[Math.max(0,Math.min(pastas.length-1,i))];return largo.matches?p.offsetLeft-trilho.offsetLeft-6:p.offsetLeft-trilho.offsetLeft-(trilho.clientWidth-p.offsetWidth)/2}
    function perto(){var c=largo.matches?trilho.scrollLeft:trilho.scrollLeft+trilho.clientWidth/2,b=0,m=1e9;pastas.forEach(function(p,i){var x=Math.abs((largo.matches?p.offsetLeft-trilho.offsetLeft-6:p.offsetLeft-trilho.offsetLeft+p.offsetWidth/2)-c);if(x<m){m=x;b=i}});return b}
    var tk=false,visto=false;
    function marca(){tk=false;var b=perto(),fim=trilho.scrollLeft>=trilho.scrollWidth-trilho.clientWidth-4;
      ds.forEach(function(e,i){e.classList.toggle('on',i===b)});
      if(setas[0])setas[0].disabled=trilho.scrollLeft<4;if(setas[1])setas[1].disabled=fim;
      if(!largo.matches&&visto)destaca(b)}
    trilho.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(marca)}},{passive:true});
    setas.forEach(function(s){s.addEventListener('click',function(){trilho.scrollTo({left:alvo(perto()+(+s.getAttribute('data-d'))),behavior:calmo?'auto':'smooth'})})});
    /* computador: o mouse levanta as folhas */
    pastas.forEach(function(p,i){p.addEventListener('mouseenter',function(){if(comMouse)destaca(i)});p.addEventListener('mouseleave',function(){if(comMouse)destaca(-1)})});
    /* celular: só levanta quando o carrossel aparece na tela */
    if(temIO){var vo=new IntersectionObserver(function(e){if(e[0].isIntersecting){visto=true;if(!comMouse)destaca(perto());vo.disconnect()}},{threshold:.5});vo.observe(trilho)}else{visto=true}
    marca();
  }

  /* 3 passos e bônus: um card aceso por vez. O 1º já começa aceso; o seguinte só acende
     quando o meio dele chega ao meio da tela, que é onde a pessoa está lendo. */
  function umPorVez(sel){
    var cs=todos(sel);if(!cs.length)return null;var at=-1,t=false;
    function liga(i){if(i===at)return;at=i;cs.forEach(function(c,k){c.classList.toggle('on',k===i)})}
    function ve(){t=false;var meio=innerHeight/2,i=0;cs.forEach(function(c,k){var r=c.getBoundingClientRect();if(r.top+r.height/2<=meio)i=k});liga(i)}
    addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(ve)}},{passive:true});addEventListener('resize',ve);ve();
    return {liga:liga,ve:ve,cs:cs};
  }
  umPorVez('.pilha article');
  var bn=umPorVez('.bn');
  if(bn&&comMouse)bn.cs.forEach(function(c,k){c.addEventListener('mouseenter',function(){bn.liga(k)});c.addEventListener('mouseleave',function(){bn.ve()})});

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
