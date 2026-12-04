/* =========================================================
   Funcionários de IA · laritedeschi.com/funcionariosdeia
   Este arquivo carrega ANTES do escola.js, para o link do checkout
   já estar nos botões quando o escola.js repassa as UTMs e avisa o Pixel.
   ========================================================= */

/* Link do checkout: vem do atributo data-link-checkout do <body> no index.html.
   Vazio = os botões de compra levam para a dobra do preço. */
(function(){
  var url=(document.body.getAttribute('data-link-checkout')||'').trim();
  document.querySelectorAll('a[data-checkout]').forEach(function(a){a.href=url||'#preco'});
})();

/* Funcionários de IA · animações da página
   .anim ganha .on quando entra na tela (as peças .a entram em sequência).
   data-loop="ms" repete a animação enquanto o bloco está visível. */
(function(){
  var d=document.documentElement;
  var parado=d.classList.contains('fim')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  var els=[].slice.call(document.querySelectorAll('.anim'));
  if(parado||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}
  var vis=[];
  var io=new IntersectionObserver(function(en){en.forEach(function(e){
    var t=e.target,i=vis.indexOf(t);
    if(e.isIntersecting){if(i<0)vis.push(t);t.classList.add('on')}
    else if(i>=0)vis.splice(i,1);
  })},{threshold:.2});
  els.forEach(function(e){io.observe(e)});

  /* bônus: confetes 2D, uma vez, quando a dobra entra na tela */
  var bonus=document.getElementById('bonus');
  if(bonus){
    var io2=new IntersectionObserver(function(en){en.forEach(function(e){
      if(!e.isIntersecting)return;io2.disconnect();
      var cx=document.createElement('div');cx.className='confete';cx.setAttribute('aria-hidden','true');
      var cores=['#FEB273','#F2B0FF','#CFC9FF','#ffffff'],h=bonus.offsetHeight;
      for(var n=0;n<34;n++){
        var c=document.createElement('i');
        c.style.left=(Math.random()*100)+'%';c.style.background=cores[n%4];
        c.style.setProperty('--d',(Math.random()*.7).toFixed(2)+'s');
        c.style.setProperty('--t',(1.8+Math.random()*1.2).toFixed(2)+'s');
        c.style.setProperty('--y',Math.round(h*(.55+Math.random()*.4))+'px');
        c.style.setProperty('--r',Math.round(360+Math.random()*540)+'deg');
        cx.appendChild(c);
      }
      bonus.appendChild(cx);setTimeout(function(){if(cx.parentNode)cx.parentNode.removeChild(cx)},4200);
    })},{threshold:.35});
    io2.observe(bonus);
  }
})();


/* Vídeos curtos sem som: só carregam e tocam quando estão na tela */
(function(){
  var vs=[].slice.call(document.querySelectorAll('video[data-src]'));
  if(!vs.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var io=new IntersectionObserver(function(en){en.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){})}
    else if(!v.paused)v.pause();
  })},{rootMargin:'120px'});
  vs.forEach(function(v){io.observe(v)});
})();

/* carrossel da equipe no celular: passa sozinho até a pessoa tocar */
(function(){
  var t=document.getElementById('tour'),p=document.getElementById('pts');if(!t||!p)return;
  var fs=[].slice.call(t.children),k=0,vis=false,para=false;
  fs.forEach(function(_,n){var d=document.createElement('i');if(!n)d.className='on';p.appendChild(d)});
  var cel=function(){return matchMedia('(max-width:640px)').matches};
  var vai=function(n){t.scrollTo({left:fs[n].offsetLeft-(t.clientWidth-fs[n].offsetWidth)/2,behavior:'smooth'})};
  t.addEventListener('scroll',function(){
    var c=t.scrollLeft+t.clientWidth/2,m=0,best=1e9;
    fs.forEach(function(f,n){var x=Math.abs(f.offsetLeft+f.offsetWidth/2-c);if(x<best){best=x;m=n}});
    if(m!==k){k=m;[].forEach.call(p.children,function(d,n){d.className=n===k?'on':''})}
  },{passive:true});
  ['touchstart','pointerdown'].forEach(function(e){t.addEventListener(e,function(){para=true},{passive:true})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:.5}).observe(t);
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(function(){if(cel()&&vis&&!para&&!document.hidden)vai((k+1)%fs.length)},3600);
})();

