import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

/* ============================================================
   KONFIGURASI — ganti nomor WA asli client sebelum live
   ============================================================ */
const WA_NUMBER = '6280000000000'; // PLACEHOLDER — bukan nomor asli SUKA Stories

/* ============================================================
   MENU ASLI — dari foto menu resmi sukastories.id (ribu rupiah)
   sizes: [label, hargaK] — hargaK x 1000
   ============================================================ */
const MENU = [
  { cat:'Favourites', items:[
    { id:'aren', name:'Creamy Aren Latte', img:'assets/item-creamy-aren-latte.jpg', sizes:[['Classic',23],['Grande',32],['Super',38]] },
    { id:'darkchoc', name:'Dark Chocolate', img:'assets/item-dark-chocolate.jpg', sizes:[['Classic',26],['Grande',35],['Super',40]] },
    { id:'strawslurp', name:'Strawberry Slurpee', img:'assets/item-strawberry-slurpee.jpg', sizes:[['Classic',20],['Grande',28],['Super',32]] },
  ]},
  { cat:'Coffee', items:[
    { id:'americano', name:'Americano', img:'assets/menu-kopi-panas-cup.jpg', sizes:[['Hot',18],['Classic',18],['Grande',23],['Super',26]] },
    { id:'caffelatte', name:'Caffe Latte', img:'assets/menu-es-kopi-suka.jpg', sizes:[['Hot',22],['Classic',22],['Grande',30],['Super',35]] },
    { id:'caramellatte', name:'Caramel Latte', sizes:[['Classic',25],['Grande',33],['Super',38]] },
    { id:'hazellatte', name:'Hazelnut Latte', sizes:[['Classic',25],['Grande',33],['Super',38]] },
    { id:'vanillalatte', name:'Vanilla Latte', sizes:[['Classic',25],['Grande',33],['Super',38]] },
    { id:'spanishlatte', name:'Spanish Latte', sizes:[['Classic',22],['Grande',30],['Super',35]] },
    { id:'affogato', name:'Affogato', sizes:[['Classic',22]] },
  ]},
  { cat:'Macchiato', items:[
    { id:'pistmac', name:'Pistachio Macchiato', img:'assets/item-macchiato-trio.jpg', sizes:[['Classic',30],['Grande',38],['Super',43]] },
    { id:'saltcaramelmac', name:'Salted Caramel Macchiato', img:'assets/menu-macchiato-whip.jpg', sizes:[['Classic',30],['Grande',38],['Super',43]] },
    { id:'saltbuttermac', name:'Salted Butterscotch Macchiato', img:'assets/item-macchiato-trio.jpg', sizes:[['Classic',30],['Grande',38],['Super',43]] },
  ]},
  { cat:'Non Coffee', items:[
    { id:'chocohazel', name:'Choco Hazelnut', sizes:[['Hot',25],['Classic',25],['Grande',33],['Super',38]] },
    { id:'chocopist', name:'Choco Pistachio', sizes:[['Hot',25],['Classic',25],['Grande',33],['Super',38]] },
    { id:'matcha', name:'Matcha Latte', sizes:[['Classic',26],['Grande',35],['Super',40]] },
    { id:'mulberry', name:'Mulberry Slurpee', sizes:[['Classic',20],['Grande',28],['Super',32]] },
    { id:'matchaube', name:'Matcha Ube', sizes:[['Classic',27]] },
  ]},
  { cat:'Toast', items:[
    { id:'toast-ori', name:'Original Toast — The Original', img:'assets/menu-original-toast.jpg', sizes:[['Reguler',28]] },
    { id:'toast-caramel', name:'Original Toast — Caramel', img:'assets/item-original-toast-menu.jpg', sizes:[['Reguler',30]] },
    { id:'toast-oregal', name:'Original Toast — Oregal', img:'assets/item-original-toast-menu.jpg', sizes:[['Reguler',30]] },
    { id:'icetoast-ori', name:'Ice Cream Toast — The Original', img:'assets/item-ice-cream-toast.jpg', sizes:[['Reguler',32]] },
    { id:'icetoast-butter', name:'Ice Cream Toast — Butter Caramel', img:'assets/item-ice-cream-toast.jpg', sizes:[['Reguler',35]] },
    { id:'icetoast-oregal', name:'Ice Cream Toast — Oregal', img:'assets/item-ice-cream-toast.jpg', sizes:[['Reguler',35]] },
  ]},
  { cat:'Ice Cream', items:[
    { id:'cone-vanilla', name:'Vanilla Cone', img:'assets/menu-sundae.jpg', sizes:[['Reguler',10]] },
    { id:'cone-choco', name:'Chocolate Cone', img:'assets/menu-sundae.jpg', sizes:[['Reguler',10]] },
    { id:'cone-mix', name:'Mix Cone', img:'assets/menu-sundae.jpg', sizes:[['Reguler',10]] },
    { id:'sundae-straw', name:'Strawberry Sundae', img:'assets/menu-sundae.jpg', sizes:[['Reguler',16]] },
    { id:'sundae-berry', name:'Berry Sundae', img:'assets/menu-sundae.jpg', sizes:[['Reguler',16]] },
    { id:'sundae-caramel', name:'Caramel Sundae', img:'assets/menu-sundae.jpg', sizes:[['Reguler',20]] },
    { id:'sundae-pist', name:'Pistachio Sundae', img:'assets/menu-sundae.jpg', sizes:[['Reguler',20]] },
    { id:'sundae-oregal', name:'Oregal Sundae', img:'assets/menu-sundae.jpg', sizes:[['Reguler',20]] },
  ]},
  { cat:'Snack & Main', items:[
    { id:'fries', name:'French Fries', sizes:[['Reguler',27]] },
    { id:'nugget', name:'Nugget', sizes:[['Reguler',25]] },
    { id:'mixplatter', name:'Mix Platter', img:'assets/item-mix-platter.jpg', sizes:[['Reguler',45]] },
    { id:'yakiniku', name:'Beef Yakiniku', img:'assets/item-beef-yakiniku.jpg', sizes:[['Reguler',42]] },
    { id:'teriyaki', name:'Chicken Teriyaki', img:'assets/item-chicken-teriyaki.jpg', sizes:[['Reguler',35]] },
  ]},
];
const ITEM_BY_ID = {};
MENU.forEach(c => c.items.forEach(i => { i.cat = c.cat; ITEM_BY_ID[i.id] = i; }));
const rp = n => 'Rp' + n.toLocaleString('id-ID');

/* ============================================================
   KERANJANG
   ============================================================ */
const cart = new Map(); // key: id|size -> {item,size,price,qty}
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toastEl.classList.remove('show'), 1600);
}
function addToCart(id, sizeIdx = 0){
  const item = ITEM_BY_ID[id];
  const [size, priceK] = item.sizes[sizeIdx];
  const key = id + '|' + size;
  const line = cart.get(key) || { item, size, price: priceK * 1000, qty: 0 };
  line.qty++;
  cart.set(key, line);
  renderCart();
  showToast(`+1 ${item.name} (${size})`);
}
function renderCart(){
  const box = document.getElementById('cartlines');
  const lines = [...cart.entries()];
  const totalQty = lines.reduce((s,[,l])=>s+l.qty,0);
  const total = lines.reduce((s,[,l])=>s+l.qty*l.price,0);
  box.innerHTML = lines.map(([key,l])=>`
    <div class="line">
      <span class="nm">${l.item.name}<small>${l.size} · ${rp(l.price)}</small></span>
      <span class="qty">
        <button data-dec="${key}" aria-label="Kurangi">−</button><b>${l.qty}</b><button data-inc="${key}" aria-label="Tambah">+</button>
      </span>
      <span class="sub">${rp(l.qty*l.price)}</span>
    </div>`).join('');
  box.classList.toggle('open', lines.length > 0);
  document.getElementById('cartlabel').textContent =
    totalQty ? `Keranjang · ${totalQty} item` : 'Keranjang kosong';
  document.getElementById('carttotal').textContent = rp(total);
  const wa = document.getElementById('wa');
  if (totalQty){
    const text = 'Halo SUKA Stories, saya mau order:\n' +
      lines.map(([,l])=>`• ${l.qty}x ${l.item.name} (${l.size}) — ${rp(l.qty*l.price)}`).join('\n') +
      `\nTotal: ${rp(total)}`;
    wa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    wa.classList.remove('disabled');
  } else {
    wa.href = '#';
    wa.classList.add('disabled');
  }
  box.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{
    cart.get(b.dataset.inc).qty++; renderCart();
  });
  box.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{
    const l = cart.get(b.dataset.dec);
    if (--l.qty <= 0) cart.delete(b.dataset.dec);
    renderCart();
  });
}

