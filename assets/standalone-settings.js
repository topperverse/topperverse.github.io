/* Display preferences for standalone crosswords. Cube views are deliberately excluded. */
(()=>{
 'use strict';
 const root=document.documentElement;
 const row=document.querySelector('.ui-action-dock:not(.ui-cube-dock) .unified-actions')||document.querySelector('#compactToolOptions .unified-actions');
 const print=row?.querySelector('button.ui-print');
 if(!document.querySelector('.crossword')||document.querySelector('#cubeMenu,.ui-cube-dock')||!row||!print||row.dataset.standaloneSettings)return;
 row.dataset.standaloneSettings='true';
 const storageKey='cof-standalone-coloured-blocks';
 const media=window.matchMedia('(max-width:860px)');
 let coloured=true;
 try{coloured=localStorage.getItem(storageKey)!=='off';}catch{}
 const style=document.createElement('style');
 style.textContent=`
 html.cof-monochrome-blocks .crossword .block-red,
 html.cof-monochrome-blocks .crossword .block-blue,
 html.cof-monochrome-blocks .crossword .block-yellow{background:var(--ink,#050505)!important}
 .unified-actions .cof-more>summary{background:#dedede!important}
 .cof-more>.ui-submenu{left:auto;right:0;min-width:230px}
 .unified-actions .cof-colour-toggle,.unified-actions .cof-awake-toggle{justify-content:space-between!important;gap:14px!important}
 .unified-actions .ui-action.cof-awake-toggle[aria-pressed]{background:#fff!important}
 .cof-colour-state{display:inline-block;min-width:34px;padding:3px 5px;border:2px solid currentColor;font:inherit;line-height:1;text-align:center}
 .cof-colour-toggle[aria-checked="true"] .cof-colour-state,.cof-awake-toggle[aria-pressed="true"] .cof-colour-state{background:var(--yellow,#ffd900);color:var(--ink,#050505)}
 @media screen and (max-width:860px){.unified-actions>.cof-colour-toggle{grid-column:1/-1;width:100%}}
 @media print{.cof-more,.cof-colour-toggle{display:none!important}}
 `;
 style.textContent += "/* Larger touch screens: retain the phone structure on unfolded, compact touch screens. */\n@media screen and (pointer:coarse) and (min-width:600px) and (max-width:760px) and (min-height:600px){\n main{width:min(100%,calc(100dvh - 350px))!important;margin:0 auto!important;padding-left:20px!important;padding-right:20px!important}\n .topbar{width:100%!important;max-width:none!important}\n .selected-clue{width:100%!important;max-width:none!important;height:76px!important;min-height:76px!important}\n .crossword{width:min(100%,calc(100dvh - 390px))!important;height:auto!important}\n .mobile-keyboard{max-width:640px!important;width:100%!important}\n .mobile-keyboard button{height:44px!important;min-height:44px!important}\n .mobile-keyboard-nav{display:none!important}\n}\n/* iPad: aligned grid/keyboard column, with independent Across and Down columns. */\n@media screen and (pointer:coarse) and (min-width:761px) and (max-width:1400px) and (min-height:600px){\n html,body{height:auto!important;min-height:100dvh;overflow:auto!important}\n main{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-rows:auto auto auto auto!important;column-gap:26px!important;row-gap:12px!important;width:calc(100% - 40px)!important;max-width:1180px!important;height:auto!important;margin:0 auto!important;padding:18px 0!important;overflow:visible!important}\n .topbar,.ui-action-dock{grid-column:1/-1!important;margin:0!important;width:100%!important}\n .topbar{grid-row:1!important}.ui-action-dock{grid-row:2!important}\n .layout{display:contents!important}\n .grid-wrap{grid-column:1!important;grid-row:3!important;width:100%!important;height:auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;gap:8px!important}\n .selected-clue{width:100%!important;height:auto!important;min-height:72px!important;margin:0!important;padding:12px 14px!important}\n .crossword{width:100%!important;max-width:none!important;height:auto!important;aspect-ratio:1!important;flex:none!important}\n .grid-wrap>.hint,.grid-wrap>.status{display:none!important}\n .clues{grid-column:2!important;grid-row:3 / 5!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:16px!important;align-content:start!important;position:static!important;height:calc(min(1180px,100vw - 40px)/2 + 225px)!important;min-height:400px!important;max-height:none!important;overflow:auto!important;padding:0 2px!important;width:100%!important;border:0!important}\n .ui-sticky-clue-headings{display:grid!important;grid-template-columns:1fr 1fr!important;gap:16px!important;padding-top:0!important}.ui-original-clue-heading,.mobile-clue-header{display:none!important}\n .mobile-keyboard{grid-column:1!important;grid-row:4!important;display:flex!important;flex-direction:column!important;position:static!important;transform:none!important;width:100%!important;max-width:none!important;height:auto!important;align-self:start!important;margin:0!important;padding-top:8px!important;gap:5px!important;border-top:2px solid var(--ink)!important}\n .mobile-keyboard-row{display:flex;justify-content:center;gap:4px}\n .mobile-keyboard button{height:42px;min-height:42px;padding:0;flex:1;min-width:0;font-family:var(--mono);font-size:18px;background:#fff;border-width:2px}\n .mobile-keyboard .key-direction,.mobile-keyboard .key-delete{flex:1.5;font-size:13px}\n .mobile-keyboard-nav{display:none!important}\n}\n\r\n";
 document.head.append(style);
 // Preserve the existing wake-lock handler and mirror its state in the compact badge.
 const awake=row.querySelector('.ui-awake');
 if(awake){
  awake.classList.add('cof-awake-toggle');awake.setAttribute('aria-label','Keep screen awake');
  const awakeLabel=document.createElement('span');awakeLabel.textContent='Keep screen awake';
  const awakeState=document.createElement('span');awakeState.className='cof-colour-state';awakeState.setAttribute('aria-hidden','true');
  function syncAwakeBadge(){
   if(awake.childNodes.length!==2||awake.firstChild!==awakeLabel||awake.lastChild!==awakeState)awake.replaceChildren(awakeLabel,awakeState);
   const text=awake.getAttribute('aria-pressed')==='true'?'On':'Off';
   if(awakeState.textContent!==text)awakeState.textContent=text;
  }
  new MutationObserver(syncAwakeBadge).observe(awake,{attributes:true,attributeFilter:['aria-pressed'],childList:true,subtree:true});
  syncAwakeBadge();
 }
 const more=document.createElement('details');more.className='ui-group cof-more';
 const summary=document.createElement('summary');summary.className='ui-action';
 const label=document.createElement('span');label.textContent='More';
 const arrow=document.createElement('span');arrow.className='ui-chevron';arrow.setAttribute('aria-hidden','true');summary.append(label,arrow);
 const menu=document.createElement('div');menu.className='ui-submenu';more.append(summary,menu);
 print.replaceWith(more);menu.append(print);
 print.addEventListener('click',()=>{more.open=false;});
 const toggle=document.createElement('button');toggle.type='button';toggle.className='ui-action cof-colour-toggle';
 toggle.setAttribute('role','switch');
 const toggleLabel=document.createElement('span');toggleLabel.textContent='Coloured blocks';
 const state=document.createElement('span');state.className='cof-colour-state';state.setAttribute('aria-hidden','true');toggle.append(toggleLabel,state);
 toggle.title='Show coloured blocked squares, or make all blocked squares black.';
 function apply(){
  root.classList.toggle('cof-monochrome-blocks',!coloured);
  toggle.setAttribute('aria-checked',String(coloured));toggle.setAttribute('aria-label','Coloured blocks');state.textContent=coloured?'On':'Off';
 }
 toggle.addEventListener('click',event=>{event.stopPropagation();coloured=!coloured;try{localStorage.setItem(storageKey,coloured?'on':'off');}catch{}apply();});
 function place(){
  more.open=false;more.hidden=media.matches;
  if(media.matches){
   // Keep Print in its previous mobile position; the display switch is always last.
   row.insertBefore(print,more.nextSibling);row.append(toggle);
  }else{menu.append(print,toggle);}
 }
 more.addEventListener('toggle',()=>{if(more.open)for(const other of row.querySelectorAll('details.ui-group'))if(other!==more)other.open=false;});
 row.addEventListener('toggle',event=>{if(event.target!==more&&event.target instanceof HTMLDetailsElement&&event.target.open)more.open=false;},true);
 document.addEventListener('pointerdown',event=>{if(!more.contains(event.target))more.open=false;});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&more.open){more.open=false;summary.focus({preventScroll:true});}});
 window.addEventListener('storage',event=>{if(event.key===storageKey||event.key===null){try{coloured=localStorage.getItem(storageKey)!=='off';}catch{coloured=true;}apply();}});
 media.addEventListener('change',place);apply();place();
})();

