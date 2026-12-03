(function(scope){
 'use strict';
 const SITE=['SCORN FLY IN SPY ACT','CLASSIFY NON-CRYPT','SPIN FALCONRY CYST','SLY SYNOPTIC FRANC','CANNY FOSSIL CRYPT'];
 const SETTER=['HER ARTY PROP','HAPPY TERROR','HER PRO PARTY','PARRY THE PRO','THY RARE PROP','PR PARTY HERO','PREP THY ROAR','HE TRY PRO RAP'];
 const DELAY=3000,DURATION=500;
 function titleCase(phrase){let index=0;return phrase.toLowerCase().replace(/[a-z]+/g,word=>{const first=index++===0;return word==='pr'?'PR':word==='the'&&!first?'the':word[0].toUpperCase()+word.slice(1);});}
 function letters(phrase){return [...phrase].filter(c=>/[a-z]/i.test(c)).map(c=>c.toUpperCase());}
 function permutation(source,target){
  const available=new Map();[...source].forEach((char,index)=>{if(/[a-z]/i.test(char)){const key=char.toUpperCase();if(!available.has(key))available.set(key,[]);available.get(key).push(index);}});
  const result=[];[...target].forEach((char,targetIndex)=>{if(!/[a-z]/i.test(char))return;const queue=available.get(char.toUpperCase());if(!queue?.length)throw Error('Anagram letter mismatch');result.push({sourceIndex:queue.shift(),targetIndex,char});});
  if([...available.values()].some(q=>q.length))throw Error('Unused anagram letters');return result;
 }
 function nextAnagram(list,key,storage){
  let previous;try{previous=storage?.getItem(key);}catch(_){}
  const last=list.indexOf(previous),index=last<0?Math.floor(Math.random()*list.length):(last+1)%list.length;
  try{storage?.setItem(key,list[index]);}catch(_){}
  return list[index];
 }
 function cycleStorage(){try{const storage=scope.localStorage;const key='cryptic-name-intro-probe';storage.setItem(key,'1');storage.removeItem(key);return storage;}catch(_){try{return scope.sessionStorage;}catch(_){return null;}}}
 const api={SITE,SETTER,titleCase,letters,permutation,nextAnagram,DELAY,DURATION};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(!scope.document)return;
 const document=scope.document,storage=cycleStorage(),chosen={site:titleCase(nextAnagram(SITE,'cryptic-name-intro-site-last',storage)),setter:titleCase(nextAnagram(SETTER,'cryptic-name-intro-setter-last',storage))};
 const states=[],pendingSetters=[],setterStates=[];let phase='waiting',timer;
 const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
 function positions(text,font,tracking){context.font=font;return [...text].map((char,index)=>({char,x:context.measureText(text.slice(0,index)).width+index*tracking,width:context.measureText(char).width}));}
 function layout(state){
  if(!state.root.isConnected)return;
  const style=getComputedStyle(state.root),font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily,tracking=parseFloat(style.letterSpacing)||0;
  const target=positions(state.destination,font,tracking),source=positions(state.source,font,tracking);
  const width=state.root.getBoundingClientRect().width;
  if(!width)return;
  const lastSource=source.at(-1),lastTarget=target.at(-1),sourceWidth=lastSource.x+lastSource.width,targetWidth=lastTarget.x+lastTarget.width;
  const sourceScale=width/sourceWidth,targetScale=width/targetWidth;
  for(const letter of state.moving){const from=source[letter.match.sourceIndex],to=target[letter.match.targetIndex];letter.from=(from.x+from.width/2)*sourceScale-from.width/2;letter.to=(to.x+to.width/2)*targetScale-to.width/2;letter.node.style.transform='translateX('+letter.from+'px)';}
  for(const mark of state.sourceMarks){const pos=source[mark.index];mark.node.style.transform='translateX('+pos.x*sourceScale+'px)';}
  for(const mark of state.targetMarks){const pos=target[mark.index];mark.node.style.transform='translateX('+pos.x*targetScale+'px)';}
 }
 function glyph(text,layer){const span=document.createElement('span');span.className='name-intro-glyph';span.textContent=text;layer.appendChild(span);return span;}
 function prepare(root,canonical,source,destination){
  const ghost=document.createElement('span'),layer=document.createElement('span');
  ghost.className='name-intro-original';ghost.textContent=canonical;
  layer.className='name-intro-layer';layer.setAttribute('aria-hidden','true');
  root.replaceChildren(ghost,layer);
  const state={root,canonical,source,destination,moving:[],sourceMarks:[],targetMarks:[]};
  for(const match of permutation(source,destination))state.moving.push({match,node:glyph(source[match.sourceIndex],layer)});
  [...source].forEach((char,index)=>{if(!/[a-z\s]/i.test(char))state.sourceMarks.push({index,node:glyph(char,layer)});});
  [...destination].forEach((char,index)=>{if(!/[a-z\s]/i.test(char)){const node=glyph(char,layer);node.style.opacity='0';state.targetMarks.push({index,node});}});
  layout(state);root.dataset.introReady='true';return state;
 }
 for(const root of document.querySelectorAll('[data-name-anagram]')){
  const canonical=root.textContent;
  if(root.dataset.nameAnagram==='setter'){pendingSetters.push({root,canonical});root.dataset.introReady='true';}
  else states.push(prepare(root,canonical,canonical,chosen.site));
 }
 function restoreGroup(group){for(const state of group)if(state.root.isConnected)state.root.replaceWith(document.createTextNode(state.canonical));}
 function restore(){phase='complete';restoreGroup(states);restoreGroup(pendingSetters);}
 async function animateGroup(group,stage){
  const setter=stage==='setter-out'||stage==='setter-return',scale=stage==='setter-out'?2:stage==='setter-return'?.5:1;
  if(scope.matchMedia('(prefers-reduced-motion: reduce)').matches){if(setter)for(const state of group){const size=parseFloat(getComputedStyle(state.root).fontSize);state.root.style.fontSize=size*scale+'px';state.root.style.lineHeight='normal';}return;}
  const animations=[];
  for(const state of group){layout(state);
   if(setter){const style=getComputedStyle(state.root),size=parseFloat(style.fontSize),height=parseFloat(style.lineHeight)||size*1.2;animations.push(state.root.animate([{fontSize:size+'px',lineHeight:height+'px'},{fontSize:size*scale+'px',lineHeight:height*scale+'px'}],{duration:DURATION,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished);}
   for(const letter of state.moving){const a=letter.node.animate([{transform:'translateX('+letter.from+'px)'},{transform:'translateX('+letter.to*scale+'px)'}],{duration:DURATION,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});animations.push(a.finished);}
   for(const mark of state.sourceMarks)animations.push(mark.node.animate([{opacity:1},{opacity:0}],{duration:DURATION,fill:'forwards'}).finished);
   for(const mark of state.targetMarks)animations.push(mark.node.animate([{opacity:0},{opacity:1}],{duration:DURATION,fill:'forwards'}).finished);
  }
  setTimeout(()=>{if(phase===stage)for(const state of group)for(const letter of state.moving)letter.node.textContent=letter.match.char;},DURATION/2);
  await Promise.allSettled(animations);
 }
 async function returnSetter(){
  if(phase!=='setter-waiting')return;phase='setter-return';
  await animateGroup(setterStates,'setter-return');if(phase==='complete')return;
  restoreGroup(pendingSetters);phase='complete';
 }
 async function titleOut(){
  if(phase!=='waiting')return;phase='title-out';
  await animateGroup(states,'title-out');if(phase==='complete')return;
  for(let i=0;i<states.length;i++){const s=states[i];states[i]=prepare(s.root,s.canonical,chosen.site,s.canonical);}
  phase='waiting';timer=setTimeout(start,DELAY);
 }
 async function start(){
  if(phase!=='waiting')return;phase='animating';
  await animateGroup(states,'animating');if(phase==='complete')return;
  restoreGroup(states);phase='setter-out';
  const outward=pendingSetters.filter(s=>s.root.isConnected).map(s=>prepare(s.root,s.canonical,s.canonical,chosen.setter));
  await animateGroup(outward,'setter-out');if(phase==='complete')return;
  for(const state of pendingSetters)if(state.root.isConnected)setterStates.push(prepare(state.root,state.canonical,chosen.setter,state.canonical));
  phase='setter-waiting';timer=setTimeout(returnSetter,3000);
 }
 function schedule(){timer=setTimeout(titleOut,1000);}
 if(document.readyState==='complete')schedule();else scope.addEventListener('load',schedule,{once:true});
 document.fonts?.ready.then(()=>{if(phase==='waiting')states.forEach(layout);});
 scope.addEventListener('resize',()=>{if(phase==='waiting')states.forEach(layout);else if(phase==='setter-waiting')setterStates.forEach(layout);else if(phase!=='complete')restore();});
 scope.nameAnagramIntro={chosen,get phase(){return phase;},start,restore,delay:DELAY,duration:DURATION};
})(typeof window==='undefined'?globalThis:window);
