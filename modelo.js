'use strict';
const product=document.querySelector('#product'),specs=document.querySelector('#specs'),dialog=document.querySelector('#lightbox');
const params=new URLSearchParams(location.search);
const entry=catalogo.find(([brand,name])=>modelKey(brand,name)===params.get('modelo'));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function appendAll(el,items){el.append(...items);return el;}
const A=(text,cls,href)=>{const a=E('a',cls,text);a.href=href;return a;};
const B=(text,id,label)=>{const b=E('button','',text);b.type='button';b.id=id;b.setAttribute('aria-label',label||text);return b;};
if(!entry){product.append(E('h1','','Modelo no encontrado'),E('p','','Volvé al catálogo para descubrir nuestras motos.'));specs.hidden=true;}
else{
 const [brand,fullName,asset,available]=entry;const yearMatch=fullName.match(/ (20\d{2})$/);const year=yearMatch?yearMatch[1]:'';const name=yearMatch?fullName.slice(0,-5):fullName;
 const d=detalles[modelKey(brand,fullName)]||{groups:{},photos:[],key:[],summary:'Consultanos por las características de esta unidad.'};
 document.documentElement.dataset.brand=brand;document.title=brand+' '+fullName+' | Área Motos';
 const m={brand,name,fullName,year,available,...d};const cover={src:'./assets/'+asset,label:'Vista del modelo',cover:true};
 const images=[cover,...(d.photos||[]).map(x=>({src:x.url,label:x.label||'Detalle del modelo'})).filter(x=>x.src)];
 let slide=0;const failed=new Set();
 const gallery=E('div','gallery'),stage=E('div','stage');stage.id='stage';
 const featured=E('img');featured.id='featured';featured.alt=brand+' '+fullName;
 const fallback=E('div','empty-photo','Imagen no disponible. Consultanos por fotos.');fallback.hidden=true;
 const prev=B('‹','prev','Foto anterior'),next=B('›','next','Foto siguiente'),zoom=B('Ampliar ↗','zoom','Ampliar foto');
 stage.append(featured,fallback,prev,next,zoom);
 const caption=E('div','caption'),captionLabel=E('span'),counter=E('span');captionLabel.id='photo-caption';counter.id='photo-index';caption.append(captionLabel,counter);
 const thumbs=E('div','thumbs');
 images.forEach((p,i)=>{const btn=E('button','thumb');btn.type='button';btn.dataset.slide=i;btn.setAttribute('aria-label','Ver '+p.label);const img=E('img');img.alt=p.label;img.src=p.src;img.loading='eager';img.decoding='async';btn.append(img,E('span','',p.label));img.addEventListener('error',()=>{failed.add(i);btn.classList.add('failed');if(i===slide)selectSlide(i+1);syncControls();},{once:true});btn.onclick=()=>selectSlide(i);thumbs.append(btn);});
 gallery.append(stage,caption,thumbs);
 const overview=E('div','overview');const label=E('p','brand-label',brand.toUpperCase()+(d.category?' · '+d.category:''));const status=E('div','status '+(available?'available':''));status.append(E('span','dot'),document.createTextNode(available?'En stock':'Sin stock'));
 overview.append(label,E('h1','',name),E('p','year','Año modelo '+year),status);
 if(d.summary)overview.append(E('p','description',d.summary));
 function metrics(){const box=E('div','metrics');for(const [label,value] of d.key||[]){if(!value)continue;box.append(appendAll(E('div','metric'),[E('small','',label),E('strong','',value)]));}return box;}
 function contact(){const a=A('Consultar por WhatsApp','cta','https://wa.me/5492617234467?text='+encodeURIComponent('Hola, les escribo desde la web de Área Motos. Quería consultar por la '+brand+' '+fullName+'.'));a.target='_blank';a.rel='noopener';return [a,E('p','subnote','Consultá por disponibilidad y colores.')];}
 overview.append(metrics(),...contact());const mobile=E('div','mobile-info');mobile.append(metrics(),...contact());product.append(gallery,overview,mobile);
 const groups=E('div','groups');for(const [title,rows] of Object.entries(d.groups||{})){const valid=(rows||[]).filter(x=>x[1]);if(!valid.length)continue;const block=E('section','spec-card'),h=E('h3','spec-title');h.style.margin='0';h.append(E('span'),document.createTextNode(title));const dl=E('dl');valid.forEach(([k,v])=>dl.append(appendAll(E('div'),[E('dt','',k),E('dd','',v)])));block.append(h,dl);groups.append(block);}
 specs.append(E('h2','','Ficha técnica'),E('p','intro',groups.childElementCount?'Conocé las características y el equipamiento de este modelo.':'Las especificaciones exactas de esta versión están pendientes de confirmación. Consultanos por esta unidad.'),groups);
 if(d.sourceNote)specs.append(E('p','note-box',d.sourceNote));
 if(d.source){const source=E('p','source');source.append(document.createTextNode('Fuente: '));const sourceLink=A(d.sourceLabel||'Ficha oficial de '+brand,'',d.source);sourceLink.target='_blank';sourceLink.rel='noopener';source.append(sourceLink);if(d.pdfSource){const pdf=A(' · Descargar ficha técnica','',d.pdfSource);pdf.target='_blank';pdf.rel='noopener';source.append(pdf);}source.append(document.createTextNode('. Fotos y especificaciones de referencia. Consultá por la versión y colores de la unidad en el local.'));specs.append(source);}
 function active(){return images.map((p,i)=>i).filter(i=>!failed.has(i));}
 function syncControls(){const count=active().length;gallery.classList.toggle('single',count<2);prev.hidden=next.hidden=count<2;zoom.hidden=count===0;document.querySelector('#light-prev').hidden=document.querySelector('#light-next').hidden=count<2;counter.textContent=count?(active().indexOf(slide)+1)+' / '+count:'';}
 function selectSlide(i,direction=1){const indexes=active();if(!indexes.length){featured.hidden=true;fallback.hidden=false;captionLabel.textContent='Imagen no disponible';syncControls();return;}let index=((i%images.length)+images.length)%images.length;for(let k=0;k<images.length&&failed.has(index);k++)index=(index+direction+images.length)%images.length;slide=index;const p=images[slide];featured.hidden=false;fallback.hidden=true;featured.src=p.src;featured.alt=brand+' '+fullName+' — '+p.label;featured.classList.toggle('detail',!p.cover);captionLabel.textContent=p.label;thumbs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===slide)));syncControls();const activeThumb=thumbs.children[slide];if(activeThumb&&thumbs.scrollWidth>thumbs.clientWidth){const off=activeThumb.offsetLeft-thumbs.offsetLeft;thumbs.scrollLeft=Math.max(0,off-(thumbs.clientWidth-activeThumb.offsetWidth)/2);}if(dialog.open)updateZoom();}
 featured.addEventListener('error',()=>{if(failed.has(slide))return;failed.add(slide);thumbs.children[slide]?.classList.add('failed');selectSlide(slide+1);});
 function move(n){selectSlide(slide+n,n);}
 function updateZoom(){const p=images[slide];dialog.querySelector('#lightbox-title').textContent=p.label;const img=dialog.querySelector('#lightbox-image');img.src=p.src;img.alt=featured.alt;dialog.querySelector('#light-index').textContent=counter.textContent;}
 function openZoom(){if(!active().length)return;dialog.showModal();updateZoom();}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);zoom.onclick=openZoom;featured.onclick=openZoom;
 dialog.querySelector('#close-lightbox').onclick=()=>dialog.close();dialog.querySelector('#light-prev').onclick=()=>move(-1);dialog.querySelector('#light-next').onclick=()=>move(1);
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);});
 let start=null;stage.addEventListener('touchstart',e=>{start=e.touches[0].clientX;},{passive:true});stage.addEventListener('touchend',e=>{if(start!==null&&Math.abs(e.changedTouches[0].clientX-start)>40)move(e.changedTouches[0].clientX<start?1:-1);start=null;},{passive:true});
 selectSlide(0);
 // Back to the original catalogue state when opened from it.
 document.querySelector('#back-catalog').addEventListener('click',e=>{if(document.referrer.startsWith(location.origin+'/')&&(new URL(document.referrer).pathname==='/'||new URL(document.referrer).pathname.endsWith('/index.html'))){e.preventDefault();history.back();}});
}
