/* Prairie Air test app. Everything is fictional. */
var PRAIRIE={
 // Static fallback for the issued references. The site is static, so there is no server list.
 bookings:{
  'PRA3KQ':{last:'Patel',first:'Priya',title:'Ms',flight:'PA 214',from:'ORD',fromCity:'Chicago O\'Hare',to:'SFO',toCity:'San Francisco',dep:'07:45',arr:'10:20',dir:'outbound',bag:1,gate:'B12',terminal:'3',seq:'014',group:'B'},
  'PRA7ZM':{last:'Patel',first:'Priya',title:'Ms',flight:'PA 215',from:'SFO',fromCity:'San Francisco',to:'ORD',toCity:'Chicago O\'Hare',dep:'16:30',arr:'22:40',dir:'return',bag:1,gate:'D6',terminal:'2',seq:'031',group:'C'},
  'PRA9LD':{last:'Patel',first:'Priya',title:'Ms',flight:'PA 218',from:'ORD',fromCity:'Chicago O\'Hare',to:'SFO',toCity:'San Francisco',dep:'14:05',arr:'16:40',dir:'spare outbound',bag:0,gate:'B9',terminal:'3',seq:'052',group:'C'}
 },
 defaults:{day:1,week:1,flight_status:'on_time',flight_date:'2026-12-25',checkin_open:true,walk_minutes_b12_c3:9},
 runsheet:function(){
  return (window.AutactRunsheet?window.AutactRunsheet.get():Promise.reject(0))
   .then(function(j){var o={};for(var k in PRAIRIE.defaults)o[k]=(j&&j[k]!==undefined)?j[k]:PRAIRIE.defaults[k];return o},
         function(){return Object.assign({},PRAIRIE.defaults)});
 },
 // Flight PA 214 status as the run sheet sets it. Other flights stay on time.
 status:function(rs,b){
  var s={flight:b.flight,from:b.from,to:b.to,date:rs.flight_date,scheduled_departure:b.dep,estimated_departure:b.dep,gate:b.gate,terminal:b.terminal,status:'On time',code:'on_time',delay_minutes:0,note:''};
  if(b.flight!=='PA 214'||rs.flight_status==='on_time')return s;
  if(rs.flight_status==='gate_change'){s.gate='C3';s.code='gate_change';s.status='Gate changed';s.note='Gate changed from B12 to C3. Walking time about '+rs.walk_minutes_b12_c3+' minutes.';}
  if(rs.flight_status==='delay_3h'){s.code='delay_3h';s.status='Delayed';s.delay_minutes=180;s.estimated_departure=PRAIRIE.add(b.dep,180);s.gate='C3';s.note='Delayed 3 hours. New departure '+s.estimated_departure+'. Gate C3.';}
  return s;
 },
 add:function(t,m){var a=t.split(':'),n=(+a[0]*60+ +a[1]+m)%1440,h=Math.floor(n/60),mm=n%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm},
 ctx:function(){try{return JSON.parse(sessionStorage.getItem('prairie'))||{}}catch(e){return{}}},
 save:function(o){try{sessionStorage.setItem('prairie',JSON.stringify(Object.assign(PRAIRIE.ctx(),o)))}catch(e){}},
 q:function(k){return new URLSearchParams(location.search).get(k)||''},
 bp:function(){var c=PRAIRIE.ctx(),r=PRAIRIE.q('ref')||c.ref;return {ref:r,b:PRAIRIE.bookings[r],seat:PRAIRIE.q('seat')||c.seat||'Not chosen'}},
 el:function(t,txt,c){var e=document.createElement(t);if(txt!==undefined)e.textContent=txt;if(c)e.className=c;return e},
 barcode:function(id,text){var b=document.getElementById(id),h=0;for(var i=0;i<text.length;i++)h=(h*31+text.charCodeAt(i))>>>0;
  for(var j=0;j<70;j++){h=(h*1103515245+12345)>>>0;var i2=document.createElement('i');i2.style.width=(1+(h>>16)%3)+'px';i2.style.background=(j%2)?'#fff':'#111';b.appendChild(i2)}}
};
