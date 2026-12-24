/* 4DPA polish layer: arrow nudge, hanging quotes fallback, gentle card tilt */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wrap trailing arrows in buttons/links so they can nudge on hover
  document.querySelectorAll('a,button').forEach(function(el){
    if(el.querySelector('.ar'))return;
    var n=el.lastChild; if(!n||n.nodeType!==3)return;
    var m=n.textContent.match(/^([\s\S]*?)\s*(→|↓|↗)\s*$/); if(!m)return;
    n.textContent=m[1]+' '; var s=document.createElement('span'); s.className='ar'; s.setAttribute('aria-hidden','true'); s.textContent=m[2]; el.appendChild(s);
  });
  // Hanging quote marks where the browser can't do it natively
  if(!(window.CSS&&CSS.supports&&CSS.supports('hanging-punctuation','first'))){
    document.querySelectorAll('blockquote,.quote').forEach(function(q){
      var w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT,{acceptNode:function(t){return t.textContent.trim()?1:3}});
      var t=w.nextNode(); if(!t)return;
      var m=t.textContent.match(/^(\s*)([“"‘'])/); if(!m)return;
      var s=document.createElement('span'); s.className='hq'; s.textContent=m[2];
      t.textContent=t.textContent.slice(m[0].length); t.parentNode.insertBefore(s,t);
    });
  }
  // Gentle tilt on program and offer cards (mouse only)
  if(reduce||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  document.querySelectorAll('[data-tilt],.pc,.em-c,.ev,.t4,.rs,.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.classList.add('tilt-on'); c.style.transform='perspective(900px) rotateX('+(-y*3).toFixed(2)+'deg) rotateY('+(x*3).toFixed(2)+'deg) translateY(-3px)';
    });
    c.addEventListener('pointerleave',function(){c.style.transform='';});
  });
})();
