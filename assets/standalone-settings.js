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