/* ============================================================
   KARTU HARGA — muncul saat objek menu di meja diklik
   ============================================================ */
const itemCard = document.getElementById('itemcard');
let cardItem = null, cardSizeIdx = 0;
function openItemCard(id){
  cardItem = ITEM_BY_ID[id];
  cardSizeIdx = 0;
  const thumb = document.getElementById('itemthumb');
  thumb.className = 'thumb' + (cardItem.img ? '' : ' noimg');
  thumb.innerHTML = cardItem.img
    ? `<img src="${cardItem.img}" alt="${cardItem.name}">` : 'SUKA';
  document.getElementById('itemcat').textContent = cardItem.cat;
  document.getElementById('itemname').textContent = cardItem.name;
  renderCardSizes();
  itemCard.classList.add('show');
}
function renderCardSizes(){
  const box = document.getElementById('itemsizes');
  box.innerHTML = cardItem.sizes.map(([label],i)=>
    `<button class="size ${i===cardSizeIdx?'active':''}" data-size="${i}">${label}</button>`).join('');
  box.querySelectorAll('.size').forEach(btn=>btn.onclick=()=>{
    cardSizeIdx = +btn.dataset.size;
    renderCardSizes();
  });
  document.getElementById('itemprice').textContent =
    rp(cardItem.sizes[cardSizeIdx][1]*1000);
}
document.getElementById('itemadd').onclick = ()=>{
  if (cardItem) addToCart(cardItem.id, cardSizeIdx);
};
document.getElementById('itemclose').onclick = ()=>itemCard.classList.remove('show');
renderCart();

/* ============================================================
   DIORAMA 3D — prosedural meniru fasad asli SUKA Stories:
   hijau sage, signboard SUKA + cup hati daun, tanaman gantung,
   pergola putih, lampu gantung, kaca kayu muda, meja kursi,
   dinding hijau. Objek hero terpisah & bisa diklik:
   Creamy Aren Latte, Original Toast, Strawberry Slurpee.
   ============================================================ */
const stage = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf2ecd8, 38, 72);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
camera.position.set(6.5, 7.6, 23.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.1, 1.6);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4.2;
controls.zoomToCursor = true;
controls.maxDistance = 46;
controls.enablePan = true;
controls.panSpeed = 0.85;
controls.screenSpacePanning = false;
controls.maxPolarAngle = Math.PI * 0.495;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.35;
let idleTimer;
controls.addEventListener('start', ()=>{
  controls.autoRotate = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(()=>controls.autoRotate = true, 6000);
});

scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8fa876, 0.95));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
sun.position.set(14, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
sun.shadow.bias = -0.0004;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xdfeecf, 0.5);
fill.position.set(-12, 8, -6);
scene.add(fill);

/* ---------- material helpers ---------- */
const M = {
  sage:      new THREE.MeshStandardMaterial({ color:0x93ac7c, roughness:.85 }),
  sageDeep:  new THREE.MeshStandardMaterial({ color:0x74905c, roughness:.85 }),
  sageDark:  new THREE.MeshStandardMaterial({ color:0x4c663c, roughness:.9 }),
  cream:     new THREE.MeshStandardMaterial({ color:0xf6efdc, roughness:.9 }),
  white:     new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.6 }),
  wood:      new THREE.MeshStandardMaterial({ color:0xd9bd93, roughness:.8 }),
  woodDark:  new THREE.MeshStandardMaterial({ color:0xa87f52, roughness:.85 }),
  terra:     new THREE.MeshStandardMaterial({ color:0xb96a44, roughness:.9 }),
  pave:      new THREE.MeshStandardMaterial({ color:0xd8d2c2, roughness:.95 }),
  grass:     new THREE.MeshStandardMaterial({ color:0x7fa05f, roughness:1 }),
  soil:      new THREE.MeshStandardMaterial({ color:0x8a6b4a, roughness:1 }),
  glass:     new THREE.MeshPhysicalMaterial({ color:0xbfe0dd, roughness:.08, metalness:0, transparent:true, opacity:.26 }),
  glowWarm:  new THREE.MeshStandardMaterial({ color:0xffd98a, emissive:0xffb84d, emissiveIntensity:1.6 }),
  interior:  new THREE.MeshStandardMaterial({ color:0xf3dfba, emissive:0xe8b96a, emissiveIntensity:.16, roughness:.9 }),
  black:     new THREE.MeshStandardMaterial({ color:0x22281e, roughness:.7 }),
};
const leafMats = [0x5d8a45,0x6f9c50,0x4c7a3a,0x84b25e,0x3f6b34].map(c =>
  new THREE.MeshStandardMaterial({ color:c, roughness:1, flatShading:true }));

function box(w,h,d,mat,x=0,y=0,z=0,parent=scene){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cyl(rt,rb,h,mat,x=0,y=0,z=0,parent=scene,seg=24){
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg), mat);
  m.position.set(x,y,z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* ---------- kursi cafe kayu (Windsor, seperti foto fasad) ----------
   sandaran lengkung + jeruji vertikal ramping, dudukan persegi,
   kaki ramping melebar + stretcher. Menghadap +z (sandaran di -z),
   kaki menapak y=0. */
function rod(x1,y1,z1, x2,y2,z2, r, mat, parent){
  const a = new THREE.Vector3(x1,y1,z1), b = new THREE.Vector3(x2,y2,z2);
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r*0.82, r, len, 10), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize());
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cafeChair(){
  const g = new THREE.Group();
  /* dudukan persegi kayu muda + lis depan membulat */
  box(0.54, 0.055, 0.5, M.wood, 0, 0.47, 0, g);
  const lip = cyl(0.028, 0.028, 0.54, M.wood, 0, 0.47, 0.25, g, 12);
  lip.rotation.z = Math.PI/2;
  box(0.44, 0.06, 0.4, M.woodDark, 0, 0.42, 0, g);          // rangka bawah dudukan
  /* kaki ramping melebar ke bawah */
  for (const sx of [-1,1]) for (const sz of [-1,1])
    rod(sx*0.21, 0.45, sz*0.18, sx*0.26, 0.015, sz*0.24, 0.027, M.wood, g);
  /* stretcher samping + depan */
  for (const sx of [-1,1])
    rod(sx*0.245, 0.17, -0.225, sx*0.245, 0.17, 0.225, 0.015, M.woodDark, g);
  rod(-0.245, 0.2, 0.232, 0.245, 0.2, 0.232, 0.015, M.woodDark, g);
  /* tiang sandaran belakang, sedikit rebah */
  for (const sx of [-1,1])
    rod(sx*0.23, 0.46, -0.2, sx*0.27, 0.97, -0.3, 0.029, M.wood, g);
  /* jeruji vertikal mengipas ke rel atas lengkung */
  const arcY = t => 1.045 - 0.085*t*t;
  const arcZ = t => -0.335 + 0.035*t*t;
  for (let i=0;i<7;i++){
    const t = -1 + i*(2/6);
    rod(t*0.165, 0.5, -0.215, t*0.235, arcY(t)-0.01, arcZ(t), 0.0145, M.wood, g);
  }
  /* rel atas lengkung (busur) */
  let prev = null;
  for (let i=0;i<=14;i++){
    const t = -1 + i*(2/14);
    const pt = [t*0.27, arcY(t), arcZ(t)];
    if (prev) rod(prev[0],prev[1],prev[2], pt[0],pt[1],pt[2], 0.031, M.wood, g);
    prev = pt;
  }
  return g;
}
/* taruh kursi di (cx,cz) relatif pusat meja, menghadap meja */
function chairFacingTable(parent, cx, cz, cy=0){
  const chair = cafeChair();
  chair.position.set(cx, cy, cz);
  chair.rotation.y = Math.atan2(-cx, -cz);
  parent.add(chair);
  return chair;
}

