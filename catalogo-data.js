'use strict';
// Cuarta columna: disponibilidad en la lista de precios (true = SI, false = NO).
const catalogo = [
 ["Gilera","Naviglio 300 2027","hero.webp",true],
 ["Kymco","MiCare 125 2026","micare.webp",true],
 ["Mondial","Dax 70 2026","dax.webp",true],
 ["Gilera","Smash VS 2026","vs.webp",true],
 ["Gilera","Smash VS 2027","smash-vs-2027.webp",true],
 ["Gilera","Smash Full 2024","smash-2024.webp",true],
 ["Gilera","Smash Full 2026","smash-2026.webp",true],
 ["Gilera","Smash R Full 2027","smash-r-full.webp",true],
 ["Gilera","Smash R Tuning 2026","tuning.webp",true],
 ["Gilera","Smash X 125 2027","smash-x125-original.webp",false],
 ["Gilera","Sahel 150 2027","sahel-150.webp",true],
 ["Gilera","SMX 200 Adventure 2027","smx-200-adventure.webp",false],
 ["Gilera","SMX 250 Adventure 2026","smx-250-adventure.webp",true],
 ["Gilera","VC 150 2027","vc-150.webp",true],
 ["Gilera","VC 200 New 2027","vc-200-new.webp",false],
 ["Gilera","AC4 250 FI 2027","ac4-250-fi.webp",false],
 ["Kymco","Agility 125 2026","agility-125-sin-fondo.webp",true],
 ["Mondial","LD 110 Max AD 2026","ld-110-max-ad.webp",true],
 ["Mondial","New RD 150 RT 2026","rd.webp",true],
 ["Mondial","TD 150 2026","td-150.webp",true],
 ["Mondial","TD 250 2026","td-250.webp",true]
];

// Clave estable por marca, modelo y año. La ficha comparte el catálogo y su disponibilidad.
const modelKey=(brand,name)=>(brand+' '+name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const modelUrl=(brand,name)=>'./modelo.html?modelo='+encodeURIComponent(modelKey(brand,name));
