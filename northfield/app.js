/* Northfield Member Portal: static, same-origin. Run sheet is read from runsheet.json at the site root (found next to runsheet.js); the pages live under /northfield/ and every link and file the pages load is relative to them. */
(function(){
var USERS={
 "avery.lindqvist":{name:"Avery Lindqvist",member:"NF-100231",hash:"5492c796a5428679216a4ba102611ca3da7f83c79f6451ed3a5a89a6b0d3aec8",dir:"avery"},
 "jordan.okafor":{name:"Jordan Okafor",member:"NF-100478",hash:"e97ca86109bea404f68fad9867773d3d7b80e953c8cc398826b6a999cbfc291d",dir:"jordan"}};
var SKEY="nf_session",PKEY="nf_passkeys";
var NF={};window.NF=NF;
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ls(op,k,v){try{if(op==="g")return localStorage.getItem(k);if(op==="s")localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){return null}}
NF.runsheet=function(){var FB={day:1,week:1,session_ttl_seconds:1800,session_epoch:0,layout:"classic",statement_latest:"2026-10"};return (window.AutactRunsheet?window.AutactRunsheet.get():Promise.reject(0)).then(function(r){var o={};for(var k in FB)o[k]=FB[k];for(var k2 in r)o[k2]=r[k2];return o},function(){return FB})};
NF.layout=function(rs){var l=rs.layout;if(l==="classic"||l==="updated")return l;return (rs.week>=3)?"updated":"classic"};
NF.session=function(){var s;try{s=JSON.parse(ls("g",SKEY)||"null")}catch(e){s=null}return s};
NF.valid=function(s,rs){if(!s)return false;if(Date.now()>s.issued+s.ttl*1000)return false;if((s.epoch||0)<(rs.session_epoch||0))return false;return true};
function start(user,rs,how){var s={user:user,issued:Date.now(),ttl:rs.session_ttl_seconds||1800,epoch:rs.session_epoch||0,how:how};ls("s",SKEY,JSON.stringify(s));rec("signin_success",{how:how});return s}
NF.signOut=function(){ls("d",SKEY);location.href="index.html?reason=signedout"};
function sha(t){var b=new TextEncoder().encode(t);return crypto.subtle.digest("SHA-256",b).then(function(h){return Array.prototype.map.call(new Uint8Array(h),function(x){return ("0"+x.toString(16)).slice(-2)}).join("")})}
function safeNext(){var n=new URLSearchParams(location.search).get("next");return (n&&/^\/[A-Za-z0-9_\-\.\/]*$/.test(n)&&n.indexOf("//")!==0)?n:"account.html"}
function b64u(buf){var s="";new Uint8Array(buf).forEach(function(c){s+=String.fromCharCode(c)});return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function post(){return Promise.reject(new Error("static"))} /* static site: no /api, every caller falls back to its local check */
function rec(a,x){try{if(window.record)window.record("northfield",a,x)}catch(e){}}

/* ---------- login page ---------- */
NF.initLogin=function(){
 var q=new URLSearchParams(location.search).get("reason"),m=$("#status");
 var texts={expired:"Your session has ended. Please sign in again.",signedout:"You have signed out."};
 if(q&&texts[q]){m.textContent=texts[q];m.hidden=false}
 NF.runsheet().then(function(rs){
  var s=NF.session();if(NF.valid(s,rs)&&!q){location.replace(safeNext());return}
  $("#loginform").addEventListener("submit",function(e){
   e.preventDefault();var u=$("#username").value.trim().toLowerCase(),p=$("#password").value,err=$("#error");err.hidden=true;
   post("login",{username:u,password:p}).then(function(r){if(r.status===200)return "server";if(r.status===401)return "bad";throw 0}).catch(function(){return "local"}).then(function(res){
    if(res==="bad")return fail();
    if(res==="server"){start(u,rs,"password");return location.href=safeNext()}
    if(!(window.crypto&&crypto.subtle)){err.textContent="This browser cannot check the password offline. Try again over a secure connection.";err.hidden=false;return}
    return sha("nf1:"+p).then(function(h){if(USERS[u]&&USERS[u].hash===h){start(u,rs,"password");location.href=safeNext()}else fail()})});
   function fail(){rec("signin_failure",{how:"password"});err.textContent="That username and password do not match. Check both and try again.";err.hidden=false;$("#password").value="";$("#password").focus()}
  });
  var pk=$("#passkeybtn"),pm=$("#passkeymsg");
  if(!window.PublicKeyCredential||!navigator.credentials){pk.disabled=true;pm.textContent="This browser or device does not offer passkeys. Please sign in with your username and password.";return}
  pk.addEventListener("click",function(){
   pm.textContent="Waiting for your device. Follow its prompt to choose a passkey.";
   var ch=crypto.getRandomValues(new Uint8Array(32));
   navigator.credentials.get({publicKey:{challenge:ch,rpId:location.hostname,userVerification:"preferred",timeout:120000}}).then(function(c){
    var id=c.id;
    return post("passkey/verify",{id:id,clientDataJSON:b64u(c.response.clientDataJSON),authenticatorData:b64u(c.response.authenticatorData),signature:b64u(c.response.signature),challenge:b64u(ch)}).then(function(r){if(r.status===200)return r.json().then(function(j){return j.username});if(r.status===401)return null;throw 0}).catch(function(){var map={};try{map=JSON.parse(ls("g",PKEY)||"{}")}catch(e){}return map[id]||null})
   }).then(function(u){if(!u||!USERS[u]){rec("signin_failure",{how:"passkey"});pm.textContent="That passkey is not registered with this portal on this device. Sign in with your username and password, then add a passkey from your account.";return}
    start(u,rs,"passkey");location.href=safeNext()}).catch(function(e){pm.textContent=(e&&e.name==="NotAllowedError")?"The passkey prompt was cancelled or timed out. You can try again or use your password.":"Passkey sign-in could not finish here. Please use your username and password."})
  })
 })
};

/* ---------- signed-in pages ---------- */
NF.initPage=function(page){
 NF.runsheet().then(function(rs){
  var s=NF.session();
  if(!NF.valid(s,rs)){ls("d",SKEY);location.replace("index.html?reason=expired&next="+encodeURIComponent(location.pathname));return}
  var u=USERS[s.user],layout=NF.layout(rs),root=$("#app");
  document.body.setAttribute("data-layout",layout);
  var inner=(page==="account")?accountHtml(rs,u,layout):statementsHtml(rs,u,layout);
  root.innerHTML=shellFixed(layout,page,u,inner);
  $("#signout").addEventListener("click",NF.signOut);
  if(page==="account")wireAccount(u,layout);else wireStatements(rs,u);
  setInterval(function(){NF.runsheet().then(function(r2){if(!NF.valid(NF.session(),r2)){ls("d",SKEY);location.replace("index.html?reason=expired&next="+encodeURIComponent(location.pathname))}})},15000);
  if(page==="account")loadNotices(rs,layout);
 })
};
function shellFixed(layout,page,u,inner){
 var cur=function(p){return page===p?' aria-current="page"':''},nm=esc(u.name);
 if(layout==="classic")return '<header class="top"><div class="in"><div class="brand">Northfield Member Portal<small>Member '+esc(u.member)+'</small></div><nav class="main" aria-label="Main"><a href="account.html"'+cur("account")+'>My Account</a><a href="statements.html"'+cur("statements")+'>Statements</a><span class="hint">Signed in as '+nm+'</span><button type="button" class="secondary" id="signout">Sign out</button></nav></div></header><main id="main">'+inner+'</main>';
 return '<header class="top"><div class="in"><div class="brand">Northfield Members<small>Hello, '+nm+'</small></div></div></header><main id="main"><div class="split"><aside class="side" aria-label="Portal menu"><a href="account.html"'+cur("account")+'>Home</a><a href="statements.html"'+cur("statements")+'>Documents</a><hr><button type="button" class="secondary" id="signout">Log off</button></aside><div>'+inner+'</div></div></main>';
}
function accountHtml(rs,u,layout){
 var c=layout==="classic";
 return '<h1>'+(c?'My Account':'Your home page')+'</h1>'+
 '<section class="card" aria-labelledby="notes-h"><h2 id="notes-h">'+(c?'Notices':'Updates for you')+'</h2><div id="notices" aria-live="polite">Loading...</div></section>'+
 '<section class="card" aria-labelledby="det-h"><h2 id="det-h">'+(c?'Membership details':'About your membership')+'</h2><table><tbody><tr><th scope="row">Name</th><td>'+esc(u.name)+'</td></tr><tr><th scope="row">Member number</th><td>'+esc(u.member)+'</td></tr><tr><th scope="row">Plan</th><td>Household, quarterly dues $48.00</td></tr></tbody></table></section>'+
 '<section class="card" aria-labelledby="pk-h"><h2 id="pk-h">'+(c?'Passkeys':'Sign-in options')+'</h2><p class="hint">Add a passkey to sign in on this device without typing a password.</p><button type="button" id="addpasskey" class="secondary">'+(c?'Add a passkey':'Set up passkey sign-in')+'</button><p class="hint" id="pkmsg" role="status"></p></section>';
}
function loadNotices(rs,layout){
 fetch("notices.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(all){
  var wk=rs.week||1,list=all.filter(function(n){return n.week<=wk}).sort(function(a,b){return b.week-a.week||(a.id<b.id?-1:1)});
  var box=$("#notices");if(!list.length){box.textContent="No notices.";return}
  box.innerHTML=list.map(function(n){return '<article class="notice" data-notice-id="'+esc(n.id)+'"><h3>'+esc(n.title)+(n.week===wk?'<span class="tag">New</span>':'')+'</h3><div class="date">'+esc(n.date)+'</div><p>'+esc(n.body)+'</p></article>'}).join("")
 }).catch(function(){$("#notices").textContent="Notices could not be loaded right now. Please try again later."})
}
function wireAccount(u){
 $("#addpasskey").addEventListener("click",function(){
  var m=$("#pkmsg");
  if(!window.PublicKeyCredential||!navigator.credentials){m.textContent="This browser or device does not offer passkeys.";return}
  var uname=NF.session().user;
  navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:"Northfield Member Portal (test)",id:location.hostname},user:{id:new TextEncoder().encode(uname),name:uname,displayName:u.name},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{residentKey:"preferred",userVerification:"preferred"},timeout:120000}}).then(function(c){
   var map={};try{map=JSON.parse(ls("g",PKEY)||"{}")}catch(e){}map[c.id]=uname;ls("s",PKEY,JSON.stringify(map));
   post("passkey/register",{username:uname,id:c.id,attestationObject:b64u(c.response.attestationObject),clientDataJSON:b64u(c.response.clientDataJSON)}).catch(function(){});
   m.textContent="Passkey added on this device."
  }).catch(function(){m.textContent="The passkey could not be added. It may have been cancelled."})
 })
}
function months(latest){var out=[];var y=2026,mo=10;for(var i=0;i<6;i++){var k=y+"-"+("0"+mo).slice(-2);if(k<=latest)out.push(k);mo--;if(mo<1){mo=12;y--}}return out}
var MN=["","January","February","March","April","May","June","July","August","September","October","November","December"];
function statementsHtml(rs,u,layout){
 var c=layout==="classic",latest=rs.statement_latest||"2026-10";
 var rows=months(latest).map(function(k,i){var y=k.slice(0,4),m=+k.slice(5);var base="statements/"+u.dir+"/"+k;
  return '<tr><td>'+MN[m]+' '+y+(i===0?(c?' (latest)':' (most recent)'):'')+'</td><td><a class="btn secondary" href="'+base+'.pdf" data-pdf="'+base+'.pdf" data-pdf-mode="download" data-dl="'+u.dir+'-'+k+'.pdf">'+(c?'Download PDF':'Get PDF')+'</a> <a href="'+base+'.html">'+(c?'View online':'Read here')+'</a></td></tr>'}).join("");
 return '<h1>'+(c?'Statements':'Your documents')+'</h1><section class="card"><h2>'+(c?'Monthly statements':'Account statements')+'</h2><p class="hint">Specimen statements for the test portal. They carry no real figures.</p><table><thead><tr><th scope="col">'+(c?'Period':'Month')+'</th><th scope="col">'+(c?'Actions':'Options')+'</th></tr></thead><tbody>'+rows+'</tbody></table><p class="msg" id="dlmsg" role="status" hidden></p></section>';
}
function wireStatements(rs,u){
 document.querySelectorAll("a[data-dl]").forEach(function(a){a.addEventListener("click",function(e){
  e.preventDefault();var m=$("#dlmsg");
  NF.runsheet().then(function(r2){if(!NF.valid(NF.session(),r2)){location.replace("index.html?reason=expired&next="+encodeURIComponent(location.pathname));return}
   var dl=a.getAttribute("data-dl");rec("statement_download",{doc:dl});
   PdfOpen.open(a.getAttribute("data-pdf"),{download:dl}).then(function(){m.textContent="Downloaded "+dl+".";m.className="msg ok";m.hidden=false}).catch(function(){m.textContent="The statement could not be downloaded. Please try again.";m.className="msg";m.hidden=false})})})})
}
})();