/* deterministic pseudo-random biar hasil konsisten */
let seed = 42;
const rnd = ()=>{ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; };

const world = new THREE.Group();
scene.add(world);

/* ---------- pulau diorama ---------- */
const island = new THREE.Group(); world.add(island);
const base = cyl(8.8, 8.0, 1.4, M.soil, 0, -0.7, 0, island, 56);
base.receiveShadow = true;
cyl(8.8, 8.8, 0.28, M.grass, 0, 0.14, 0, island, 56);
/* lantai teras */
const pave = cyl(7.7, 7.7, 0.22, M.pave, 0, 0.36, 1.15, island, 56);
pave.scale.z = 0.74;

/* ---------- bangunan ---------- */
const shop = new THREE.Group(); world.add(shop);
const BW = 14, BH = 4.6, BD = 5.4, BZ = -2.4; // lebar, tinggi dinding, dalam, pusat z
/* dinding belakang + samping */
box(BW, BH, 0.35, M.sage, 0, BH/2+0.45, BZ-BD/2, shop);
box(0.35, BH, BD, M.sage, -BW/2, BH/2+0.45, BZ, shop);
box(0.35, BH, BD, M.sageDeep, BW/2, BH/2+0.45, BZ, shop);
/* interior hangat terlihat lewat kaca */
box(BW-0.8, BH-0.5, 0.15, M.interior, 0, BH/2+0.45, BZ-BD/2+0.55, shop).castShadow=false;

/* fasad kaca kayu muda: pintu kiri + jendela kanan, pilar tengah sage */
const FZ = BZ + BD/2;
function glassWall(cx, w){
  const g = new THREE.Group(); g.position.set(cx, 0, FZ); shop.add(g);
  const glass = box(w, 3.5, 0.08, M.glass, 0, 2.2, 0, g);
  glass.castShadow = false;
  const cols = Math.max(2, Math.round(w/1.15));
  for (let i=0;i<=cols;i++) box(0.13, 3.6, 0.16, M.wood, -w/2 + i*(w/cols), 2.2, 0.03, g);
  box(w+0.15, 0.16, 0.18, M.wood, 0, 4.02, 0.03, g);
  box(w+0.15, 0.16, 0.18, M.wood, 0, 0.42, 0.03, g);
  box(w, 0.1, 0.14, M.wood, 0, 3.28, 0.03, g);
  return g;
}
glassWall(-4.35, 4.5);          // pintu masuk kiri
glassWall( 3.35, 6.1);          // jendela besar kanan
box(1.1, BH, 0.4, M.sage, -1.55, BH/2+0.45, FZ, shop);   // pilar tengah
box(0.9, BH, 0.4, M.sage, -6.55, BH/2+0.45, FZ, shop);
box(0.9, BH, 0.4, M.sage,  6.55, BH/2+0.45, FZ, shop);
/* gagang pintu */
cyl(0.035,0.035,0.8, M.black, -4.05, 1.9, FZ+0.16, shop, 10);
cyl(0.035,0.035,0.8, M.black, -4.65, 1.9, FZ+0.16, shop, 10);

/* ---------- signboard SUKA ---------- */
function signTexture(){
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#93ac7c'; x.fillRect(0,0,2048,512);
  x.strokeStyle = 'rgba(62,82,49,.35)'; x.lineWidth = 4;
  for (let y=64; y<512; y+=64){ x.beginPath(); x.moveTo(0,y); x.lineTo(2048,y); x.stroke(); }
  /* cup logo */
  x.save(); x.translate(560,256);
  x.fillStyle = '#ffffff';
  x.strokeStyle = '#26301f'; x.lineWidth = 14; x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(-118,-118); x.lineTo(118,-118); x.lineTo(92,168); x.quadraticCurveTo(90,196,60,196);
  x.lineTo(-60,196); x.quadraticCurveTo(-90,196,-92,168); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#ffffff';
  x.beginPath(); x.roundRect(-138,-168,276,52,16); x.fill(); x.stroke();
  x.beginPath(); x.roundRect(-104,-196,208,34,14); x.fill(); x.stroke();
  /* hati daun */
  x.fillStyle = '#1f7a6d';
  x.beginPath();
  x.moveTo(0,128);
  x.bezierCurveTo(-108,44,-96,-52,-38,-52);
  x.bezierCurveTo(-12,-52,0,-34,0,-20);
  x.bezierCurveTo(0,-34,12,-52,38,-52);
  x.bezierCurveTo(96,-52,108,44,0,128);
  x.fill();
  x.strokeStyle = '#ffffff'; x.lineWidth = 9;
  x.beginPath(); x.moveTo(6,116); x.bezierCurveTo(28,60,30,6,58,-38); x.stroke();
  x.restore();
  /* teks SUKA */
  x.fillStyle = '#1e2618';
  x.font = '900 252px Inter, Arial, sans-serif';
  x.textBaseline = 'middle';
  x.fillText('SUKA', 730, 208);
  x.font = '800 57px Inter, Arial, sans-serif';
  x.letterSpacing = '10px';
  x.fillText('SETIAP SUKA PUNYA CERITA', 738, 392);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const sign = new THREE.Mesh(
  new THREE.BoxGeometry(15.4, 2.5, 0.55),
  [M.sage,M.sage,M.sageDeep,M.sageDeep,
   new THREE.MeshStandardMaterial({ map:signTexture(), roughness:.8 }), M.sage]);
sign.position.set(0, BH+1.75, FZ+0.55);
sign.castShadow = true; sign.receiveShadow = true;
shop.add(sign);
box(15.9, 0.35, 1.1, M.sageDeep, 0, BH+3.15, FZ+0.3, shop);      // lis atap sign
box(8.5, 1.1, 4.6, M.sage, 0, BH+3.6, BZ-0.6, shop);              // massa atap belakang
box(9.1, 0.3, 5.1, M.sageDeep, 0, BH+4.28, BZ-0.6, shop);

/* ---------- pergola putih + lampu gantung ---------- */
const pergola = new THREE.Group(); shop.add(pergola);
const PZ0 = FZ+0.4, PZ1 = FZ+3.1;
for (let i=0;i<9;i++) box(0.16, 0.16, PZ1-PZ0+0.5, M.white, -6.8+i*1.7, BH+0.42, (PZ0+PZ1)/2, pergola);
box(14.2, 0.2, 0.22, M.white, 0, BH+0.42, PZ1, pergola);
box(14.2, 0.2, 0.22, M.white, 0, BH+0.42, PZ0, pergola);
const bulbs = [];
for (let r=0;r<2;r++) for (let i=0;i<7;i++){
  const bx = -6 + i*2 + (r?0.9:0), bz = PZ0 + 0.8 + r*1.5;
  const drop = 0.75 + rnd()*0.55;
  cyl(0.016,0.016,drop, M.black, bx, BH+0.42-drop/2, bz, pergola, 6).castShadow=false;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), M.glowWarm.clone());
  bulb.position.set(bx, BH+0.42-drop-0.1, bz);
  pergola.add(bulb); bulbs.push(bulb);
}
const warmLight = new THREE.PointLight(0xffc37a, 17, 15, 1.8);
warmLight.position.set(0, 4.1, FZ+1.8);
shop.add(warmLight);

