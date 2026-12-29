'use strict';
const root=document.documentElement,$=s=>document.querySelector(s);
let D,lang=root.lang,filter='',query='';
const store=(k,v)=>{try{localStorage[k]=v}catch(e){}};
const t=v=>Array.isArray(v)?v[lang=='ar'?1:0]||'':v||'';
const el=(tag,text,attr={})=>{const n=document.createElement(tag);if(text)n.textContent=text;for(const k in attr)n.setAttribute(k,attr[k]);return n};
const safe=u=>/^(https?:\/\/|mailto:|tel:)/i.test(u||'')||/^assets\//.test(u||'');
const link=(u,label,cls)=>{const a=el('a',label,{href:u});if(cls)a.className=cls;if(/^http/.test(u)){a.target='_blank';a.rel='noopener noreferrer'}return a};
const add=(p,...c)=>(p.append(...c.filter(Boolean)),p);
const line=(cls,text)=>text?el('p',text,{class:cls}):null;
const ui=k=>t(D.ui[k]);

function item(x){
  const li=el('li','',{class:'item'});
  add(li,line('title',''),t(x.title)&&el('h3',t(x.title)),
    line('meta',[...(x.meta||[]),x.issuer,x.date].map(t).filter(Boolean).join(lang=='ar'?'، ':', ')),
    line('status',t(x.status)),line('',t(x.text)));
  const list=(x.list||[]).map(t).filter(Boolean);
  if(list.length)add(li,add(el('ul'),...list.map(v=>el('li',v))));
  if(x.showId&&x.credentialId)li.append(el('p','ID: '+x.credentialId));
  (x.screenshots||[]).filter(safe).forEach(src=>li.append(el('img','',{src,alt:t(x.title),loading:'lazy'})));
  for(const k of ['url','credentialUrl','verificationUrl','repo','demo','doi']){
    let u=x[k];if(k=='doi'&&u&&!/^http/.test(u))u='https://doi.org/'+u;
    if(safe(u))li.append(link(u,ui(k)));
  }
  if(x.authors&&x.year&&t(x.title)&&t(x.journal)){
    const b=el('button',ui('cite'));
    b.onclick=()=>navigator.clipboard.writeText(`${x.authors} (${x.year}). ${t(x.title)}. ${t(x.journal)}.`).then(()=>b.textContent=ui('copied'));
    li.append(b);
  }
  return li;
}
function certs(box){
  const list=el('ul'),none=el('p',ui('none')),bar=el('div','',{class:'filters'});
  const search=el('input','',{type:'search',placeholder:ui('search'),'aria-label':ui('search')});
  search.value=query;
  const rows=D.certifications.map(c=>{const li=item({...c,meta:[...(c.meta||[]),D.categories[c.cat]]});list.append(li);return[c,li]});
  const apply=()=>{let n=0;rows.forEach(([c,li])=>{li.hidden=!((!filter||c.cat==filter)&&li.textContent.toLowerCase().includes(query.toLowerCase()));if(!li.hidden)n++});none.hidden=n>0;
    [...bar.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==filter))};
  for(const [key,name] of [['',D.ui.all],...Object.entries(D.categories)]){
    if(key&&!D.certifications.some(c=>c.cat==key))continue;
    const b=el('button',t(name),{'data-c':key});b.onclick=()=>{filter=key;apply()};bar.append(b);
  }
  search.oninput=()=>{query=search.value;apply()};
  add(box,bar,search,list,none);apply();
}
function render(){
  root.lang=lang;root.dir=lang=='ar'?'rtl':'ltr';
  const p=D.identity,name=t(p.name),main=$('#main');main.replaceChildren();
  document.title=name+' | '+ui('portfolio');
  for(const s of ['meta[name=description]','meta[property="og:description"]'])$(s).content=t(p.headline);
  $('meta[property="og:title"]').content=document.title;
  const contacts=Object.entries(p.contact).map(([k,v])=>{const u=k=='email'&&v?'mailto:'+v:k=='phone'&&v?'tel:'+v:v;return k=='location'?v&&{title:D.ui.location,text:v}:safe(u)&&{title:D.ui[k]||k,url:u}}).filter(Boolean);
  const actions=el('div','',{class:'actions'});
  const print=el('button',ui('print'));print.onclick=()=>window.print();
  add(actions,link('#research',ui('research'),'btn'),link('#projects',ui('projects'),'btn'),print,
    safe(p.cv)&&link(p.cv,ui('cv'),'btn'),contacts.length&&link('#contact',ui('contact'),'btn'));
  const hero=add(el('div','',{class:'hero',id:'home'}),el('h1',name),el('p',t(p.headline)),el('p',t(p.intro)),actions);
  main.append(hero);
  const sections=[...D.sections];
  if(contacts.length)sections.push({id:'contact',title:D.ui.contact,items:contacts});
  for(const s of sections){
    const items=(s.items||[]).filter(x=>Object.values(x).some(v=>Array.isArray(v)?v.length:v));
    if(!s.certs&&!items.length)continue;
    const box=el('div');
    if(s.certs)certs(box);else add(box,add(el('ul'),...items.map(item)));
    main.append(add(el('section','',{id:s.id}),el('h2',t(s.title)),box));
  }
  $('#links').replaceChildren(...D.nav.filter(([id])=>document.getElementById(id)).map(([id,...n])=>add(el('li'),link('#'+id,t(n)))));
  $('#lang').textContent=lang=='ar'?'English':'العربية';
  $('#menu').textContent=ui('menu');$('.skip').textContent=ui('skip');
  $('#theme').textContent=ui(root.dataset.theme=='dark'?'light':'dark');
  $('#top').setAttribute('aria-label',ui('top'));
  spy();
}
function spy(){
  let cur='home';
  for(const [id] of D.nav){const n=document.getElementById(id);if(n&&n.getBoundingClientRect().top<150)cur=id}
  document.querySelectorAll('#links a').forEach(a=>a.getAttribute('href')=='#'+cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
}
const closeMenu=()=>{$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'));
$('#links').onclick=e=>{if(e.target.closest('a'))closeMenu()};
addEventListener('keydown',e=>{if(e.key=='Escape')closeMenu()});
$('#lang').onclick=()=>{lang=lang=='ar'?'en':'ar';store('lang',lang);if(D)render()};
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme=='dark'?'light':'dark';store('theme',root.dataset.theme);if(D)render()};
fetch('data/content.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
  D=d;render();addEventListener('scroll',spy,{passive:true});
  const p=D.identity;
  if(!p.name[0].startsWith('[')){const j=el('script','',{type:'application/ld+json'});j.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Person',name:p.name[0],alternateName:p.name[1],jobTitle:p.headline[0],nationality:'Algerian',sameAs:Object.values(p.contact).filter(u=>/^https/.test(u))});document.head.append(j)}
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}).catch(()=>{$('#main').textContent='Content could not load. Run the site through a web server (see README). تعذّر تحميل المحتوى.'});
