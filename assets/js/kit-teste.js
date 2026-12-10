/* Kit Design Studio · teste A/B da barra fixa (dez/2026)
   A = /kitdesignstudio/2/  (sem barra)   B = /kitdesignstudio/2b/  (com barra fixa no celular)
   1) Marca o clique em cada botão de compra: cada botão tem data-clique="clique_<lugar>".
      Meta Pixel: evento personalizado com o mesmo nome (ex.: clique_topo), com a versão (A ou B).
      Clarity: evento com o mesmo nome e a etiqueta "versao" = A ou B, para filtrar as gravações.
      O destino dos botões não muda, e o InitiateCheckout do kit-v10.js continua igual.
   2) Barra fixa (só existe no HTML da B, só aparece no celular): igual à /2-antiga, aparece quando
      nenhum outro botão de compra está na tela e some quando algum deles aparece. */
(function(){
  var d=document,versao=d.body.getAttribute('data-versao')||'';
  try{if(window.clarity&&versao)clarity('set','versao',versao)}catch(e){}
  [].forEach.call(d.querySelectorAll('[data-clique]'),function(a){
    a.addEventListener('click',function(){
      var nome=a.getAttribute('data-clique');
      try{if(window.fbq)fbq('trackCustom',nome,{versao:versao,content_name:d.body.dataset.curso||''})}catch(e){}
      try{if(window.clarity){clarity('set','botao',nome);clarity('event',nome)}}catch(e){}
    });
  });

  var bar=d.getElementById('barra-compra');
  if(!bar||!('IntersectionObserver' in window))return;
  var alvos=[d.getElementById('topo'),d.querySelector('#fichario .cta'),d.querySelector('#depoimentos .cta'),d.querySelector('#comprar .preco'),d.querySelector('#fechamento .painel')].filter(Boolean);
  var vis=new Set();
  var io=new IntersectionObserver(function(en){
    en.forEach(function(e){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)});
    var on=vis.size===0;bar.classList.toggle('on',on);d.body.classList.toggle('com-barra',on);
  },{threshold:0});
  alvos.forEach(function(a){io.observe(a)});
})();