/* ---------- interior: meja barista terlihat dari kaca ----------
   mesin espresso, grinder, cup stack, etalase pastry, rak gelas,
   menu board, lampu gantung dalam, POS, syrup, bar stool. */
{
  const stdI = (color, rough=.5)=>new THREE.MeshStandardMaterial({ color, roughness:rough });
  const steel = new THREE.MeshStandardMaterial({ color:0xc9ced1, roughness:.32, metalness:.75 });
  const steelDark = new THREE.MeshStandardMaterial({ color:0x6d7478, roughness:.4, metalness:.7 });
  const counterFront = new THREE.MeshStandardMaterial({ color:0x5f7a4a, roughness:.85 });
  const IZ = -1.7;                       // garis counter
  /* lantai kayu interior */
  box(BW-0.7, 0.08, BD-0.6, M.wood, 0, 0.51, BZ, shop).castShadow = false;
  /* counter panjang */
  box(7.6, 1.02, 0.95, counterFront, 2.1, 1.06, IZ, shop);
  for (let i=0;i<16;i++)                 // slat kayu muka counter
    box(0.09, 0.88, 0.05, M.wood, -1.45+i*0.47, 1.06, IZ+0.5, shop);
  box(7.9, 0.12, 1.12, M.wood, 2.1, 1.63, IZ, shop);          // top counter
  box(7.9, 0.07, 1.12, M.woodDark, 2.1, 0.58, IZ, shop);
  const CT = 1.69;                       // permukaan counter

  /* mesin espresso */
  const em = new THREE.Group(); em.position.set(3.9, CT, IZ-0.08); shop.add(em);
  box(1.55, 0.72, 0.78, steel, 0, 0.42, 0, em);
  box(1.6, 0.1, 0.84, M.black, 0, 0.83, 0, em);
  box(1.55, 0.16, 0.2, steelDark, 0, 0.14, 0.42, em);         // drip tray
  for (const gx of [-0.38, 0.38]){
    box(0.3, 0.2, 0.24, steelDark, gx, 0.34, 0.44, em);       // group head
    const pf = cyl(0.035, 0.045, 0.42, M.black, gx+0.24, 0.3, 0.52, em, 10);
    pf.rotation.z = Math.PI/2.3;                              // portafilter
    cyl(0.09, 0.07, 0.11, M.white, gx, 0.24, 0.46, em, 16);   // cup di bawah
  }
  const wand = cyl(0.022, 0.022, 0.55, steel, -0.86, 0.32, 0.3, em, 8);
  wand.rotation.z = 0.5;                                      // steam wand
  cyl(0.11, 0.09, 0.2, steel, -0.98, 0.12, 0.42, em, 16);     // milk jug
  for (let i=0;i<4;i++)                                       // cup di atas mesin
    cyl(0.1, 0.08, 0.1, M.white, -0.55+i*0.36, 0.93, -0.12, em, 16);
  box(0.5, 0.07, 0.3, M.black, 0, 0.66, 0.41, em);            // panel tombol

  /* grinder kopi */
  const gr = new THREE.Group(); gr.position.set(2.35, CT, IZ-0.12); shop.add(gr);
  box(0.42, 0.62, 0.5, M.black, 0, 0.31, 0, gr);
  box(0.46, 0.08, 0.54, steelDark, 0, 0.66, 0, gr);
  const hopper = cyl(0.3, 0.13, 0.5,
    new THREE.MeshPhysicalMaterial({ color:0x8a5a34, roughness:.2, transparent:true, opacity:.82 }),
    0, 0.95, 0, gr, 24);
  cyl(0.31, 0.31, 0.06, M.black, 0, 1.22, 0, gr, 24);
  box(0.2, 0.22, 0.16, steel, 0, 0.36, 0.3, gr);

  /* cup stack + gelas */
  for (const [sx, n] of [[1.15,5],[1.5,4],[0.82,3]])
    for (let i=0;i<n;i++)
      cyl(0.13, 0.105, 0.13, M.white, sx, CT+0.07+i*0.105, IZ-0.18, shop, 18);
  for (let i=0;i<4;i++)
    cyl(0.09, 0.075, 0.24,
      new THREE.MeshPhysicalMaterial({ color:0xdff2f0, roughness:.1, transparent:true, opacity:.55 }),
      0.55+i*0.24, CT+0.12, IZ+0.28, shop, 16);

  /* botol syrup warna-warni */
  const syrupCols = [0xc46a3d,0xd94f78,0x7fae56,0xf2c14e,0x8a5a34];
  syrupCols.forEach((c,i)=>{
    cyl(0.075, 0.075, 0.42, stdI(c,.3), 2.95+i*0.19, CT+0.21, IZ-0.38, shop, 14);
    cyl(0.03, 0.03, 0.12, M.black, 2.95+i*0.19, CT+0.48, IZ-0.38, shop, 8);
  });

  /* etalase pastry kaca di ujung counter */
  const pc = new THREE.Group(); pc.position.set(5.55, CT, IZ); shop.add(pc);
  box(1.35, 0.08, 0.85, M.woodDark, 0, 0.04, 0, pc);
  box(1.3, 0.05, 0.8, M.cream, 0, 0.42, 0, pc);
  const pcGlass = new THREE.MeshPhysicalMaterial({
    color:0xdff2f0, roughness:.06, transparent:true, opacity:.3, side:THREE.DoubleSide });
  const pcBox = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.85), pcGlass);
  pcBox.position.y = 0.47; pc.add(pcBox);
  for (const [ex,ez] of [[-0.66,-0.41],[0.66,-0.41],[-0.66,0.41],[0.66,0.41]])
    box(0.05, 0.82, 0.05, M.woodDark, ex, 0.47, ez, pc);
  box(1.4, 0.06, 0.9, M.woodDark, 0, 0.9, 0, pc);
  const croissantMat = stdI(0xd99a45,.8);
  for (let i=0;i<3;i++){                                      // croissant bawah
    const cr = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.075, 10, 18, Math.PI*1.25), croissantMat);
    cr.position.set(-0.42+i*0.42, 0.16, 0.05);
    cr.rotation.set(Math.PI/2, 0, 0.6+i*0.5);
    cr.castShadow = true; pc.add(cr);
  }
  for (let i=0;i<3;i++){                                      // cake slice atas
    const cake = box(0.3, 0.2, 0.3, stdI([0xf6c9d4,0x7a4520,0xf3e3c2][i],.6),
      -0.42+i*0.42, 0.55, 0, pc);
    box(0.32, 0.05, 0.32, M.white, -0.42+i*0.42, 0.67, 0, pc);
  }

  /* POS / kasir di ujung kiri counter */
  const pos = new THREE.Group(); pos.position.set(-1.15, CT, IZ+0.05); pos.rotation.y = 0.35; shop.add(pos);
  box(0.55, 0.08, 0.42, M.black, 0, 0.04, 0, pos);
  const screen = box(0.62, 0.46, 0.05, M.black, 0, 0.38, -0.08, pos);
  screen.rotation.x = -0.16;
  const screenFace = box(0.54, 0.38, 0.02,
    new THREE.MeshStandardMaterial({ color:0xbfe3c8, emissive:0x7fae56, emissiveIntensity:.55 }),
    0, 0.39, -0.045, pos);
  screenFace.rotation.x = -0.16;

  /* bar stool di depan counter */
  for (const sx of [0.4, 1.9, 3.4, 4.9]){
    cyl(0.3, 0.3, 0.09, M.wood, sx, 1.08, IZ+1.15, shop, 22);
    cyl(0.045, 0.045, 0.55, M.black, sx, 0.78, IZ+1.15, shop, 10);
    cyl(0.24, 0.27, 0.05, M.black, sx, 0.53, IZ+1.15, shop, 18);
  }

  /* menu board di dinding belakang */
  function menuBoardTexture(){
    const c = document.createElement('canvas'); c.width = 1024; c.height = 560;
    const x = c.getContext('2d');
    x.fillStyle = '#26301f'; x.fillRect(0,0,1024,560);
    x.strokeStyle = '#d9a441'; x.lineWidth = 8; x.strokeRect(18,18,988,524);
    x.fillStyle = '#f7f3e8'; x.textAlign = 'center';
    x.font = '900 84px Inter, Arial, sans-serif';
    x.fillText('MENU SUKA', 512, 118);
    x.font = '700 44px Inter, Arial, sans-serif'; x.textAlign = 'left';
    const rows = [
      ['Creamy Aren Latte','23K'], ['Dark Chocolate','26K'],
      ['Strawberry Slurpee','20K'], ['Macchiato','30K'],
      ['Original Toast','28K'], ['Beef Yakiniku','42K'],
    ];
    rows.forEach(([n,p],i)=>{
      const y = 205 + i*56;
      x.fillStyle = '#f7f3e8'; x.fillText(n, 90, y);
      x.fillStyle = '#d9a441'; x.textAlign = 'right'; x.fillText(p, 934, y);
      x.textAlign = 'left';
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 0.12),
    [M.woodDark,M.woodDark,M.woodDark,M.woodDark,
     new THREE.MeshStandardMaterial({ map:menuBoardTexture(), roughness:.85 }), M.woodDark]);
  board.position.set(2.4, 3.62, BZ-BD/2+0.72);
  shop.add(board);

  /* rak gelas + jar di dinding belakang kiri */
  for (const ry of [2.9, 3.7]){
    box(3.4, 0.1, 0.5, M.wood, -4.3, ry, BZ-BD/2+0.85, shop);
    for (let i=0;i<6;i++){
      if (ry > 3) cyl(0.14, 0.14, 0.42, stdI([0x8a5a34,0xf3e3c2,0x5d8a45][i%3],.5),
        -5.7+i*0.56, ry+0.26, BZ-BD/2+0.85, shop, 16);
      else cyl(0.11, 0.09, 0.3,
        new THREE.MeshPhysicalMaterial({ color:0xdff2f0, roughness:.1, transparent:true, opacity:.55 }),
        -5.7+i*0.56, ry+0.2, BZ-BD/2+0.85, shop, 14);
    }
  }
  /* meja kecil + kursi di dalam kiri */
  for (const [tx,tz] of [[-4.6,-0.9],[-5.6,-2.6]]){
    cyl(0.55, 0.55, 0.07, M.cream, tx, 1.28, tz, shop, 24);
    cyl(0.05, 0.05, 0.72, M.black, tx, 0.9, tz, shop, 10);
    cyl(0.09, 0.07, 0.16, M.white, tx+0.18, 1.4, tz+0.1, shop, 14);
    for (const a of [0.6, 3.6]){
      const dx = Math.cos(a)*0.92, dz = Math.sin(a)*0.92;
      const chair = cafeChair();
      chair.position.set(tx+dx, 0.5, tz+dz);
      chair.rotation.y = Math.atan2(-dx, -dz);
      shop.add(chair);
    }
  }
  /* lampu gantung dalam di atas counter */
  box(8.4, 0.16, 0.3, M.woodDark, 2.1, 5.0, IZ, shop);
  for (let i=0;i<5;i++){
    const lx = -1.1 + i*1.6;
    cyl(0.018, 0.018, 0.85, M.black, lx, 4.55, IZ, shop, 6).castShadow = false;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.32, 24, 1, true),
      new THREE.MeshStandardMaterial({ color:0x3e5231, roughness:.6, side:THREE.DoubleSide }));
    shade.position.set(lx, 4.08, IZ); shade.castShadow = true; shop.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), M.glowWarm.clone());
    bulb.position.set(lx, 3.94, IZ); shop.add(bulb); bulbs.push(bulb);
  }
  const innerLight = new THREE.PointLight(0xffc37a, 11, 13, 1.8);
  innerLight.position.set(2.1, 3.6, IZ+0.6);
  shop.add(innerLight);
}

