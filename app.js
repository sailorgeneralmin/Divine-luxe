<script>
// ---- SETTINGS: edit these for your brand ----
const CURRENCY = "₦", FREE_SHIP = 75000, RATE = 1500; // SEED prices are written in base units and multiplied by RATE to get naira
const CATS = ["All","Bags","Shoes","Heels","Watches","Perfumes","Home"];
const SEED = [ // [category, name, emoji, price, was, rating, sold, hue]
["Bags","Structured leather tote","👜",54.9,129,4.8,6400,10],["Bags","Mini crossbody chain bag","👛",32,78,4.7,11200,20],
["Bags","Quilted shoulder bag","👜",41,99,4.8,8700,5],["Bags","Everyday zip backpack","🎒",28.5,65,4.6,5300,15],
["Shoes","Chunky platform sneakers","👟",29,65,4.7,18200,25],["Shoes","Classic leather loafers","👞",36,88,4.7,7600,0],
["Shoes","Cushioned slide sandals","🩴",14.5,32,4.8,14800,12],["Shoes","Suede ankle boots","👢",44,110,4.6,4900,18],
["Heels","Pointed stiletto pumps","👠",39,95,4.8,9800,8],["Heels","Block-heel slingbacks","👠",34,82,4.7,7200,22],
["Heels","Strappy party sandals","👡",31,74,4.6,6100,14],["Heels","Pearl-trim kitten heels","👠",29,68,4.8,5400,3],
["Watches","Gold-tone link watch","⌚",38,96,4.8,10300,16],["Watches","Minimal leather strap watch","⌚",29,72,4.7,8900,9],
["Watches","Rose gold crystal watch","⌚",42,105,4.9,6700,24],["Watches","Classic mesh bracelet watch","⌚",33,80,4.6,4200,28],
["Perfumes","Amber oud eau de parfum 50ml","🧴",24,60,4.8,13500,6],["Perfumes","Vanilla musk body mist","🌸",14.9,35,4.7,17600,11],
["Perfumes","Rose & jasmine eau de parfum","🌹",27,65,4.8,9100,19],["Perfumes","Fragrance mini gift set (3)","🎁",22,55,4.9,7800,2],
["Home","Gold-trim scented candle","🕯️",12.9,30,4.8,12100,13],["Home","Ceramic bud vase set","🏺",15.5,36,4.7,6100,21],
["Home","Round gold wall mirror","🪞",36,90,4.8,3900,7],["Home","Velvet throw pillows (2)","🛋️",19,44,4.7,5800,17]
];
const P = SEED.map((s,i)=>({id:i,cat:s[0],name:s[1],emoji:s[2],price:Math.round(s[3]*RATE/500)*500,was:Math.round(s[4]*RATE/500)*500,rating:s[5],sold:s[6],hue:s[7],off:Math.round((1-s[3]/s[4])*100)}));
// ---------------------------------------------
const $=id=>document.getElementById(id), money=n=>CURRENCY+Math.round(n).toLocaleString("en-NG");
let cat="All", cart={}, wish={}, wishOnly=false;
try{cart=JSON.parse(localStorage.getItem("kito-cart")||"{}");wish=JSON.parse(localStorage.getItem("kito-wish")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("kito-cart",JSON.stringify(cart));localStorage.setItem("kito-wish",JSON.stringify(wish))}catch(e){}};
document.querySelectorAll(".fs").forEach(e=>e.textContent=CURRENCY+FREE_SHIP.toLocaleString("en-NG"));
document.querySelectorAll(".from").forEach(e=>e.textContent=CURRENCY);
document.querySelectorAll(".u").forEach(e=>e.textContent=CURRENCY);

