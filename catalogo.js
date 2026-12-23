'use strict';
const list=document.querySelector('#motos');
const q=document.querySelector('#buscar');
const counter=document.querySelector('#conteo');
const chips=[...document.querySelectorAll('[data-brand]')];
const make=(tag,cls,text)=>{const el=document.createElement(tag); if(cls) el.className=cls; if(text) el.textContent=text; return el;};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
let marca='Todas';
function render(){
  const rows=catalogo.filter(([b,n])=>(marca==='Todas'||marca===b)&&norm(b+' '+n).includes(norm(q.value.trim())));
  counter.textContent=rows.length===1?'1 modelo':rows.length+' modelos';
  list.replaceChildren();
  if(!rows.length){list.append(make('p','empty','No encontramos ese modelo. Probá otra búsqueda o elegí Todas.'));return;}
  for(const [b,n,f,available] of rows){
    const card=make('article','moto');
    card.dataset.brand=b;
    if(available===false)card.dataset.stock='unavailable';
    const photoLink=make('a','moto-photo-link');
    photoLink.href=modelUrl(b,n);photoLink.setAttribute('aria-label','Ver ficha y fotos de '+b+' '+n);
    if(f){
      const img=make('img','moto-img');
      img.src='./assets/'+f; img.alt=b+' '+n; img.loading='lazy'; img.decoding='async'; img.width=640;img.height=400;
      img.addEventListener('error',()=>img.replaceWith(make('div','moto-noimg','Consultá por fotos')),{once:true});
      photoLink.append(img);card.append(photoLink);
    }else{
      const space=make('div','moto-noimg','Consultá por fotos');
      photoLink.append(space);card.append(photoLink);
    }
    const body=make('div','moto-data');
    const link=make('a','btn outline','Consultar por WhatsApp');
    link.href='https://wa.me/5492617234467?text='+encodeURIComponent('Hola, les escribo desde la web de Área Motos. Quería consultar por la '+b+' '+n+'.');
    link.target='_blank';link.rel='noopener';
    link.setAttribute('aria-label','Consultar por WhatsApp: '+b+' '+n);
    const year=n.match(/ (20\d{2})$/);
    const heading=make('h3');const titleLink=make('a','moto-title-link',year?n.slice(0,-5):n);titleLink.href=modelUrl(b,n);heading.append(titleLink);
    body.append(make('p','eyebrow',b),heading);
    if(year)body.append(make('p','model-year','Año modelo '+year[1]));
    if(available===false)body.append(make('p','stock-badge','Sin stock'));
    const ficha=make('a','btn moto-details-btn','Ver ficha y fotos');ficha.href=modelUrl(b,n);ficha.setAttribute('aria-label','Ver ficha y fotos de '+b+' '+n);
    const actions=make('div','moto-actions');actions.append(ficha,link);body.append(actions);
    card.append(body);
    list.append(card);
  }
}
for(const chip of chips)chip.addEventListener('click',()=>{marca=chip.dataset.brand;for(const c of chips)c.setAttribute('aria-pressed',String(c===chip));render();});
q.addEventListener('input',render);
render();