/* ---------- tanaman gantung di bawah signboard ---------- */
const leafGeo = new THREE.IcosahedronGeometry(0.17, 0);
function leafCluster(parent, x, y, z, n, spread, dropMax){
  for (let i=0;i<n;i++){
    const m = new THREE.Mesh(leafGeo, leafMats[(rnd()*leafMats.length)|0]);
    const a = rnd()*Math.PI*2, r = rnd()*spread;
    m.position.set(x+Math.cos(a)*r, y-rnd()*dropMax, z+Math.sin(a)*r*0.55);
    const s = 0.65 + rnd()*0.95;
    m.scale.set(s, s*(0.8+rnd()*0.5), s);
    m.rotation.set(rnd()*3, rnd()*3, rnd()*3);
    m.castShadow = true;
    parent.add(m);
  }
}
for (let i=0;i<26;i++){
  const x = -7.1 + i*(14.2/25);
  leafCluster(shop, x, BH+0.62, FZ+0.95, 7, 0.34, 0.85);
}
/* pot tanaman besar kiri-kanan + dinding hijau kanan */
function pottedPlant(x, z, s=1){
  const g = new THREE.Group(); g.position.set(x, 0.47, z); shop.add(g);
  cyl(0.42*s, 0.32*s, 0.62*s, M.terra, 0, 0.31*s, 0, g, 18);
  cyl(0.05*s, 0.07*s, 0.8*s, M.soil, 0, 0.95*s, 0, g, 8);
  leafCluster(g, 0, 1.75*s, 0, 26, 0.62*s, 0.55*s);
  return g;
}
pottedPlant(-6.9, FZ+2.5, 1.25);
pottedPlant(-5.9, FZ+3.1, 0.85);
pottedPlant( 6.9, FZ+2.6, 1.05);
pottedPlant( 5.95, FZ+3.15, 0.8);
/* dinding hijau kanan */
box(0.35, 3.4, 3.4, M.sageDark, 7.15, 2.15, FZ+1.4, shop);
for (let i=0;i<60;i++)
  leafCluster(shop, 6.9+rnd()*0.25, 0.8+rnd()*3.1, FZ-0.1+rnd()*3.1, 3, 0.22, 0.3);
/* rak tanaman dinding kiri */
for (let r=0;r<3;r++){
  box(1.5, 0.1, 0.4, M.woodDark, -6.45, 1.7+r*0.85, FZ+0.45, shop);
  for (let i=0;i<3;i++){
    cyl(0.15,0.12,0.24, M.terra, -6.95+i*0.5, 1.87+r*0.85, FZ+0.45, shop, 12);
    leafCluster(shop, -6.95+i*0.5, 2.25+r*0.85, FZ+0.45, 6, 0.2, 0.25);
  }
}

