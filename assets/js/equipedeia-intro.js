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

/* Demonstração do topo: chat que só responde quando a pessoa escolhe um pedido */
(function(){
  var d=document.getElementById('demo'),t=document.getElementById('sim-t'),ic=document.getElementById('demo-ic');if(!d||!t||!ic)return;
  var chat=document.getElementById('demo-chat'),chips=document.getElementById('demo-chips'),txt=document.getElementById('demo-txt'),ph=document.getElementById('demo-ph');
  var cen=[].slice.call(t.content.children),icos=[].slice.call(ic.content.children),run=0,cur=-1;
  var fazendo=['Organizando o seu dia','Montando a proposta','Montando o cronograma','Preparando o roteiro','Planejando os posts','Escrevendo a legenda','Editando o vídeo','Criando as capas'];
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s){var e=document.createElement('div');e.textContent=s;return e.innerHTML}
  function wait(ms,id){return new Promise(function(r,j){setTimeout(function(){id===run?r():j()},reduz?60:ms)})}
  function fim(){chat.scrollTop=chat.scrollHeight}
  function add(html){var e=document.createElement('div');e.innerHTML=html;var el=e.firstChild;chat.appendChild(el);fim();return el}
  function tile(i){return '<span class="x-tile">'+icos[i].innerHTML+'</span>'}
  function nome(i){return icos[i].getAttribute('data-n')}
  var DOTS='<span class="dots"><i></i><i></i><i></i></span>';
  cen.forEach(function(c,i){var b=document.createElement('button');b.type='button';b.textContent=c.getAttribute('data-chip');b.addEventListener('click',function(){vai(i)});chips.appendChild(b)});
  var bs=[].slice.call(chips.children);
  /* o topo já chega com um pedido pronto no HTML (imagens sem esperar o script); o chip dele fica marcado */
  var ini=chat.getAttribute('data-ini');if(ini!==null&&bs[+ini]){cur=+ini;bs[cur].classList.add('at');fim()}
  function vai(i){
    var id=++run,c=cen[i],ped=c.getAttribute('data-ped'),anexo=c.getAttribute('data-anexo'),k=0;cur=i;
    bs.forEach(function(b,n){b.classList.toggle('at',n===i)});
    chat.innerHTML='';txt.textContent='';ph.hidden=true;
    (function digita(){
      if(id!==run)return;
      if(k<=ped.length&&!reduz){txt.textContent=ped.slice(0,k);k+=3;setTimeout(digita,18);return}
      txt.textContent=ped;
      wait(300,id).then(function(){
        txt.textContent='';ph.hidden=false;
        add('<div class="m-eu"><span>'+esc(ped)+'</span>'+(anexo?'<em>'+esc(anexo)+'</em>':'')+'</div>');
        return wait(700,id);
      }).then(function(){
        if(i===0)return;
        var m=add('<div class="m-ia">'+tile(0)+'<div><b>'+nome(0)+'</b><p>'+DOTS+'</p></div></div>');
        return wait(900,id).then(function(){m.querySelector('p').textContent='Vou passar pro '+nome(i)+'.';fim();return wait(800,id)});
      }).then(function(){
        var m=add('<div class="m-ia acionado">'+tile(i)+'<div><b>'+esc(nome(i))+'</b><p>'+esc(fazendo[i])+' '+DOTS+'</p></div></div>');
        return wait(1800,id).then(function(){
          m.querySelector('div').innerHTML='<b>'+esc(nome(i))+'</b><p>'+esc(c.getAttribute('data-txt'))+'</p><div class="x-ent">'+c.innerHTML+'</div>';
          [].forEach.call(m.querySelectorAll('img'),function(im){im.loading='eager';im.addEventListener('load',fim)});[].forEach.call(m.querySelectorAll('video'),function(v){v.muted=true;v.addEventListener('loadeddata',fim);var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})});fim();
        });
      }).catch(function(){});
    })();
  }
  document.getElementById('demo-send').addEventListener('click',function(){vai((cur+1)%cen.length)});
})();

/* Ciclo: acende um passo de cada vez conforme a página rola */
(function(){
  var c=document.getElementById('ciclo');if(!c)return;
  var its=['.c1','.c2','.c3','.c4'].map(function(s){return c.querySelector(s)}),centro=c.querySelector('.c-centro'),tick=false;
  function upd(){tick=false;var r=c.getBoundingClientRect(),vh=window.innerHeight;
    var p=(vh*0.8-r.top)/(r.height+vh*0.35);p=Math.max(0,Math.min(1,p));var n=Math.floor(p*5.999);
    its.forEach(function(e,k){e.classList.toggle('on',n>k);e.classList.toggle('foco',n===k+1)});
    centro.classList.toggle('on',n>=5);
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});window.addEventListener('resize',upd);upd();
})();

