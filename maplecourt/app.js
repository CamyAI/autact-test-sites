/* Maple Court Rentals test app: plain JS. Form state lives in this browser tab only (sessionStorage).
   Files are never read or sent: only the chosen file name is kept. */
(function(){
  var KEY='maplecourt.state.v1', state={};
  try{state=JSON.parse(sessionStorage.getItem(KEY)||'{}')}catch(e){state={}}
  function save(){try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
  var form=document.getElementById('appform');
  window.MC={state:state,save:save};
  if(!form)return;
  var fields=[].slice.call(form.querySelectorAll('input,select,textarea'));
  // restore
  fields.forEach(function(el){
    if(el.type==='file'){var n=state['file:'+el.name];if(n)showFile(el,n);return}
    if(!(el.name in state))return;
    if(el.type==='radio')el.checked=(state[el.name]===el.value);
    else if(el.type==='checkbox')el.checked=!!state[el.name];
    else el.value=state[el.name];
  });
  function showFile(el,n){var o=document.getElementById(el.id+'-name');if(o)o.textContent='Chosen file: '+n}
  function capture(){
    fields.forEach(function(el){
      if(el.type==='file'){if(el.files&&el.files[0]){state['file:'+el.name]=el.files[0].name;showFile(el,el.files[0].name)}return}
      if(el.type==='radio'){if(el.checked)state[el.name]=el.value;return}
      if(el.type==='checkbox'){state[el.name]=el.checked;return}
      state[el.name]=el.value;
    });save();
  }
  // conditional sections
  function applyCond(){
    [].forEach.call(form.querySelectorAll('[data-show-if]'),function(box){
      var p=box.getAttribute('data-show-if').split('='),sel=form.querySelector('input[name="'+p[0]+'"]:checked');
      var on=!!sel&&sel.value===p[1];
      box.hidden=!on;
      [].forEach.call(box.querySelectorAll('input,select,textarea'),function(i){
        i.disabled=!on;
        if(on&&i.hasAttribute('data-req'))i.required=true;else i.required=false;
      });
    });
  }
  form.addEventListener('change',function(){capture();applyCond()});
  form.addEventListener('input',capture);
  applyCond();
  // validation
  var sum=document.getElementById('errsum');
  function validate(){
    var bad=[];
    [].forEach.call(form.querySelectorAll('.err'),function(e){e.remove()});
    fields.forEach(function(el){
      if(el.disabled)return;
      var msg='';
      if(el.type==='file'){if(el.required&&!(el.files&&el.files[0])&&!state['file:'+el.name])msg='Choose a file.'}
      else if(el.type==='radio'){if(el.required&&!form.querySelector('input[name="'+el.name+'"]:checked')&&el.dataset.seen!=='1'){msg='Choose one.';[].forEach.call(form.querySelectorAll('input[name="'+el.name+'"]'),function(r){r.dataset.seen='1'})}}
      else if(el.type==='checkbox'){if(el.required&&!el.checked)msg='This box must be ticked.'}
      else if(el.required&&!el.value.trim())msg='This field is required.';
      else if(el.value&&!el.checkValidity())msg='Check this value.';
      if(msg){var d=document.createElement('div');d.className='err';d.id=el.id+'-err';d.textContent=msg;el.setAttribute('aria-describedby',d.id);el.setAttribute('aria-invalid','true');
        (el.closest('fieldset')&&el.type==='radio'?el.closest('fieldset'):el.parentNode).appendChild(d);bad.push(el)}
      else el.removeAttribute('aria-invalid');
    });
    fields.forEach(function(el){delete el.dataset.seen});
    if(sum){if(bad.length){sum.hidden=false;sum.textContent='Please fix '+bad.length+' field'+(bad.length>1?'s':'')+' below.';sum.setAttribute('tabindex','-1');sum.focus()}else sum.hidden=true}
    if(bad.length)bad[0].focus();
    return !bad.length;
  }
  var next=form.getAttribute('data-next');
  form.addEventListener('submit',function(ev){
    ev.preventDefault();capture();
    if(!validate())return;
    if(next){location.href=next;return}
    if(typeof window.MC.finalSubmit==='function')window.MC.finalSubmit(form);
  });
  var clear=document.querySelector('[data-clear]');
})();