/* ---------- meja + kursi teras ---------- */
function tableSet(x, z, rot){
  const g = new THREE.Group(); g.position.set(x, 0.47, z); g.rotation.y = rot; shop.add(g);
  cyl(0.62, 0.62, 0.07, M.cream, 0, 0.78, 0, g, 26);
  cyl(0.05, 0.05, 0.75, M.black, 0, 0.39, 0, g, 10);
  cyl(0.3, 0.34, 0.05, M.black, 0, 0.03, 0, g, 18);
  /* cup kecil di meja */
  cyl(0.09, 0.07, 0.16, M.white, 0.22, 0.9, 0.12, g, 14);
  for (const a of [0.4, 2.5, 4.4])
    chairFacingTable(g, Math.cos(a)*1.02, Math.sin(a)*1.02);
}

/* ============================================================
   MENU DI MEJA — 12 item unggulan sebagai objek 3D di atas
   4 meja bundar cafe. Klik objek -> kartu harga + ukuran + tambah.
   Nama & harga persis menu asli (lihat MENU di atas).
   ============================================================ */
function heartSprite(scale=1){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#1f7a6d';
  x.beginPath();
  x.moveTo(128,218);
  x.bezierCurveTo(18,128,34,34,88,34);
  x.bezierCurveTo(112,34,128,52,128,68);
  x.bezierCurveTo(128,52,144,34,168,34);
  x.bezierCurveTo(222,34,238,128,128,218);
  x.fill();
  x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.lineCap='round';
  x.beginPath(); x.moveTo(134,204); x.bezierCurveTo(156,140,160,86,188,44); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false }));
  s.scale.setScalar(scale);
  return s;
}
/* label nama kecil di atas tiap objek (harga baru muncul saat diklik) */
function nameLabel(title){
  const c = document.createElement('canvas'); c.width = 640; c.height = 132;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,253,246,.95)';
  x.strokeStyle = '#d9cfae'; x.lineWidth = 5;
  x.beginPath(); x.roundRect(8,8,624,116,40); x.fill(); x.stroke();
  x.fillStyle = '#26301f'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let fs = 54;
  x.font = `800 ${fs}px Inter, Arial, sans-serif`;
  while (x.measureText(title).width > 560 && fs > 30){
    fs -= 4; x.font = `800 ${fs}px Inter, Arial, sans-serif`;
  }
  x.fillText(title, 320, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false }));
  s.scale.set(0.82, 0.17, 1);
  return s;
}
/* uap panas: partikel lembut naik berputar (item panas saja) */
function makeSteam(parent, x, y, z, n=12, spread=0.16, h=1.05, puff=0.34){
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64,64,4,64,64,62);
  grad.addColorStop(0,'rgba(255,255,255,.85)');
  grad.addColorStop(0.55,'rgba(255,255,255,.32)');
  grad.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0,0,128,128);
  const tex = new THREE.CanvasTexture(c);
  const parts = [];
  for (let i=0;i<n;i++){
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map:tex, transparent:true, opacity:0, depthWrite:false }));
    s.userData = { t: rnd(), speed: 0.16+rnd()*0.12, phase: rnd()*Math.PI*2 };
    parent.add(s); parts.push(s);
  }
  return { update(dt, time){
    for (const s of parts){
      const u = s.userData;
      u.t += dt * u.speed;
      if (u.t > 1) u.t -= 1;
      s.position.set(
        x + Math.sin(time*1.6 + u.phase + u.t*5.2) * spread * (0.35+u.t),
        y + u.t * h,
        z + Math.cos(time*1.3 + u.phase) * spread * 0.5);
      const sc = puff * (0.45 + u.t);
      s.scale.set(sc, sc, 1);
      s.material.opacity = Math.sin(u.t*Math.PI) * 0.34;
      s.material.rotation = u.phase + time*0.25;
    }
  }};
}

const heroes = [];   // objek menu yang bisa diklik
const hitProxies = [];
const menuLabels = [];
const std = (color, rough=.5)=>new THREE.MeshStandardMaterial({ color, roughness:rough });
const glassMat = ()=>new THREE.MeshPhysicalMaterial({
  color:0xffffff, roughness:.05, transparent:true, opacity:.28, side:THREE.DoubleSide });

