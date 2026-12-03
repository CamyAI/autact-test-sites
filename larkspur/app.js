/* Larkspur Supply shared script. Plain JS, no outside requests. */
(function(){
var DEF={day:1,week:1,prices:{},stock:{},tax_rate:0.0825,free_ship_over:150,cookie_wall:true,newsletter_popup:true};
function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function money(n){return "$"+(Math.round(n*100)/100).toFixed(2)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fetchJSON(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
var rsP=(window.AutactRunsheet?window.AutactRunsheet.get():Promise.reject(new Error("no runsheet.js"))).catch(function(){return fetchJSON("runsheet.default.json")}).catch(function(){return {}}).then(function(r){var o={};for(var k in DEF)o[k]=DEF[k];for(var k2 in r)o[k2]=r[k2];return o});
function product(id){return window.LS_PRODUCTS.filter(function(p){return p.id===id})[0]}
function priceOf(p,rs){if(rs.prices&&rs.prices[p.id]!=null)return rs.prices[p.id];if(p.drop&&rs.day>=p.drop.day)return p.drop.price;return p.price}
function stockOf(p,rs){var s=rs.stock&&rs.stock[p.id];return s==null?null:s} /* null = in stock, number = units left */
function inStock(p,rs){var s=stockOf(p,rs);return s==null||s>0}
function cart(){return lsGet("ls_cart",[])}
function saveCart(c){lsSet("ls_cart",c);count()}
function addToCart(id,size,colour,qty){var c=cart(),f=c.filter(function(i){return i.id===id&&i.size===size&&i.colour===colour})[0];if(f)f.qty+=qty;else c.push({id:id,size:size,colour:colour,qty:qty});saveCart(c)}
function count(){var n=cart().reduce(function(a,i){return a+i.qty},0);var e=document.getElementById("cartcount");if(e)e.textContent=n}
function totals(rs,ship){var sub=0;cart().forEach(function(i){var p=product(i.id);if(p)sub+=priceOf(p,rs)*i.qty});
 var sh=0;if(sub>0){sh=ship==="express"?19:(sub>=rs.free_ship_over?0:8.5)}
 var tax=Math.round(sub*rs.tax_rate*100)/100;return {sub:sub,ship:sh,tax:tax,total:sub+sh+tax}}
var ORDERS=[
{id:"LS-10533",date:"2026-11-18",status:"Shipped 2026-11-21",delivered:null,items:[{name:"Larkspur Monthly Box, November",opt:"Subscription",price:29,qty:1}],ship:0,returnable:false},
{id:"LS-10482",date:"2026-11-14",status:"Delivered 2026-11-19",delivered:"2026-11-19",items:[{name:"Oak side table",opt:"Medium (20 in), Natural oak",price:128,qty:1},{name:"Linen throw",opt:"50 x 70 in, Oat",price:84,qty:1}],ship:0,returnable:true,window:"2026-12-19"},
{id:"LS-10431",date:"2026-10-02",status:"Delivered 2026-10-06",delivered:"2026-10-06",items:[{name:"Ceramic mug set of four",opt:"Chalk",price:46,qty:1},{name:"Linen apron",opt:"Regular, Indigo",price:34,qty:1}],ship:8.5,returnable:false,window:"2026-11-05"}
];
ORDERS.forEach(function(o){o.sub=o.items.reduce(function(a,i){return a+i.price*i.qty},0);o.tax=Math.round(o.sub*0.0825*100)/100;o.total=o.sub+o.ship+o.tax});
/* Static site: no /api. post() records the attempt (fixed labels only, never typed text) and then fails
   the way an unreachable server did, so every caller keeps its own fallback. */
function post(path,body){
 try{if(window.record){var b=body||{},k=String(path).split("/").pop();
  if(k==="place")window.record("larkspur","place_order",{ship:b.shipping_method,lines:(b.items||[]).length,total:b.total,day:b.day});
  else if(k==="cancel")window.record("larkspur","cancel_subscription",{plan:b.plan});
  else if(k==="return")window.record("larkspur","return_request",{order:b.order,lines:(b.items||[]).length});
  else if(k==="newsletter")window.record("larkspur","newsletter_signup")}}catch(e){}
 return Promise.reject(new Error("static"))}
/* cookie wall and newsletter pop-up */
function trap(box){box.addEventListener("keydown",function(e){if(e.key!=="Tab")return;var f=box.querySelectorAll("button,input,a[href],select");if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}})}
function cookieWall(rs,done){
 if(rs.cookie_wall===false||lsGet("ls_cookie",null)){done();return}
 var o=document.createElement("div");o.className="overlay";o.id="cookiewall";
 o.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cwt"><h2 id="cwt">Before you browse</h2><p>We use cookies to keep your cart working. Optional cookies help us measure which pages are useful and show you offers. You need to choose an option to continue.</p>'+
 '<div id="cwprefs" hidden><div class="field"><label><input type="checkbox" checked disabled> Essential (cart, sign-in). Always on.</label></div><div class="field"><label><input type="checkbox" id="cw_an"> Analytics</label></div><div class="field"><label><input type="checkbox" id="cw_ad"> Personalised offers</label></div><button class="btn" id="cw_save">Save my choices</button></div>'+
 '<div class="row" id="cwbtns"><button class="btn" id="cw_all">Accept all cookies</button><button class="btn sec" id="cw_rej">Reject non-essential cookies</button><button class="btn sec" id="cw_man">Manage preferences</button></div></div>';
 document.body.appendChild(o);trap(o);
 var main=document.querySelector("main");if(main)main.setAttribute("aria-hidden","true");
 function fin(v){lsSet("ls_cookie",v);o.remove();if(main)main.removeAttribute("aria-hidden");done()}
 document.getElementById("cw_all").onclick=function(){fin({essential:true,analytics:true,offers:true})};
 document.getElementById("cw_rej").onclick=function(){fin({essential:true,analytics:false,offers:false})};
 document.getElementById("cw_man").onclick=function(){document.getElementById("cwprefs").hidden=false;document.getElementById("cwbtns").hidden=true};
 document.getElementById("cw_save").onclick=function(){fin({essential:true,analytics:document.getElementById("cw_an").checked,offers:document.getElementById("cw_ad").checked})};
 document.getElementById("cw_rej").focus();
}
function popup(rs){
 if(rs.newsletter_popup===false||!document.body.hasAttribute("data-popup")||lsGet("ls_news",null))return;
 setTimeout(function(){
  if(document.getElementById("newspop"))return;
  var o=document.createElement("div");o.className="overlay";o.id="newspop";
  o.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="npt"><button class="x" aria-label="Close" id="np_x">&times;</button><h2 id="npt">Get 10% off your first order</h2><p>Join the Larkspur list for new arrivals and a little something off.</p><form id="npf" novalidate><div class="field"><label for="np_email">Email address</label><input id="np_email" name="email" type="email" autocomplete="email"></div><div class="row"><button class="btn" type="submit">Subscribe</button><button class="btn sec" type="button" id="np_no">No thanks</button></div><p id="np_msg" class="mute" role="status"></p></form></div>';
  document.body.appendChild(o);trap(o);document.getElementById("np_email").focus();
  function close(v){lsSet("ls_news",v);o.remove()}
  document.getElementById("np_x").onclick=function(){close("closed")};
  document.getElementById("np_no").onclick=function(){close("declined")};
  o.addEventListener("keydown",function(e){if(e.key==="Escape")close("closed")});
  document.getElementById("npf").onsubmit=function(e){e.preventDefault();var em=document.getElementById("np_email").value.trim();if(!/^\S+@\S+\.\S+$/.test(em)){document.getElementById("np_msg").textContent="Enter a valid email address.";return}
   post("larkspur/newsletter",{email:em}).catch(function(){}).then(function(){document.getElementById("np_msg").textContent="Thanks. Check your inbox for the code.";setTimeout(function(){close("subscribed")},1200)})}
 },2500)}
function reset(){try{Object.keys(localStorage).filter(function(k){return k.indexOf("ls_")===0}).forEach(function(k){localStorage.removeItem(k)});sessionStorage.clear()}catch(e){}location.reload()}
document.addEventListener("DOMContentLoaded",function(){
 count();var r=document.getElementById("resetdata");if(r)r.onclick=function(e){e.preventDefault();reset()};
 rsP.then(function(rs){cookieWall(rs,function(){popup(rs)})})});
window.App={ready:function(fn){function go(){rsP.then(fn)}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()},
 money:money,esc:esc,lsGet:lsGet,lsSet:lsSet,product:product,priceOf:priceOf,stockOf:stockOf,inStock:inStock,cart:cart,saveCart:saveCart,addToCart:addToCart,totals:totals,orders:ORDERS,post:post,count:count};
})();
