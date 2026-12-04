/* Kit Design Studio · versão 7: fichário das pastas e comportamentos da página */
(function(){
  var d=document,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,temIO='IntersectionObserver' in window;
  var largo=matchMedia('(min-width:900px)'),comMouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  d.documentElement.classList.add('js');
  function todos(s,r){return [].slice.call((r||d).querySelectorAll(s))}

  /* entrada suave dos blocos */
  var rv=todos('.rv');
  if(!temIO||calmo){rv.forEach(function(e){e.classList.add('in')})}
  else{var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.05});rv.forEach(function(e){io.observe(e)})}

  /* ---------- fichário ---------- */
  var fx=d.querySelector('.fx');
  if(fx){
    var trilho=fx.querySelector('.fx-pastas'),pastas=todos('.fx-p',fx),abas=fx.querySelector('.fx-abas'),bts=[],atual=-1;
    /* abas do celular: mostram em que pasta a pessoa está e levam até ela */
    pastas.forEach(function(p,i){
      var b=d.createElement('button');b.type='button';b.innerHTML='<i></i>';b.appendChild(d.createTextNode(p.getAttribute('data-nome')));
      b.style.setProperty('--c',getComputedStyle(p).getPropertyValue('--c'));
      b.addEventListener('click',function(){trilho.scrollTo({left:p.offsetLeft-trilho.offsetLeft-(trilho.clientWidth-p.offsetWidth)/2,behavior:calmo?'auto':'smooth'})});
      abas.appendChild(b);bts.push(b);
      /* miniaturas (celular): trocam a página mostrada, sem sair do lugar */
      var imgs=todos('.fx-pags img',p),minis=p.querySelector('.fx-minis');
      if(imgs.length>1&&minis)imgs.forEach(function(im,k){
        var m=d.createElement('button');m.type='button';m.setAttribute('aria-label','Página '+(k+1));if(k===0)m.className='at';
        var t=new Image();t.loading='lazy';t.alt='';t.src=im.getAttribute('src');t.width=im.width;t.height=im.height;m.appendChild(t);
        m.addEventListener('click',function(){imgs.forEach(function(x){x.classList.toggle('at',x===im)});todos('button',minis).forEach(function(x){x.classList.toggle('at',x===m)})});
        minis.appendChild(m);
      });
      /* computador: clique abre no lugar; setas passam as páginas para o lado */
      p.querySelector('.fx-aba').addEventListener('click',function(){if(largo.matches)abre(i)});
      var tira=p.querySelector('.fx-pags');
      todos('.fx-nav button',p).forEach(function(n){n.addEventListener('click',function(){tira.scrollBy({left:(+n.getAttribute('data-d'))*tira.clientWidth*.7,behavior:calmo?'auto':'smooth'})})});
    });
    function abre(i){
      if(i===atual)return;atual=i;
      pastas.forEach(function(p,k){p.classList.toggle('ab',k===i);p.querySelector('.fx-aba').setAttribute('aria-expanded',k===i?'true':'false')});
      bts.forEach(function(b,k){b.classList.toggle('at',k===i)});
      var b=bts[i];if(b&&abas.scrollTo)abas.scrollTo({left:b.offsetLeft-abas.offsetLeft-(abas.clientWidth-b.offsetWidth)/2,behavior:calmo?'auto':'smooth'});
    }
    /* celular: a pasta que chega ao centro abre */
    var tk=false;
    function centro(){tk=false;if(largo.matches)return;var c=trilho.scrollLeft+trilho.clientWidth/2,b=0,m=1e9;pastas.forEach(function(p,i){var x=Math.abs(p.offsetLeft-trilho.offsetLeft+p.offsetWidth/2-c);if(x<m){m=x;b=i}});abre(b)}
    trilho.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(centro)}},{passive:true});
    abre(0);
  }

  /* 3 passos e bônus: o card que está no meio da tela acende; no computador o bônus acende com o mouse */
  function acende(sel,um){
    var cs=todos(sel);if(!cs.length)return;
    if(!temIO){cs.forEach(function(c){c.classList.add('on')});return}
    var o=new IntersectionObserver(function(en){en.forEach(function(e){
      if(um){if(e.isIntersecting){cs.forEach(function(c){c.classList.toggle('on',c===e.target)})}}
      else e.target.classList.toggle('on',e.isIntersecting);
    })},{rootMargin:um?'-42% 0px -42% 0px':'-22% 0px -22% 0px',threshold:0});
    cs.forEach(function(c){o.observe(c)});
  }
  acende('.pilha article',true);
  var bns=todos('.bn');
  if(comMouse&&largo.matches){bns.forEach(function(b){b.addEventListener('mouseenter',function(){b.classList.add('on')});b.addEventListener('mouseleave',function(){b.classList.remove('on')})})}
  else{acende('.bn',false);bns.forEach(function(b){b.addEventListener('touchstart',function(){b.classList.add('on')},{passive:true})})}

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