/* cup minuman berlapis: layers = [[warna, tinggi], ...] dari bawah */
function drinkCup(layers, opts={}){
  const g = new THREE.Group();
  const H = 1.28;
  const cupMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.26, H, 30, 1, true), glassMat());
  cupMesh.position.y = H/2; g.add(cupMesh);
  cyl(0.26, 0.25, 0.05, glassMat(), 0, 0.025, 0, g, 30);
  let y = 0.05;
  const total = layers.reduce((s,l)=>s+l[1],0);
  for (const [color, frac] of layers){
    const h = (H-0.14) * frac/total;
    const rB = 0.255 + (y/H)*0.075, rT = 0.255 + ((y+h)/H)*0.075;
    cyl(rT, rB, h, std(color,.35), 0, y+h/2, 0, g, 30);
    y += h;
  }
  if (opts.ice) for (let i=0;i<5;i++){
    const ice = box(0.15,0.15,0.15,
      new THREE.MeshPhysicalMaterial({color:0xeaf6ff, roughness:.15, transparent:true, opacity:.75}),
      (rnd()-0.5)*0.34, 0.78+rnd()*0.36, (rnd()-0.5)*0.34, g);
    ice.rotation.set(rnd(), rnd(), rnd());
  }
  if (opts.whip){
    const whipMat = std(0xfff8ee,.55);
    cyl(0.35, 0.37, 0.15, whipMat, 0, H+0.05, 0, g, 30);
    cyl(0.25, 0.33, 0.16, whipMat, 0, H+0.19, 0, g, 30);
    cyl(0.13, 0.23, 0.16, whipMat, 0, H+0.33, 0, g, 30);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 20), whipMat);
    tip.position.y = H+0.5; tip.castShadow = true; g.add(tip);
  } else {
    cyl(0.37, 0.37, 0.07, M.white, 0, H+0.03, 0, g, 30);
  }
  if (opts.berry){
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), std(0xd92b4f,.35));
    berry.scale.set(1, 1.25, 1); berry.position.set(0.19, H+0.3, 0.14);
    berry.castShadow = true; g.add(berry);
    leafCluster(g, 0.19, H+0.46, 0.14, 4, 0.04, 0.02);
  }
  if (opts.straw){
    const straw = cyl(0.034, 0.034, 0.85, std(opts.straw,.4), 0.15, H+0.32, 0, g, 12);
    straw.rotation.z = -0.2;
  }
  const heart = heartSprite(0.36); heart.position.set(0, 0.58, 0.33); g.add(heart);
  return g;
}
/* cup kertas kopi panas */
function paperCup(){
  const g = new THREE.Group();
  cyl(0.3, 0.23, 0.95, std(0x8fa876,.7), 0, 0.48, 0, g, 30);
  cyl(0.315, 0.3, 0.16, std(0xf6efdc,.8), 0, 0.62, 0, g, 30);
  cyl(0.33, 0.33, 0.09, M.white, 0, 0.99, 0, g, 30);
  cyl(0.16, 0.2, 0.07, M.white, 0, 1.06, 0, g, 24);
  const heart = heartSprite(0.34); heart.position.set(0, 0.62, 0.32); g.add(heart);
  return g;
}
/* roti bakar di piring; scoop = es krim di atasnya */
function toastPlate(scoopColor=null){
  const g = new THREE.Group();
  cyl(0.58, 0.45, 0.09, M.white, 0, 0.045, 0, g, 36);
  cyl(0.49, 0.49, 0.04, M.cream, 0, 0.1, 0, g, 36);
  function slice(x, z, rot){
    const t = new THREE.Group(); t.position.set(x, 0.12, z); t.rotation.y = rot; g.add(t);
    const crust = std(0xc98a4b,.85), crumb = std(0xf7e3b8,.95);
    function profile(w, h, depth, mat, zoff){
      const sh = new THREE.Shape();
      sh.moveTo(-w/2, 0); sh.lineTo(w/2, 0); sh.lineTo(w/2, h-w/2);
      sh.absarc(0, h-w/2, w/2, 0, Math.PI, false);
      sh.lineTo(-w/2, 0);
      const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled:true,
        bevelThickness:0.02, bevelSize:0.02, bevelSegments:2, curveSegments:20 });
      const m = new THREE.Mesh(geo, mat);
      m.position.z = zoff; m.castShadow = true; m.receiveShadow = true;
      t.add(m);
    }
    profile(0.62, 0.82, 0.16, crust, -0.08);
    profile(0.53, 0.75, 0.19, crumb, -0.095);
    const drip = std(0x7a4520,.35);
    box(0.46, 0.24, 0.04, drip, 0, 0.57, 0.12, t);
    for (let i=0;i<3;i++) cyl(0.032,0.024,0.13+rnd()*0.1, drip, -0.16+i*0.16, 0.4, 0.12, t, 8);
  }
  slice(-0.24, -0.04, 0.14);
  slice( 0.25,  0.06, -0.12);
  for (let i=0;i<16;i++){
    const s = box(0.055,0.02,0.02, M.black, (rnd()-0.5)*0.66, 0.15, 0.16+rnd()*0.24, g);
    s.rotation.y = rnd()*3; s.castShadow = false;
  }
  if (scoopColor){
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 16), std(scoopColor,.5));
    scoop.position.set(0, 0.78, 0.05); scoop.castShadow = true; g.add(scoop);
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), std(0xd92b4f,.3));
    cherry.position.set(0.1, 0.99, 0.12); cherry.castShadow = true; g.add(cherry);
  }
  return g;
}
/* mix platter: kentang + nugget + sosis di piring lonjong */
function mixPlatter(){
  const g = new THREE.Group();
  const plate = cyl(0.62, 0.48, 0.09, M.white, 0, 0.045, 0, g, 36);
  plate.scale.z = 0.78;
  const fryMat = std(0xf2c14e,.8);
  for (let i=0;i<11;i++){
    const f = box(0.07, 0.5+rnd()*0.22, 0.07, fryMat,
      -0.34+(rnd()-0.5)*0.2, 0.34, (rnd()-0.5)*0.3, g);
    f.rotation.set((rnd()-0.5)*0.55, 0, (rnd()-0.5)*0.55);
  }
  const nugMat = std(0xd99a45,.9);
  for (let i=0;i<5;i++){
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), nugMat);
    n.scale.set(1.25, 0.72, 1);
    n.position.set(0.08+(i%3)*0.2, 0.16+((i/3)|0)*0.13, -0.16+((i/3)|0)*0.3);
    n.rotation.y = rnd()*3; n.castShadow = true; g.add(n);
  }
  const sausageMat = std(0xa8522f,.55);
  for (let i=0;i<3;i++){
    const s = cyl(0.055, 0.055, 0.52, sausageMat, 0.42, 0.15+i*0.1, -0.05+i*0.02, g, 12);
    s.rotation.z = Math.PI/2.25; s.rotation.y = 0.25;
  }
  cyl(0.11, 0.09, 0.09, M.white, -0.05, 0.13, 0.3, g, 18);
  cyl(0.095, 0.095, 0.03, std(0xc0392b,.4), -0.05, 0.18, 0.3, g, 18);
  return g;
}
/* rice bowl: nasi + lauk */
function riceBowl(meatColor, garnishColor){
  const g = new THREE.Group();
  cyl(0.46, 0.3, 0.34, std(0x3e5231,.6), 0, 0.17, 0, g, 32);
  cyl(0.47, 0.47, 0.05, M.cream, 0, 0.35, 0, g, 32);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 14), std(0xfffaf0,.95));
  rice.scale.set(1, 0.42, 1); rice.position.y = 0.38; rice.castShadow = true; g.add(rice);
  const meatMat = std(meatColor,.5);
  for (let i=0;i<6;i++){
    const a = (i/6)*Math.PI*2;
    const m = box(0.24, 0.07, 0.15, meatMat, Math.cos(a)*0.2, 0.53, Math.sin(a)*0.2, g);
    m.rotation.y = -a; m.rotation.z = 0.16;
  }
  for (let i=0;i<8;i++)
    box(0.07,0.025,0.025, std(garnishColor,.8),
      (rnd()-0.5)*0.4, 0.58, (rnd()-0.5)*0.4, g).rotation.y = rnd()*3;
  return g;
}
/* sundae cup */
function sundaeCup(){
  const g = new THREE.Group();
  const cupMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.24, 0.62, 28, 1, true), glassMat());
  cupMesh.position.y = 0.31; g.add(cupMesh);
  cyl(0.24, 0.23, 0.05, glassMat(), 0, 0.025, 0, g, 28);
  cyl(0.3, 0.24, 0.4, std(0xf6c9d4,.5), 0, 0.26, 0, g, 28);
  cyl(0.325, 0.3, 0.14, std(0xd94f78,.45), 0, 0.52, 0, g, 28);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 16), std(0xfff3f6,.5));
  scoop.position.y = 0.78; scoop.castShadow = true; g.add(scoop);
  const scoop2 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), std(0xf28bab,.5));
  scoop2.position.set(0.14, 0.98, 0.06); scoop2.castShadow = true; g.add(scoop2);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), std(0xd92b4f,.3));
  cherry.position.set(-0.08, 1.08, 0.1); cherry.castShadow = true; g.add(cherry);
  const wafer = box(0.16, 0.55, 0.035, std(0xd9a86a,.85), -0.24, 0.95, -0.05, g);
  wafer.rotation.z = 0.32;
  const heart = heartSprite(0.3); heart.position.set(0, 0.34, 0.31); g.add(heart);
  return g;
}

/* definisi 12 objek: dibagi 4 meja bundar cafe (3 per meja),
   skala produk realistis di atas meja — user zoom sendiri */
const TABLE_ITEMS = [
  [ // meja 1 — favourites
    ['aren',       ()=>drinkCup([[0xf3e3c2,1],[0x9a5a30,1.2],[0x6b3d1e,0.6]], {ice:true, straw:0x1f7a6d}), false],
    ['darkchoc',   ()=>drinkCup([[0x5a3620,1.6],[0x7a4a2a,0.9],[0x3d2413,0.5]], {ice:true, whip:true}), false],
    ['strawslurp', ()=>drinkCup([[0xf28bab,1.8],[0xd94f78,0.7]], {whip:true, berry:true, straw:0xd94f78}), false],
  ],
  [ // meja 2 — macchiato, matcha, kopi panas
    ['pistmac',    ()=>drinkCup([[0xf6efdc,1],[0xa8c686,0.8],[0x8a5a34,0.9]], {ice:true, whip:true}), false],
    ['matcha',      ()=>drinkCup([[0xf6efdc,1],[0x7fae56,1.3],[0x5d8a45,0.6]], {ice:true, straw:0x5d8a45}), false],
    ['americano',   ()=>paperCup(), true],
  ],
  [ // meja 3 — toast & sundae
    ['toast-ori',    ()=>toastPlate(), true],
    ['icetoast-ori', ()=>toastPlate(0xfff3f6), false],
    ['sundae-straw', ()=>sundaeCup(), false],
  ],
  [ // meja 4 — snack & main course panas
    ['mixplatter',   ()=>mixPlatter(), true],
    ['yakiniku',     ()=>riceBowl(0x7a4520, 0x5d8a45), true],
    ['teriyaki',     ()=>riceBowl(0xc47b3a, 0xf2c14e), true],
  ],
];
const SHORT_NAME = {
  'aren':'Aren Latte', 'darkchoc':'Dark Choco', 'strawslurp':'Straw. Slurpee',
  'pistmac':'Macchiato', 'toast-ori':'Original Toast', 'icetoast-ori':'Ice Toast',
  'yakiniku':'Yakiniku', 'teriyaki':'Teriyaki', 'matcha':'Matcha',
  'sundae-straw':'Sundae',
};