/* 3 passos: o card que está no meio da tela acende */
(function(){
  var cs=[].slice.call(document.querySelectorAll('.x-pilha article'));if(!cs.length)return;var tick=false;
  function upd(){tick=false;var m=window.innerHeight/2,best=0,bd=1e9;
    cs.forEach(function(a,k){var r=a.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-m);if(d<bd){bd=d;best=k}});
    cs.forEach(function(a,k){a.classList.toggle('on',k===best)});
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});window.addEventListener('resize',upd);upd();
})();

/* Equipe: carrossel em 3D */
(function(){
  var cf=document.getElementById('cf');if(!cf)return;
  var palco=cf.querySelector('.x-cf-palco'),cs=[].slice.call(palco.children),n=cs.length,at=0,auto=true,lbl=document.getElementById('cf-n'),mq=window.matchMedia('(max-width:760px)');
  function pos(){
    var w=palco.clientWidth,passo=w<560?Math.min(w*0.52,200):250;
    cs.forEach(function(c,k){
      var dd=k-at;if(!mq.matches){dd=((k-at)%n+n)%n;if(dd>n/2)dd-=n}var a=Math.abs(dd);
      c.style.transform='translate(-50%,0) translateX('+(dd*passo)+'px) translateZ('+(-a*140)+'px) rotateY('+(dd*-26)+'deg)';
      c.style.opacity=a>2?0:(a===0?1:(a===1?.75:.35));c.style.zIndex=10-a;c.style.pointerEvents=a>2?'none':'auto';
      c.classList.toggle('frente',a===0);c.setAttribute('aria-hidden',a===0?'false':'true');
    });
    lbl.textContent=(at+1)+' de '+n;
  }
  function ir(k,user){at=mq.matches?Math.max(0,Math.min(n-1,k)):((k%n)+n)%n;if(user)auto=false;pos()}
  var tr=document.getElementById('trilho'),fx=tr&&tr.querySelector('.x-fixo2'),tk=false;
  function rola(){tk=false;return;var r=tr.getBoundingClientRect(),top=parseFloat(getComputedStyle(fx).top)||0,tot=r.height-fx.offsetHeight;if(tot<=0)return;var p=Math.max(0,Math.min(1,(top-r.top)/tot)),k=Math.min(n-1,Math.floor(p*n));if(k!==at){at=k;pos()}}
  window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(rola)}},{passive:true});
  cs.forEach(function(c,k){c.addEventListener('click',function(){if(k!==at)ir(k,true)})});
  document.getElementById('cf-ant').addEventListener('click',function(){ir(at-1,true)});
  document.getElementById('cf-prox').addEventListener('click',function(){ir(at+1,true)});
  var x0=null;palco.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  palco.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)ir(at+(dx<0?1:-1),true)},{passive:true});
  var vis=false,dica=false;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&mq.matches&&!dica){dica=true;setTimeout(function(){if(auto&&at===0)ir(1)},900)}},{threshold:.6}).observe(cf);
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))setInterval(function(){if(auto&&vis&&!document.hidden&&!mq.matches)ir(at+1)},2800);
  window.addEventListener('resize',pos);pos();rola();
})();

/* Gráfico: a curva desce quando aparece */
(function(){var g=document.getElementById('graf');if(!g||!('IntersectionObserver' in window)){if(g)g.classList.add('vai');return}
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){g.classList.add('vai');o.disconnect()}},{threshold:.55}).observe(g)})();

/* Bônus: destaque passa de um para o outro com a rolagem */
(function(){
  var box=document.getElementById('bonus-cards');if(!box)return;var cs=[].slice.call(box.children),tk=false,mq=window.matchMedia('(max-width:900px)');
  function upd(){tk=false;var vh=window.innerHeight,best=0;
    if(mq.matches){var bd=1e9;cs.forEach(function(c,k){var r=c.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-vh*.5);if(d<bd){bd=d;best=k}})}
    else{var r=box.getBoundingClientRect(),p=(vh*.85-r.top)/(vh*.7);best=Math.max(0,Math.min(cs.length-1,Math.floor(p*cs.length)))}
    cs.forEach(function(c,k){c.classList.toggle('on',k===best)});
  }
  window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});window.addEventListener('resize',upd);upd();
})();

