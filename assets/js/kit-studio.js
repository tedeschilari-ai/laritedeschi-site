/* Kit Design Studio · versão 6: comportamentos da página (sem o escola.js) */
(function(){
  var d=document,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,temIO='IntersectionObserver' in window;
  d.documentElement.classList.add('js');

  /* entrada suave dos blocos */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if(!temIO||calmo){rv.forEach(function(e){e.classList.add('in')})}
  else{var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.05});rv.forEach(function(e){io.observe(e)})}

  /* pastas: no computador abrem com o mouse; sem mouse, abrem conforme a pessoa rola a página */
  var pastas=[].slice.call(d.querySelectorAll('.k-pasta'));
  if(pastas.length){
    var comMouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
    if(comMouse){pastas.forEach(function(p){p.addEventListener('mouseenter',function(){p.classList.add('ab')});p.addEventListener('mouseleave',function(){p.classList.remove('ab')});p.addEventListener('focus',function(){p.classList.add('ab')});p.addEventListener('blur',function(){p.classList.remove('ab')})})}
    else if(!temIO||calmo){pastas.forEach(function(p){p.classList.add('ab')})}
    else{
      var po=new IntersectionObserver(function(en){en.forEach(function(e){
        if(!e.isIntersecting)return;var i=pastas.indexOf(e.target);
        e.target.classList.add('ab');po.unobserve(e.target);
      })},{rootMargin:'0px 0px -22% 0px',threshold:.7});
      pastas.forEach(function(p){po.observe(p)});
    }
  }

  /* depoimentos: bolinhas do carrossel no celular */
  var car=d.querySelector('.k-depos'),dots=d.querySelector('.k-dots');
  if(car&&dots){
    var ps=[].slice.call(car.children);ps.forEach(function(){dots.appendChild(d.createElement('i'))});
    var ds=[].slice.call(dots.children);
    var marca=function(){var c=car.scrollLeft+car.clientWidth/2,b=0,m=1e9;ps.forEach(function(p,i){var x=Math.abs(p.offsetLeft+p.offsetWidth/2-car.offsetLeft-c);if(x<m){m=x;b=i}});ds.forEach(function(e,i){e.classList.toggle('on',i===b)})};
    car.addEventListener('scroll',function(){requestAnimationFrame(marca)},{passive:true});marca();
  }

  /* WhatsApp: no celular só aparece depois da primeira tela, para não cobrir o botão de compra */
  var wa=d.querySelector('.k-wa');
  if(wa){var f=function(){wa.classList.toggle('no-topo',scrollY<200)};addEventListener('scroll',f,{passive:true});f()}

  /* checkout: leva as UTMs da página para a Kiwify e avisa o pixel (igual ao escola.js) */
  var params=new URLSearchParams(location.search);
  d.querySelectorAll('a[href*="pay.kiwify.com.br"]').forEach(function(a){
    try{var url=new URL(a.href);params.forEach(function(v,key){if(/^(utm_|src|sck|fbclid)/.test(key)&&!url.searchParams.has(key))url.searchParams.set(key,v)});a.href=url.toString()}catch(e){}
    a.addEventListener('click',function(){try{if(window.fbq)fbq('track','InitiateCheckout',{content_name:d.body.dataset.curso||''})}catch(e){}});
  });
})();