// La portada sigue el orden actual del catálogo, independiente del filtro de búsqueda.
(function initHeroCarousel(){
  const hero=document.querySelector('#hero-carousel');
  if(!hero) return;
  const stage=hero.querySelector('.hero-carousel-stage');
  const caption=hero.querySelector('#hero-model');
  const controls=hero.querySelector('.hero-controls');
  const position=hero.querySelector('.hero-position');
  const toggle=hero.querySelector('[data-hero="pause"]');
  const slides=catalogo.filter(([, , photo])=>Boolean(photo));
  if(!slides.length) return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let current=Math.max(0,slides.findIndex(([, , f])=>stage.querySelector('img').getAttribute('src')==='./assets/'+f));
  let paused=reduced.matches, timer=null, busy=false;
  const imageCache=new Map();
  function loadSlide(index){
    const [brand,name,file]=slides[index];
    if(!imageCache.has(index)){
      const photo=new Image();
      photo.alt=brand+' '+name+', vista lateral';
      photo.width=900;photo.height=540;photo.decoding='async';
      const ready=new Promise((resolve,reject)=>{
        let deadline=setTimeout(()=>reject(new Error('Imagen no disponible')),8000);
        photo.onload=()=>{clearTimeout(deadline);resolve(photo);};
        photo.onerror=()=>{clearTimeout(deadline);reject(new Error('Imagen no disponible'));};
        photo.src='./assets/'+file;
      });
      ready.catch(()=>imageCache.delete(index));
      imageCache.set(index,ready);
    }
    return imageCache.get(index);
  }
  function photoLink(brand,name,image){
    const a=make("a","hero-photo-link");
    a.href=modelUrl(brand,name);a.setAttribute("aria-label","Ver ficha y fotos de "+brand+" "+name);
    a.append(image);return a;
  }
  function showLabel(){
    const [brand,name,,available]=slides[current];
    caption.href=modelUrl(brand,name);
    caption.textContent=(brand+' · '+name).toLocaleUpperCase('es-AR');
    if(available===false)caption.append(make('span','stock-badge hero-stock','Sin stock'));
    caption.append(make('span','hero-detail-hint','Ver ficha técnica y fotos →'));
    position.textContent=(current+1)+' / '+slides.length;
  }
  function syncPause(){
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.setAttribute('aria-label',paused?'Reanudar carrusel':'Pausar carrusel');
    toggle.firstElementChild.textContent=paused?'▶':'Ⅱ';
  }
  function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
  function schedule(){stop();if(slides.length>1&&!paused&&!document.hidden&&!hero.querySelector(':focus-visible'))timer=setInterval(()=>navigate(1),5000);}
  function preload(){loadSlide((current+1)%slides.length).catch(()=>{});}
  async function navigate(direction){
    if(busy)return;busy=true;
    try{
      let target=current;
      let loaded=null;
      for(let tries=0;tries<slides.length-1;tries++){
        target=(target+direction+slides.length)%slides.length;
        try{loaded=await loadSlide(target);break;}catch{}
      }
      if(!loaded)return;
      const oldImage=stage.querySelector('.hero-photo-link');
      const [brand,name]=slides[target];
      const incoming=photoLink(brand,name,loaded.cloneNode());
      current=target;showLabel();
      if(reduced.matches){stage.replaceChildren(incoming);}
      else{
        stage.dataset.direction=direction<0?'back':'forward';
        oldImage.setAttribute('aria-hidden','true');oldImage.tabIndex=-1;
        oldImage.classList.add('hero-slide-out');
        incoming.classList.add('hero-slide-in');
        stage.append(incoming);
        await new Promise(resolve=>setTimeout(resolve,500));
        stage.replaceChildren(incoming);
        incoming.classList.remove('hero-slide-in');
      }
      preload();
    }finally{busy=false;}
  }
  hero.querySelector('[data-hero="prev"]').addEventListener('click',()=>{navigate(-1);schedule();});
  hero.querySelector('[data-hero="next"]').addEventListener('click',()=>{navigate(1);schedule();});
  toggle.addEventListener('click',()=>{paused=!paused;syncPause();schedule();});
  document.addEventListener('visibilitychange',schedule);
  hero.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))stop();});
  hero.addEventListener('focusout',()=>setTimeout(schedule,0));
  reduced.addEventListener('change',e=>{if(e.matches){paused=true;syncPause();schedule();}});
  const first=slides[current];const initialImage=stage.querySelector('img');
  if(initialImage.getAttribute('src')!=='./assets/'+first[2]){initialImage.src='./assets/'+first[2];initialImage.alt=first[0]+' '+first[1]+', vista lateral';}
  stage.replaceChildren(photoLink(first[0],first[1],initialImage));
  controls.hidden=slides.length<2;showLabel();syncPause();preload();schedule();
})();
