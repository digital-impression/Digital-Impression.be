(function(){
  var d=document, $=function(s,r){return (r||d).querySelector(s)}, $$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  d.documentElement.classList.add('js');
  var euro=function(n){return '€ '+n.toFixed(2).replace('.',',').replace(',00','')};

  // foto's niet zomaar meenemen: geen rechtermuisknop-opslaan of slepen
  d.addEventListener('contextmenu',function(e){if(e.target.tagName==='IMG')e.preventDefault()});
  d.addEventListener('dragstart',function(e){if(e.target.tagName==='IMG')e.preventDefault()});
  // menu
  var mk=$('.menuknop');
  if(mk){mk.addEventListener('click',function(){var o=d.body.classList.toggle('menu-open');mk.setAttribute('aria-expanded',o)});
    $$('.nav a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-open')})});}

  // reveal
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    $$('.toon').forEach(function(el){io.observe(el)});
  } else $$('.toon').forEach(function(el){el.classList.add('in')});


  // inhoud uit het beheer (prototype: bewaard in deze browser)
  try{var B=JSON.parse(localStorage.getItem('ta-beheer')||'null');if(B){
    var MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],DG=['Zondag','Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag'];
    var esc=function(t){var e=d.createElement('i');e.textContent=t||'';return e.innerHTML};
    if(B.melding&&B.melding.aan&&B.melding.tekst&&sessionStorage.getItem('ta-meld-weg')!==B.melding.tekst){var mb=d.createElement('div');mb.className='meldbalk';mb.innerHTML=esc(B.melding.tekst)+(B.melding.link?' <a href="'+esc(B.melding.link)+'">'+esc(B.melding.linktekst||'Lees meer')+'</a>':'')+'<button type="button" aria-label="Sluit de mededeling">×</button>';d.body.insertBefore(mb,d.body.firstChild);d.body.classList.add('heeft-melding');d.body.style.setProperty('--mh',mb.offsetHeight+'px');mb.querySelector('button').addEventListener('click',function(){try{sessionStorage.setItem('ta-meld-weg',B.melding.tekst)}catch(e){}mb.remove();d.body.classList.remove('heeft-melding')})}
    var evs=(B.evenementen||[]).filter(function(e){return e.titel&&e.datum}).sort(function(a,b){return a.datum<b.datum?-1:1});
    var kaart=function(e){var dt=new Date(e.datum+'T12:00');return '<a class="afspraak" href="evenementen.html#agenda"><b>'+dt.getDate()+'<small>'+MND[dt.getMonth()]+' '+dt.getFullYear()+'</small></b><span><strong>'+esc(e.titel)+'</strong>'+esc([e.plaats,e.uur,e.groep,e.bijdrage].filter(Boolean).join('. '))+'</span></a>'};
    if(evs.length){var e0=evs[0],d0=new Date(e0.datum+'T12:00'),ag=$('#agenda .agenda');
      if(ag){$('.agenda-datum b',ag).textContent=d0.getDate();$('.agenda-datum span',ag).textContent=MND[d0.getMonth()]+' '+d0.getFullYear();$('.agenda-datum small',ag).textContent=DG[d0.getDay()]+(e0.uur?', '+e0.uur:'');$('.agenda-tekst h2',ag).textContent=e0.titel;if(e0.tekst)$('.agenda-tekst .lead',ag).textContent=e0.tekst;
        var fl=$('.feiten',ag);if(fl&&B.evenementenBewerkt){fl.innerHTML=[['Waar',e0.plaats],['Groep',e0.groep],['Bijdrage',e0.bijdrage]].filter(function(x){return x[1]}).map(function(x){return '<li><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></li>'}).join('')}
        if(evs.length>1){var ex=d.createElement('div');ex.className='extra-evs';ex.innerHTML='<h3>Ook op de agenda</h3>'+evs.slice(1).map(kaart).join('');ag.parentNode.appendChild(ex)}}
      var hk=$('#evenementen .afspraak');if(hk){hk.outerHTML=kaart(e0)}}
    var NH=(B.nieuweHonden||[]).filter(function(h){return h.naam}),sp=$('#honden #dia-dieren .dia-spoor'),du=$('#honden #dia-dieren .dia-duimen');
    if(sp&&NH.length){var pijl='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      NH.slice().reverse().forEach(function(h){var a=d.createElement('article');a.className='dia-slide profiel';a.id=h.id;
        a.innerHTML='<div class="profiel-fotos enkel1"><figure class="groot'+(h.foto?'':' leeg')+'">'+(h.foto?'<img src="'+h.foto+'" alt="'+esc(h.naam)+'">':'<span>'+esc(h.naam.charAt(0))+'</span>')+'</figure></div><div class="profiel-tekst"><h3>'+esc(h.naam)+'</h3>'+(h.sub?'<ul class="dier2-feiten"><li>'+esc(h.sub)+'</li></ul>':'')+'<p class="pverhaal">'+esc(h.tekst)+'</p>'+((h.match||[]).length?'<div class="match"><b>Een match met '+esc(h.naam)+'</b><ul>'+h.match.map(function(m){return '<li>'+esc(m)+'</li>'}).join('')+'</ul></div>':'')+(h.coach?'<p class="coach">Begeleid door hondencoach '+esc(h.coach)+'</p>':'')+'<div class="knoprij"><button class="knop knop-groen" type="button" data-kies="'+esc(h.naam)+'" data-doel="#hond">Ik wil '+esc(h.naam)+' leren kennen '+pijl+'</button></div></div>';
        sp.insertBefore(a,sp.firstChild);
        if(du){var kb=d.createElement('button');kb.type='button';kb.setAttribute('role','tab');kb.setAttribute('aria-label',h.naam);kb.innerHTML=(h.foto?'<img src="'+h.foto+'" alt="">':'<i class="letter">'+esc(h.naam.charAt(0))+'</i>')+'<span>'+esc(h.naam)+'</span>';du.insertBefore(kb,du.firstChild)}
        var sel=$('#hond');if(sel){var o=d.createElement('option');o.textContent=h.naam;sel.insertBefore(o,sel.firstChild)}});
      B.honden=B.honden||{};NH.forEach(function(h){B.honden[h.id]={status:h.status}})}
    if(B.honden){var n=0,tot=0;Object.keys(B.honden).forEach(function(id){var h=B.honden[id],sl=d.getElementById(id);tot++;if(h.status==='adoptie')n++;if(sl&&sl.classList.contains('profiel')&&h.status!=='adoptie'){var lb=d.createElement('span');lb.className='status-label'+(h.status==='thuis'?' thuis':'');lb.textContent=h.status==='thuis'?'Heeft een thuis gevonden':'Even on hold';var h3=$('h3',sl);h3.parentNode.insertBefore(lb,h3.nextSibling);var kb=$('[data-kies]',sl);if(kb)kb.hidden=true}});
      var hh=$('#honden .kopblok h2');if(hh&&tot&&n!==5){var W=['Geen','Eén','Twee','Drie','Vier','Vijf','Zes','Zeven','Acht','Negen','Tien'];hh.innerHTML=(W[n]||n)+(n===1?' hond zoekt':' honden zoeken')+' nog een <em>thuis</em>'}}
  }}catch(e){}
  // sliders: één dier of één boodschap per keer, schuift vanzelf door
  var rustig=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.dia').forEach(function(dia){
    var spoor=$('.dia-spoor',dia),slides=$$('.dia-slide',dia),punten=$('.dia-punten',dia),nu=0,timer=null,duur=+dia.dataset.auto||7000,zicht=false,gestopt=false;
    dia.style.setProperty('--duur',duur/1000+'s');
    slides.forEach(function(s,i){var b=d.createElement('button');b.type='button';b.setAttribute('aria-label','Ga naar '+(i+1)+' van '+slides.length);b.addEventListener('click',function(){ga(i,true)});punten.appendChild(b)});
    var teller=null;if(dia.id==='dia-dieren'){teller=d.createElement('div');teller.className='dia-teller';dia.appendChild(teller)}
    function toon(i){nu=i;if(teller)teller.innerHTML='<b>'+(i<9?'0':'')+(i+1)+'</b> / '+(slides.length<10?'0':'')+slides.length;slides.forEach(function(s,x){s.classList.toggle('actief',x===i)});$$('button',punten).forEach(function(b,x){b.removeAttribute('aria-current');if(x===i){void b.offsetWidth;b.setAttribute('aria-current','true')}});$$('.dia-duimen button',dia).forEach(function(b,x){b.setAttribute('aria-current',x===i);if(x===i&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})})}
    function ga(i,metHand){i=(i+slides.length)%slides.length;spoor.scrollTo({left:slides[i].offsetLeft-spoor.offsetLeft,behavior:rustig?'auto':'smooth'});toon(i);if(metHand){gestopt=true;clearInterval(timer);dia.classList.add('gestopt')}}
    function herstart(){clearInterval(timer);if(gestopt||rustig||!zicht||dia.classList.contains('pauze'))return;timer=setInterval(function(){ga(nu+1)},duur)}
    var tx=null,ty=0;spoor.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
    spoor.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)ga(nu+(dx<0?1:-1),true)},{passive:true});
    window.addEventListener('resize',function(){spoor.scrollTo({left:slides[nu].offsetLeft-spoor.offsetLeft})});
    $$('.dia-duimen button',dia).forEach(function(b,x){b.addEventListener('click',function(){ga(x,true)})});
    $('.dia-vorige',dia).addEventListener('click',function(){ga(nu-1,true)});
    $('.dia-volgende',dia).addEventListener('click',function(){ga(nu+1,true)});
    spoor.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();ga(nu+1,true)}if(e.key==='ArrowLeft'){e.preventDefault();ga(nu-1,true)}});
    var st;spoor.addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(function(){var i=Math.round(spoor.scrollLeft/(slides[0].offsetWidth+24));if(i!==nu&&slides[i]){toon(i);herstart()}},120)},{passive:true});
    ['mouseenter','focusin','touchstart'].forEach(function(ev){dia.addEventListener(ev,function(){dia.classList.add('pauze');clearInterval(timer)},{passive:true})});
    ['mouseleave','focusout','touchend'].forEach(function(ev){dia.addEventListener(ev,function(){dia.classList.remove('pauze');herstart()},{passive:true})});
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){zicht=es[0].isIntersecting;if(zicht){toon(nu);herstart()}else clearInterval(timer)},{threshold:.35}).observe(dia)}else{zicht=true;herstart()}
    toon(0);
    var laad=function(){$$('img[loading=lazy]',dia).forEach(function(i){i.loading='eager'})};
    if('IntersectionObserver' in window){var lo=new IntersectionObserver(function(es){if(es[0].isIntersecting){laad();lo.disconnect()}},{rootMargin:'900px 0px'});lo.observe(dia)}else laad();
  });
  // foto's in de panelen wisselen vanzelf
  $$('.fotowissel').forEach(function(w,k){
    var im=$$('img',w);if(im.length<2)return;var n=0,p=d.createElement('div');p.className='fotowissel-punten';
    im.forEach(function(_,i){var s=d.createElement('i');if(i===0)s.className='aan';p.appendChild(s)});w.appendChild(p);
    if(rustig)return;
    setInterval(function(){var r=w.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;im[n].classList.remove('aan');p.children[n].classList.remove('aan');n=(n+1)%im.length;im[n].classList.add('aan');p.children[n].classList.add('aan')},4200+k*350);
  });
  // toneel: één boodschap per keer, met wissel in plaats van schuiven
  $$('.toneel').forEach(function(t){
    var sc=$$('.scene',t),n=sc.length,nu=-1,timer=null,gestopt=false,duur=+t.dataset.auto||6000,zicht=false,knoppen=$$('[data-ga]',t),tel=$('.tel b',t);
    if(!n)return;t.style.setProperty('--duur',duur+'ms');
    function toon(i){i=(i+n)%n;if(i===nu)return;var oud=nu;nu=i;
      sc.forEach(function(s,x){s.classList.toggle('actief',x===nu);s.classList.toggle('weg',x===oud);s.dataset.pos=(x-nu+n)%n;if(x===nu)s.removeAttribute('inert');else s.setAttribute('inert','')});
      if(oud>-1)setTimeout(function(){sc[oud].classList.remove('weg')},1100);
      knoppen.forEach(function(b){b.setAttribute('aria-current',+b.dataset.ga===nu)});
      if(tel)tel.textContent=(nu<9?'0':'')+(nu+1);
      t.classList.remove('loopt');void t.offsetWidth;t.classList.add('loopt')}
    function herstart(){clearInterval(timer);if(gestopt||rustig||!zicht||t.classList.contains('pauze'))return;timer=setInterval(function(){toon(nu+1)},duur)}
    function ga(i){gestopt=true;t.classList.add('gestopt');clearInterval(timer);toon(i)}
    knoppen.forEach(function(b){b.addEventListener('click',function(){ga(+b.dataset.ga)})});
    $$('.vorige',t).forEach(function(b){b.addEventListener('click',function(){ga(nu-1)})});
    $$('.volgende',t).forEach(function(b){b.addEventListener('click',function(){ga(nu+1)})});
    t.addEventListener('keydown',function(e){if(e.key==='ArrowRight')ga(nu+1);if(e.key==='ArrowLeft')ga(nu-1)});
    var x0=null,y0=0;t.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    t.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)ga(nu+(dx<0?1:-1))},{passive:true});
    ['mouseenter','focusin'].forEach(function(ev){t.addEventListener(ev,function(){t.classList.add('pauze');clearInterval(timer)})});
    ['mouseleave','focusout'].forEach(function(ev){t.addEventListener(ev,function(){t.classList.remove('pauze');herstart()})});
    toon(0);
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){zicht=es[0].isIntersecting;if(zicht){t.classList.remove('loopt');void t.offsetWidth;t.classList.add('loopt');herstart()}else clearInterval(timer)},{threshold:.3}).observe(t)}else{zicht=true;herstart()}
  });
  // zachte parallax op de fotoband
  var band=$('.band>img');
  if(band&&!rustig){var bw=function(){var r=band.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var p=(r.top+r.height/2-innerHeight/2)/innerHeight;band.style.transform='scale(1.12) translateY('+(p*-36).toFixed(1)+'px)'};window.addEventListener('scroll',bw,{passive:true});bw()}

  // balk onderaan op gsm
  var kop=$('.kop'),ly=0,tik=false;
  if(kop){var kf=function(){tik=false;var y=window.scrollY;kop.classList.toggle('vast',y>40);if(!d.body.classList.contains('menu-open'))kop.classList.toggle('weg',y>ly+4&&y>320?true:(y<ly-4||y<=320?false:kop.classList.contains('weg')));ly=y};window.addEventListener('scroll',function(){if(!tik){tik=true;requestAnimationFrame(kf)}},{passive:true});kf()}
  var balk=$('.belbalk');
  if(balk){var f=function(){balk.classList.toggle('toon-balk',window.scrollY>500)};window.addEventListener('scroll',f,{passive:true});f()}

  // geven
  $$('.geefkaart').forEach(function(k){
    var links=JSON.parse(k.dataset.links), eenmalig=k.dataset.eenmalig, mode='maand', bedrag=10;
    var knop=$('.geefknop',k), bed=$('.bedragen',k), uit=$('.geefuitleg',k);
    function teken(){
      $$('.wissel button',k).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===mode)});
      $$('.bedragen button',k).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.b===bedrag)});
      bed.hidden=mode!=='maand';
      if(mode==='maand'){knop.href=links[bedrag];knop.firstChild.textContent='Steun met € '+bedrag+' per maand';uit.textContent='Je kan je maandelijkse steun op elk moment stopzetten.'}
      else{knop.href=eenmalig;knop.firstChild.textContent='Doe een eenmalige gift';uit.textContent='Je kiest zelf het bedrag op de beveiligde betaalpagina.'}
    }
    $$('.wissel button',k).forEach(function(b){b.addEventListener('click',function(){mode=b.dataset.mode;teken()})});
    $$('.bedragen button',k).forEach(function(b){b.addEventListener('click',function(){bedrag=+b.dataset.b;teken()})});
    teken();
  });
  $$('[data-kopieer]').forEach(function(b){b.addEventListener('click',function(){
    var t=b.dataset.kopieer,o=b.textContent;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Gekopieerd'},function(){b.textContent=t});
    setTimeout(function(){b.textContent=o},2200)})});

  // dialogen
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(){var g=d.getElementById(b.dataset.open);if(g&&g.showModal){g.showModal();g.scrollTop=0}})});
  $$('dialog').forEach(function(g){
    g.addEventListener('click',function(e){if(e.target===g)g.close()});
    $$('.sluit,[data-sluit]',g).forEach(function(s){s.addEventListener('click',function(){g.close()})});
    var groot=$('.groot',g);
    $$('.duimen button',g).forEach(function(t){t.addEventListener('click',function(){groot.src=t.dataset.src;$$('.duimen button',g).forEach(function(x){x.setAttribute('aria-pressed',x===t)})})});
  });
  $$('[data-kies]').forEach(function(b){b.addEventListener('click',function(){
    var s=$(b.dataset.doel);if(s){s.value=b.dataset.kies;var g=b.closest('dialog');if(g)g.close();var f=s.closest('form');f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){var i=$('input',f);if(i)i.focus({preventScroll:true})},600)}
  })});

  // formulieren: bevestiging in de site
  $$('form[data-klaar]').forEach(function(f){f.addEventListener('submit',function(e){
    e.preventDefault();if(!f.reportValidity())return;
    var k=d.getElementById(f.dataset.klaar),dl=$('dl',k),h='';
    $$('[data-toon]',f).forEach(function(i){
      var v=i.type==='radio'||i.type==='checkbox'?(i.checked?i.value:''):i.value;
      if(v)h+='<dt>'+i.dataset.toon+'</dt><dd>'+v.replace(/</g,'&lt;')+'</dd>';
    });
    if(dl)dl.innerHTML=h;f.hidden=true;k.classList.add('zichtbaar');k.scrollIntoView({behavior:'smooth',block:'center'});
    var op=$('[data-opnieuw]',k);if(op)op.onclick=function(){f.reset();f.hidden=false;k.classList.remove('zichtbaar')};
  })});
  // reden vooraf invullen via ?reden=
  var m=location.search.match(/reden=([^&]+)/);if(m){var s=$('#reden');if(s)s.value=decodeURIComponent(m[1])}
  var gm=location.search.match(/geit=([^&]+)/);if(gm){var r=$('input[name=geit][value="'+decodeURIComponent(gm[1])+'"]');if(r)r.checked=true}

  // winkel
  var P=window.PRODUCTEN;
  var mand=[];try{mand=JSON.parse(sessionStorage.getItem('ta-mand')||'[]')}catch(e){}
  function bewaar(){try{sessionStorage.setItem('ta-mand',JSON.stringify(mand))}catch(e){}}
  var teller=$('.mandknop b'),la=$('.mand'),sl=$('.sluier');
  function tel(){var n=mand.reduce(function(a,i){return a+i.n},0);if(teller)teller.textContent=n||'';return n}
  function tekenMand(){
    if(!la)return;var l=$('.mand-lijst',la),tot=0;
    if(!mand.length){l.innerHTML='<p class="mand-leeg">Je mandje is nog leeg.</p>'}
    else l.innerHTML=mand.map(function(i,x){tot+=i.p*i.n;return '<div class="mand-item"><img src="'+i.img+'" alt=""><div><b>'+i.naam+'</b><small>'+[i.maat,i.kleur].filter(Boolean).join(' · ')+'</small><span class="aantal"><button data-min="'+x+'" aria-label="Eentje minder">−</button>'+i.n+'<button data-plus="'+x+'" aria-label="Eentje meer">+</button></span></div><b>'+euro(i.p*i.n)+'</b></div>'}).join('');
    $('.totaal b',la).textContent=euro(tot);$('.afreken',la).disabled=!mand.length;tel();bewaar();
  }
  function openMand(o){if(!la)return;la.classList.toggle('open',o);sl.classList.toggle('open',o);if(o)tekenMand()}
  if(la){
    $$('.mandknop').forEach(function(b){b.addEventListener('click',function(){openMand(true)})});
    sl.addEventListener('click',function(){openMand(false)});$('.mand header button').addEventListener('click',function(){openMand(false)});
    la.addEventListener('click',function(e){var t=e.target;if(t.dataset.min){mand[t.dataset.min].n--;if(mand[t.dataset.min].n<1)mand.splice(t.dataset.min,1);tekenMand()}if(t.dataset.plus){mand[t.dataset.plus].n++;tekenMand()}});
    $('.afreken',la).addEventListener('click',function(){
      var g=d.getElementById('afrekenen'),tot=0;
      $('.bestel-lijst',g).innerHTML=mand.map(function(i){tot+=i.p*i.n;return '<dt>'+i.n+' × '+i.naam+(i.maat&&i.maat!=='One Size'?' ('+i.maat+')':'')+'</dt><dd>'+euro(i.p*i.n)+'</dd>'}).join('')+'<dt><b>Totaal</b></dt><dd><b>'+euro(tot)+'</b></dd>';
      openMand(false);var f=$('form',g),k=$('.klaar',g);f.hidden=false;k.classList.remove('zichtbaar');g.showModal();
    });
    var af=d.getElementById('afrekenen');
    if(af)$('form',af).addEventListener('submit',function(){$('.bestelnr',af).textContent='TA-'+String(Date.now()).slice(-6);mand=[];tekenMand()});
    tel();
  } else tel();
  if(P){
    var pd=d.getElementById('product'),huidig;
    $$('.product[data-id]').forEach(function(b){b.addEventListener('click',function(){
      huidig=P.filter(function(p){return p.id==b.dataset.id})[0];
      $('.p-img',pd).src=huidig.img;$('.p-naam',pd).textContent=huidig.naam;$('.p-prijs',pd).innerHTML=(huidig.oud?'<s>'+euro(huidig.oud)+'</s> ':'')+euro(huidig.p);
      $('.p-tekst',pd).textContent=huidig.tekst;
      var ms=$('.p-maat',pd),ks=$('.p-kleur',pd);
      ms.closest('.veld').hidden=huidig.maten.length<2;ms.innerHTML=huidig.maten.map(function(m){return '<option>'+m+'</option>'}).join('');
      if(huidig.maten.indexOf('M')>-1)ms.value='M';
      ks.closest('.veld').hidden=huidig.kleuren.length<2;ks.innerHTML=huidig.kleuren.map(function(m){return '<option>'+m+'</option>'}).join('');
      if(huidig.kleur)ks.value=huidig.kleur;
      pd.showModal();
    })});
    if(pd)$('.p-voegtoe',pd).addEventListener('click',function(){
      var maat=huidig.maten.length>1?$('.p-maat',pd).value:'',kleur=huidig.kleuren.length>1?$('.p-kleur',pd).value:'';
      var b=mand.filter(function(i){return i.id==huidig.id&&i.maat==maat&&i.kleur==kleur})[0];
      if(b)b.n++;else mand.push({id:huidig.id,naam:huidig.naam,p:huidig.p,img:huidig.img,maat:maat,kleur:kleur,n:1});
      bewaar();pd.close();openMand(true);
    });
    $$('.filters button').forEach(function(b){b.addEventListener('click',function(){
      $$('.filters button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
      $$('.product[data-id]').forEach(function(p){p.hidden=b.dataset.f!=='alles'&&p.dataset.cat!==b.dataset.f});$$('.groep').forEach(function(g){g.hidden=b.dataset.f!=='alles'&&g.dataset.groep!==b.dataset.f});
    })});
  }
})();