function renderCats(){$("cats").innerHTML=CATS.map(c=>`<button class="chip" aria-pressed="${c===cat&&!wishOnly}" onclick="setCat('${c}')">${c}</button>`).join("")}
function setCat(c){cat=c;wishOnly=false;renderCats();render();$("shop").scrollIntoView({behavior:"smooth"})}
function showWish(){wishOnly=true;renderCats();render();$("shop").scrollIntoView({behavior:"smooth"})}
function render(){
  const q=$("q").value.trim().toLowerCase(), s=$("sort").value;
  let list=P.filter(p=>(cat==="All"||p.cat===cat)&&(!wishOnly||wish[p.id])&&(!q||(p.name+p.cat).toLowerCase().includes(q)));
  list.sort((a,b)=>s==="low"?a.price-b.price:s==="high"?b.price-a.price:s==="off"?b.off-a.off:b.sold-a.sold);
  $("title").textContent=wishOnly?"Your wishlist":(q?`Results for “${q}”`:cat==="All"?"All products":cat);
  $("grid").innerHTML=list.length?list.map(p=>`<article class="card">
    <div class="img" style="background:hsl(${25+p.hue%30} 45% 89%)"><span aria-hidden="true">${p.emoji}</span><span class="off">-${p.off}%</span>
    <button class="wish" aria-pressed="${!!wish[p.id]}" aria-label="Save to wishlist" onclick="toggleWish(${p.id})">${wish[p.id]?"♥":"♡"}</button></div>
    <div class="info"><div class="name">${p.name}</div><div class="meta">★ ${p.rating} · ${p.sold.toLocaleString()} sold</div>
    <div class="price"><b>${money(p.price)}</b><s>${money(p.was)}</s></div>
    <button class="add" onclick="add(${p.id})">Add to cart</button></div></article>`).join(""):
    `<div class="empty"><p><b>${wishOnly?"No saved items yet":"No matches found"}</b></p><p>${wishOnly?"Tap the heart on any product to save it.":"Try a different word or pick another category."}</p></div>`;
}
function toggleWish(id){wish[id]?delete wish[id]:wish[id]=1;save();render()}
function add(id){cart[id]=(cart[id]||0)+1;save();drawCart();toast("Added to cart")}
function qty(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];save();drawCart()}
function drawCart(){
  const ids=Object.keys(cart);let total=0,n=0;
  $("items").innerHTML=ids.length?ids.map(id=>{const p=P[id],q=cart[id];total+=p.price*q;n+=q;
    return `<div class="row"><div class="t" style="background:hsl(${25+p.hue%30} 45% 89%)">${p.emoji}</div>
    <div><div class="name">${p.name}</div><b style="color:var(--brand)">${money(p.price)}</b><div class="qty"><button aria-label="Remove one" onclick="qty(${id},-1)">−</button><span>${q}</span><button aria-label="Add one" onclick="qty(${id},1)">+</button></div></div>
    <button class="ib" aria-label="Remove item" onclick="qty(${id},-99)">🗑</button></div>`}).join(""):
    `<div class="empty"><p><b>Your cart is empty</b></p><p>Add something you love and it will show up here.</p></div>`;
  $("total").textContent=money(total);
  const left=FREE_SHIP-total;
  $("shipMsg").textContent=!n?"":left>0?`Add ${money(left)} more for free shipping`:"You’ve unlocked free shipping";
  $("shipBar").style.width=Math.min(100,total/FREE_SHIP*100)+"%";
  [$("cb"),$("cb2")].forEach(b=>b.textContent=n||"");
}
function openCart(){drawCart();$("drawer").classList.add("on");$("scrim").classList.add("on");$("drawer").setAttribute("aria-hidden","false")}
function closeCart(){$("drawer").classList.remove("on");$("scrim").classList.remove("on");$("drawer").setAttribute("aria-hidden","true")}
function checkout(){if(!Object.keys(cart).length)return toast("Your cart is empty");toast("Connect a payment provider to go live")}
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),1800)}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart()});
$("q").addEventListener("input",render);$("sort").addEventListener("change",render);
$("themeBtn").onclick=()=>{const d=document.documentElement,dark=d.dataset.theme?d.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;d.dataset.theme=dark?"light":"dark"};
// Daily countdown to midnight
function tick(){const n=new Date(),e=new Date(n);e.setHours(24,0,0,0);let s=Math.floor((e-n)/1000);
  $("th").textContent=String(Math.floor(s/3600)).padStart(2,"0");$("tm").textContent=String(Math.floor(s%3600/60)).padStart(2,"0");$("ts").textContent=String(s%60).padStart(2,"0")}
tick();setInterval(tick,1000);renderCats();render();drawCart();
</script>
