(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  // menu
  var mb=$('.menu-btn'),nav=$('#nav');
  if(mb)mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')});
  // header
  var hdr=$('.hdr'),solidAlways=!$('.hero');
  function hs(){hdr.classList.toggle('solid',solidAlways||scrollY>30)}hs();addEventListener('scroll',hs,{passive:true});
  // reveals (cards, notes, highlighter)
  var els=$$('.rv,.sn,.mark.draw');
  if(reduce||!('IntersectionObserver' in window))els.forEach(function(e){e.classList.add('in')});
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px 15% 0px'});els.forEach(function(e){io.observe(e)})}
  // safety: never leave content hidden
  setTimeout(function(){els.forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight)e.classList.add('in')})},1200);
  // toast
  function toast(m){var t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},3200)}
  window.hsmbToast=toast;
  $$('[data-buy]').forEach(function(b){b.addEventListener('click',function(e){if(!/(^|\.)homeschoolmombaddie\.com$/.test(location.hostname)){e.preventDefault();toast('Checkout opens at launch.')}})});
  $$('[data-book]').forEach(function(b){b.addEventListener('click',function(e){if(!/(^|\.)homeschoolmombaddie\.com$/.test(location.hostname)){e.preventDefault();toast('Online booking opens at launch.')}})});
  // states
  var ST='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
  $$('select[name=state]').forEach(function(s){ST.forEach(function(c){var o=document.createElement('option');o.textContent=c;s.appendChild(o)})});
  // CRM: each form posts to its GoHighLevel inbound-webhook workflow
  var HOOKS={guide:'https://services.leadconnectorhq.com/hooks/5TwJqPJg8s3OWfD2iwHK/webhook-trigger/f5d0e402-2e8d-59b3-a521-3b312f8b5e7f',contact:'https://services.leadconnectorhq.com/hooks/5TwJqPJg8s3OWfD2iwHK/webhook-trigger/4ae445ab-ac2e-54fa-b4ed-84229db94a74'};
  window.hsmbSend=function(f){
    var url=HOOKS[f.getAttribute('data-form')];if(!url){f.classList.add('sent');return}
    var d={form:f.getAttribute('data-form'),page:location.href,submitted_at:new Date().toISOString()};
    $$('input,select,textarea',f).forEach(function(i){if(!i.name)return;d[i.name]=i.type==='checkbox'?(i.checked?'yes':'no'):i.value.trim()});
    $$('.consent',f).forEach(function(c){var i=$('input',c);d[i.name==='email_ok'?'consent_text':i.name+'_text']=c.textContent.replace(/\s+/g,' ').trim()});
    var b=$('button[type=submit]',f);if(b)b.disabled=true;
    fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;f.classList.add('sent')}).catch(function(){if(b)b.disabled=false;toast('Something went wrong. Please try again or email info@homeschoolmombaddie.com.')});
  };
  // forms (connected to Tia's CRM before launch)
  $$('form.js-form').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var bad=$$('[required]',f).filter(function(i){return i.type==='checkbox'?!i.checked:!i.value.trim()||(i.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value))});
      $$('[aria-invalid]',f).forEach(function(i){i.removeAttribute('aria-invalid')});
      if(bad.length){bad.forEach(function(i){i.setAttribute('aria-invalid','true')});bad[0].focus();toast('Please fill in the highlighted fields.');return}
      if(window.hsmbSend)window.hsmbSend(f);else f.classList.add('sent');
    });
  });
  // hero video toggle + gentle parallax
  var v=$('.hero video'),vt=$('.vid-toggle');
  if(v&&reduce){v.removeAttribute('autoplay');v.pause()}
  if(vt&&v){vt.addEventListener('click',function(){if(v.paused){v.play();vt.setAttribute('aria-label','Pause background video');vt.innerHTML='<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg>'}else{v.pause();vt.setAttribute('aria-label','Play background video');vt.innerHTML='<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11l9-5.5z"/></svg>'}})}
  // pencil travels the dotted path as the journey section scrolls by
  var path=$('.pencil-path path'),pen=$('.pencil'),jr=$('.journey'),svg=$('.pencil-path');
  var tick=false;
  function frame(){
    tick=false;var h=innerHeight;
    if(v&&!reduce){var hr=v.parentNode.getBoundingClientRect();if(hr.bottom>0){var p=Math.min(1,Math.max(0,-hr.top/hr.height));v.style.transform='translateY('+(p*70).toFixed(1)+'px) scale('+(1.04+p*.05).toFixed(3)+')'}}
    if(path&&pen&&!reduce&&svg.getBoundingClientRect().width>0){
      var r=jr.getBoundingClientRect();var t=Math.min(1,Math.max(0,(h*.85-r.top)/(h*.7)));
      var L=path.getTotalLength(),pt=path.getPointAtLength(L*t),sb=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;
      var x=pt.x*sb.width/vb.width,y=pt.y*sb.height/vb.height;
      pen.style.transform='translate('+(x-14).toFixed(1)+'px,'+(y-21).toFixed(1)+'px)';
      path.style.strokeDashoffset='0';path.parentNode.style.clipPath='inset(0 '+((1-t)*100).toFixed(1)+'% 0 0)';
    }
  }
  function onS(){if(!tick){tick=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);frame();
})();