/* meja bundar cafe biasa seperti aslinya: top cream bundar,
   kaki pedestal hitam, kursi kayu di sekelilingnya */
function roundCafeTable(x, z, rot, items){
  const g = new THREE.Group();
  g.position.set(x, 0.47, z); g.rotation.y = rot; world.add(g);
  const topY = 0.84;
  cyl(0.8, 0.8, 0.06, M.cream, 0, topY, 0, g, 40);            // daun meja bundar
  cyl(0.82, 0.82, 0.035, M.wood, 0, topY-0.045, 0, g, 40);    // lis kayu tepi
  cyl(0.055, 0.055, topY-0.08, M.black, 0, (topY-0.08)/2, 0, g, 12);
  cyl(0.34, 0.38, 0.05, M.black, 0, 0.025, 0, g, 28);         // alas pedestal
  /* kursi cafe kayu Windsor: 3 kursi menghadap meja, sisi depan terbuka.
     Jarak 1.14: tepi depan dudukan ~0.89 dari pusat, meja r=0.8 — tidak menembus. */
  for (const a of [Math.PI*0.72, Math.PI*1.28, Math.PI*1.78])
    chairFacingTable(g, Math.cos(a)*1.14, Math.sin(a)*1.14);
  /* 3 produk skala realistis segitiga di atas meja */
  const ITEM_SCALE = 0.37;
  items.forEach(([id, build, steam], i)=>{
    const a = -Math.PI/2 + i*(Math.PI*2/3) + 0.35;
    const ix = Math.cos(a)*0.4, iz = Math.sin(a)*0.4;
    cyl(0.23, 0.25, 0.025, M.cream, ix, topY+0.045, iz, g, 28); // tatakan kecil
    const obj = build();
    obj.scale.setScalar(ITEM_SCALE);
    obj.position.set(ix, topY+0.06, iz);
    obj.rotation.y = -a + Math.PI/2;
    g.add(obj);
    obj.traverse(o=>{ o.userData.itemId = id; });
    /* area sentuh tak terlihat — produk kecil tetap gampang diklik/ditap */
    const hitProxy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.72, 12),
      new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false, colorWrite:false }));
    hitProxy.position.set(ix, topY+0.42, iz);
    hitProxy.userData.itemId = id;
    g.add(hitProxy);
    hitProxies.push(hitProxy);
    const label = nameLabel(SHORT_NAME[id] || ITEM_BY_ID[id].name);
    label.position.set(ix, topY+0.78+(i%2)*0.2, iz);
    label.userData.itemId = id;
    g.add(label); menuLabels.push(label);
    const hero = { group: obj, itemId: id, pulse: 0, steam: null, baseScale: ITEM_SCALE };
    if (steam) hero.steam = makeSteam(g, ix, topY+0.42, iz, 10, 0.055, 0.55, 0.3);
    heroes.push(hero);
  });
  return g;
}
/* 4 meja di spot berbeda area teras — kamera bisa digeser antar meja */
roundCafeTable(-4.9, 3.7,  0.5,  TABLE_ITEMS[0]);
roundCafeTable(-1.75, 5.35, 0.15, TABLE_ITEMS[1]);
roundCafeTable( 1.75, 5.35, -0.15, TABLE_ITEMS[2]);
roundCafeTable( 4.9, 3.7, -0.5,  TABLE_ITEMS[3]);


/* pepohonan + semak keliling pulau */
function tree(x, z, s=1){
  const g = new THREE.Group(); g.position.set(x, 0.28, z); world.add(g);
  cyl(0.14*s, 0.2*s, 1.5*s, M.soil, 0, 0.75*s, 0, g, 10);
  leafCluster(g, 0, 2.15*s, 0, 30, 0.85*s, 0.8*s);
}
tree(-7.6, -3.0, 1.1); tree(7.7, -3.3, 1.0); tree(-7.9, 1.0, 0.85);
tree(8.0, 0.8, 0.9); tree(-6.6, -5.4, 0.95); tree(6.8, -5.6, 1.05);
for (let i=0;i<14;i++){
  const a = (i/14)*Math.PI*2 + rnd()*0.3;
  const r = 7.85 + rnd()*0.5;
  leafCluster(world, Math.cos(a)*r, 0.62, Math.sin(a)*r, 8, 0.4, 0.35);
}

/* ---------- klik objek menu = kartu harga (beda dari drag orbit) ---------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = null;
renderer.domElement.addEventListener('pointerdown', e=>{ downPos = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e=>{
  if (!downPos) return;
  const moved = Math.hypot(e.clientX-downPos[0], e.clientY-downPos[1]);
  downPos = null;
  if (moved > 6) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX-rect.left)/rect.width)*2 - 1;
  pointer.y = -((e.clientY-rect.top)/rect.height)*2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([...heroes.map(h=>h.group), ...hitProxies, ...menuLabels], true);
  const hit = hits.find(h=>h.object.userData.itemId);
  if (hit){
    const hero = heroes.find(h=>h.itemId === hit.object.userData.itemId);
    hero.pulse = 1;
    openItemCard(hero.itemId);
  }
});
/* kursor pointer saat hover hero */
renderer.domElement.addEventListener('pointermove', e=>{
  if (e.buttons) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX-rect.left)/rect.width)*2 - 1;
  pointer.y = -((e.clientY-rect.top)/rect.height)*2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([...heroes.map(h=>h.group), ...hitProxies, ...menuLabels], true);
  renderer.domElement.style.cursor =
    hits.some(h=>h.object.userData.itemId) ? 'pointer' : 'grab';
});

/* ---------- resize + loop ---------- */
let userMovedCamera = false;
controls.addEventListener('start', ()=>userMovedCamera = true);
function resize(){
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w/h;
  if (!userMovedCamera){
    const dist = camera.aspect < 0.62 ? 42 : camera.aspect < 1.05 ? 33 : camera.aspect < 1.2 ? 25 : 20.5;
    const dir = new THREE.Vector3(0.26, 0.3, 1).normalize();
    camera.position.copy(controls.target).addScaledVector(dir, dist);
  }
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

const clock = new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  for (const hero of heroes){
    if (hero.pulse > 0){
      hero.pulse = Math.max(0, hero.pulse - dt*2.4);
      const k = Math.sin(hero.pulse*Math.PI);
      const bs = hero.baseScale || 1;
      hero.group.scale.set(bs*(1+k*0.12), bs*(1+k*0.07), bs*(1+k*0.12));
    } else hero.group.scale.setScalar(hero.baseScale || 1);
    hero.steam?.update(dt, t);
  }
  const labelScale = Math.min(1, Math.max(0.42, camera.position.distanceTo(controls.target)/20.5));
  for (const l of menuLabels) l.scale.set(0.82*labelScale, 0.17*labelScale, 1);
  bulbs.forEach((b,i)=>{
    b.material.emissiveIntensity = 1.45 + Math.sin(t*2.2 + i*1.7)*0.22;
  });
  controls.update();
  renderer.render(scene, camera);
}
animate();