/* Simulação: clique num funcionário e veja a entrega */
(function(){
  var sim=document.getElementById('sim'),t=document.getElementById('sim-t');if(!sim||!t)return;
  var msgs=document.getElementById('sim-msgs'),txt=document.getElementById('sim-txt'),chips=document.getElementById('sim-chips');
  var bts=[].slice.call(sim.querySelectorAll('aside button'));
  var cen=[].slice.call(t.content.children);
  var nomes=bts.map(function(b){return b.querySelector('b').textContent});
  var ST='<svg class="st" viewBox="0 0 237 237" aria-hidden="true"><use href="#est"/></svg>';
  var run=0,auto=true,timer,cur=-1;
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  cen.forEach(function(c,i){var b=document.createElement('button');b.type='button';b.textContent=c.dataset.chip;b.onclick=function(){parar();vai(i)};chips.appendChild(b)});
  var cb=[].slice.call(chips.children);
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
  function wait(ms,id){return new Promise(function(r,j){setTimeout(function(){id===run?r():j()},reduz?Math.min(ms,80):ms)})}
  function add(html){var d=document.createElement('div');d.innerHTML=html;var el=d.firstChild;msgs.appendChild(el);msgs.scrollTop=msgs.scrollHeight;return el}
  function marca(i){
    bts.forEach(function(b,n){b.classList.toggle('at',n===i)});cb.forEach(function(b,n){b.classList.toggle('at',n===i)});
    var a=bts[i].parentNode,s=a.parentNode;if(s.scrollWidth>s.clientWidth+2)s.scrollTo({left:a.offsetLeft-14,behavior:'smooth'});
    var c=cb[i];chips.scrollTo({left:c.offsetLeft-12,behavior:'smooth'});
  }
  function vai(i){
    var id=++run,c=cen[i];cur=i;marca(i);msgs.innerHTML='';txt.textContent='';
    var ped=c.dataset.ped,k=0;
    (function digita(){
      if(id!==run)return;
      if(k<=ped.length){txt.textContent=ped.slice(0,k);k+=reduz?ped.length:2;setTimeout(digita,22);return}
      wait(350,id).then(function(){
        txt.textContent='';
        add('<div class="eu"><span>'+esc(ped)+'</span>'+(c.dataset.anexo?'<em class="anexo">'+esc(c.dataset.anexo)+'</em>':'')+'</div>');
        if(i===0)return wait(500,id);
        return wait(600,id).then(function(){add('<div class="ia">'+ST+'<div><b>Diretora de Operações</b><p>Passei pro '+esc(nomes[i])+'.</p></div></div>');return wait(500,id)});
      }).then(function(){
        var d=add('<div class="ia">'+ST+'<div><b>'+esc(nomes[i])+'</b><p><span class="dots"><i></i><i></i><i></i></span></p></div></div>');
        return wait(1300,id).then(function(){
          var box=d.querySelector('div');box.innerHTML='<b>'+esc(nomes[i])+'</b><p>'+esc(c.dataset.txt)+'</p>'+c.innerHTML;
          box.querySelectorAll('img').forEach(function(im){im.loading='eager';im.onload=function(){msgs.scrollTop=msgs.scrollHeight}});
          msgs.scrollTop=msgs.scrollHeight;
          if(auto)timer=setTimeout(function(){if(auto)vai((i+1)%cen.length)},5200);
        });
      }).catch(function(){});
    })();
  }
  function parar(){auto=false;clearTimeout(timer)}
  bts.forEach(function(b,i){b.onclick=function(){parar();vai(i)}});
  document.getElementById('sim-envia').onclick=function(){parar();vai(cur<0?1:(cur+1)%cen.length)};
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting&&cur<0){vai(1)}},{threshold:.3});io.observe(sim);
})();

/* Demonstração do topo: escolha um pedido e veja a entrega */
(function(){
  var d=document.getElementById('demo'),t=document.getElementById('sim-t'),ic=document.getElementById('demo-ic');if(!d||!t||!ic)return;
  var chat=document.getElementById('demo-chat'),out=document.getElementById('demo-out'),chips=document.getElementById('demo-chips');
  var cen=[].slice.call(t.content.children),icos=[].slice.call(ic.content.children);
  var vazio=out.innerHTML,run=0,auto=true,timer,cur=-1;
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s){var e=document.createElement('div');e.textContent=s;return e.innerHTML}
  function wait(ms,id){return new Promise(function(r,j){setTimeout(function(){id===run?r():j()},reduz?60:ms)})}
  function add(html){var e=document.createElement('div');e.innerHTML=html;var el=e.firstChild;chat.appendChild(el);return el}
  function tile(i){return '<span class="x-tile">'+icos[i].innerHTML+'</span>'}
  function nome(i){return icos[i].getAttribute('data-n')}
  cen.forEach(function(c,i){var b=document.createElement('button');b.type='button';b.textContent=c.getAttribute('data-chip');b.addEventListener('click',function(){auto=false;clearTimeout(timer);vai(i)});chips.appendChild(b)});
  var bs=[].slice.call(chips.children);
  function vai(i){
    var id=++run,c=cen[i];cur=i;
    bs.forEach(function(b,n){b.classList.toggle('at',n===i)});
    chat.innerHTML='';out.innerHTML=vazio;out.classList.remove('cheio');
    var anexo=c.getAttribute('data-anexo');
    add('<div class="m-eu"><span>'+esc(c.getAttribute('data-ped'))+'</span>'+(anexo?'<em>'+esc(anexo)+'</em>':'')+'</div>');
    wait(700,id).then(function(){
      if(i>0){add('<div class="m-ia">'+tile(0)+'<div><b>'+nome(0)+'</b><p>Passei pro '+esc(nome(i))+'.</p></div></div>');return wait(800,id)}
    }).then(function(){
      var m=add('<div class="m-ia acionado">'+tile(i)+'<div><b>'+esc(nome(i))+'</b><p><span class="dots"><i></i><i></i><i></i></span></p></div></div>');
      return wait(1400,id).then(function(){
        m.querySelector('p').textContent=c.getAttribute('data-txt');
        out.innerHTML='<div class="x-ent"><small>Entrega · '+esc(nome(i))+'</small>'+c.innerHTML+'</div>';out.classList.add('cheio');
        [].forEach.call(out.querySelectorAll('img'),function(im){im.loading='eager'});
        if(auto)timer=setTimeout(function(){if(auto)vai((i+1)%cen.length)},5500);
      });
    }).catch(function(){});
  }
  vai(1);
})();
