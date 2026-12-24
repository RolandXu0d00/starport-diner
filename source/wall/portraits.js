(function(){const R=KitchenRules,I=icon; const wrap=(cls,svg)=>'<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 80 80">'+svg+'</svg>';
  const badge=wrap('emblem', '<g stroke="#172444" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><circle cx="40" cy="41" r="27" fill="#ffad48"/><path d="M15 40h50Q62 67 40 67T15 40" fill="#ee6345"/><path d="M20 45Q40 51 60 45" fill="none" stroke="#fff2ba" stroke-width="5"/><path d="M25 37Q24 24 35 25Q45 17 49 27Q59 25 59 37" fill="#fffae5"/><ellipse cx="40" cy="42" rx="36" ry="9" fill="none" transform="rotate(-21 40 42)" stroke="#ffda79" stroke-width="4"/></g><path d="m59 4 2.5 8L69 15l-7.5 2L59 26l-2-9-8-2 8-3Z" fill="#fff5b4"/>');
  const portrait=k=>{
    const [d,l,m]=({fog:['#7155ad','#bf9bec','#ebdcff'],tide:['#227d98','#67cabe','#bbf9e1'],crew:['#9f4f33','#ff8b59','#ffdc94'],sun:['#b14f47','#ff9067','#ffdf94']})[k]||['#a56830','#ffb956','#ffffbc'];
    return wrap('portrait','<path fill="'+m+'" d="M5 38Q7 6 42 5t33 36q1 35-35 35T5 38"/><g stroke="#2f3453" stroke-width="3.2" stroke-linejoin="round"><path d="M16 73v-9q0-14 24-14t24 14v9" fill="'+d+'"/><rect x="9" y="34" width="62" height="17" rx="6" fill="'+l+'"/><rect x="14" y="20" width="52" height="39" rx="14" fill="#fff6da"/><rect x="20" y="30" width="40" height="22" rx="9" fill="#2d4057"/><path d="M14 30Q14 8 39 8t27 22L39 26Z" fill="'+l+'"/><path d="M23 56Q43 63 57 55l4 7q-20 10-38 1Z" fill="'+l+'"/></g><path fill="#faffdd" d="M29 36h5v10h-5zm17 0h5v10h-5z"/><path stroke="#ff9083" stroke-width="3" d="M23 46h5m24 0h5"/><path fill="#fff4ba" d="m40 11 2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"/>');
  };
  document.querySelector('.brand').innerHTML=badge+'<strong>星港食堂</strong>';
  document.querySelectorAll('.tool').forEach(b=>b.title=b.getAttribute('aria-label'));
  const diceIcon=wrap('die','<g transform="rotate(-13 40 40)" stroke="#352e4d" stroke-width="4"><rect fill="#9788cb" x="11" y="14" width="58" height="57" rx="13"/><rect fill="#fff3cb" x="11" y="8" width="58" height="54" rx="13"/></g><g fill="#633783"><circle cx="24" cy="26" r="6"/><circle cx="40" cy="36" r="6"/><circle cx="56" cy="46" r="6"/></g>');
  const planet=(k,name,s)=>{
    const locked=k==='sun'?!s.firstShop:k==='tide'?!s.fog:false;
    const here=(s.planet||'home')===k;
    return '<button data-do="chart-'+k+'" '+(here?'aria-current="location" ':'')+'class="star '+k+(locked?' locked':'')+(s[k]?' lit':'')+'" aria-label="'+name+(locked?'，未通航':s[k]?'，已点亮':'')+'"><i>'+(k==='home'?I('home'):'')+(locked?I('lock'):s[k]?I('litstar'):'')+'</i>'+name+'</button>';
  };
  const chart=s=>['home','fog','tide','sun'].map((k,i)=>planet(k,['母港','雾星','潮星','暖星'][i],s)).join('<i class="track"></i>')+'<span class="counter"><b>'+R.stars(s)+'</b>/3</span>';
window.CafeArt={portrait,chart,diceIcon};})();