/* Títulos equilibrados: ajusta a quebra pra não sobrar uma ou duas palavras na última linha (funciona também no Safari) */
(function(){
  var sel='.v3 h1,.v3 h2,.v3 .x-fecho,.v3 .apoio,.v3 .x-sub,.v3 .x-painel p';
  function eq(el){
    el.style.maxWidth='';el.style.marginLeft='';el.style.marginRight='';var cs=getComputedStyle(el);if(cs.display==='none')return;
    var h=el.offsetHeight,max=el.offsetWidth,lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;
    if(!h||h<lh*1.6)return;
    var lo=max*0.5,hi=max;
    for(var i=0;i<12;i++){var mid=(lo+hi)/2;el.style.maxWidth=mid+'px';if(el.offsetHeight>h)lo=mid;else hi=mid}
    el.style.maxWidth=Math.ceil(hi+1)+'px';
    /* texto centralizado: a caixa mais estreita também fica no meio */
    if(cs.textAlign==='center'){el.style.marginLeft='auto';el.style.marginRight='auto'}
  }
  function todos(){[].forEach.call(document.querySelectorAll(sel),eq)}
  var t;function depois(){clearTimeout(t);t=setTimeout(todos,150)}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(todos);
  window.addEventListener('load',todos);window.addEventListener('resize',depois);todos();
})();

/* Barra fixa de compra (celular): aparece depois da primeira tela e some quando outro botão de compra está na tela */
(function(){
  var bar=document.getElementById('barra-compra');if(!bar||!('IntersectionObserver' in window))return;
  var alvos=[document.getElementById('topo')].concat([].slice.call(document.querySelectorAll('.bt')).filter(function(b){return !bar.contains(b)})).filter(Boolean);
  var vis=new Set();
  var io=new IntersectionObserver(function(en){
    en.forEach(function(e){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)});
    var on=vis.size===0;bar.classList.toggle('on',on);document.body.classList.toggle('com-barra',on);
  },{threshold:0});
  alvos.forEach(function(a){io.observe(a)});
})();

/* VSL (variação /v): tenta carregar o vídeo; enquanto o arquivo não existe, fica o espaço reservado.
   Tenta começar com som; se o navegador bloquear, começa no mudo e o botão (ou um toque no vídeo) liga o som e volta pro início. */
(function(){
  var box=document.getElementById('vsl');if(!box)return;
  var src=box.getAttribute('data-src'),poster=box.getAttribute('data-poster');if(!src)return;
  var v=document.createElement('video');
  v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  if(poster)v.poster=poster;
  v.addEventListener('loadeddata',function(){box.classList.add('tem-video')});
  v.addEventListener('error',function(){if(v.parentNode)v.parentNode.removeChild(v)});
  v.src=src;box.insertBefore(v,box.firstChild);
  var b=box.querySelector('.vsl-som'),ligado=false;
  /* primeiro tenta começar já com som; se o navegador não deixar, começa no mudo com o botão */
  function mudo(){if(ligado)return;v.muted=true;v.setAttribute('muted','');var q=v.play();if(q&&q.catch)q.catch(function(){})}
  function comSom(){ligado=true;v.controls=true;if(b)b.classList.add('off');solta()}
  /* com a tela de entrada, o vídeo carrega no mudo por trás e só ganha som no botão */
  mudo();
  function visivel(){var r=v.getBoundingClientRect();return r.bottom>0&&r.top<(window.innerHeight||document.documentElement.clientHeight)}
  /* liga o som; se o vídeo está na tela, volta pro início. Se o navegador recusar, continua no mudo e tenta no próximo toque */
  function liga(){if(ligado)return;ligado=true;var ini=visivel();v.muted=false;v.volume=1;if(ini){try{v.currentTime=0}catch(e){}}
    var q=v.play();
    if(q&&q.then)q.then(function(){v.controls=true;if(b)b.classList.add('off');solta()},function(){ligado=false;mudo()});
    else{v.controls=true;if(b)b.classList.add('off');solta()}}
  if(b)b.addEventListener('click',liga);
  v.addEventListener('click',function(e){if(!ligado){e.preventDefault();liga()}});
  /* primeiro toque, clique ou tecla em QUALQUER lugar da página liga o som (o navegador só libera o som com um toque; rolar a tela não conta) */
  var evs=['pointerdown','pointerup','touchend','mousedown','click','keydown'];
  /* só tenta quando o navegador já liberou (evita o vídeo voltar pro início a cada rolagem) */
  function qualquer(){if(ligado||document.documentElement.classList.contains('intro-on'))return;var u=navigator.userActivation;if(u&&!u.isActive)return;liga()}
  function solta(){evs.forEach(function(n){document.removeEventListener(n,qualquer,true)})}
  evs.forEach(function(n){document.addEventListener(n,qualquer,{capture:true,passive:true})});
  /* tela de entrada: o toque no botão libera o som e mostra a página */
  var intro=document.getElementById('intro'),ib=document.getElementById('intro-bt');
  if(intro&&ib)ib.addEventListener('click',function(){
    window.scrollTo(0,0);document.documentElement.classList.remove('intro-on');
    ligado=false;liga();intro.classList.add('sai');
    setTimeout(function(){if(intro.parentNode)intro.parentNode.removeChild(intro)},600);
  });
})();
