/* Shared indicator-hint presentation for standalone puzzles and cubes. */
(()=>{
 const body=document.getElementById('hintBody');
 if(!body)return;
 const style=document.createElement('style');
 style.textContent='#hintBody .indicator-hint-list{margin:0;padding-left:1.25em;white-space:normal;font:inherit}#hintBody .indicator-hint-list li{margin:0 0 .75em;font:inherit}#hintBody .indicator-hint-list li:last-child{margin-bottom:0}#hintBody .indicator-hint-list strong{font-weight:700}';
 document.head.append(style);
 function render(){
  if(body.querySelector('.indicator-hint-list'))return;
  const paragraphs=body.textContent.trim().split(/\n\s*\n/);
  const entries=paragraphs.map(text=>text.match(/^(.+?) indicator — (“[\s\S]*”): ([\s\S]+)$/));
  if(!entries.length||entries.some(entry=>!entry))return;
  observer.disconnect();
  const list=document.createElement('ul');list.className='indicator-hint-list';
  for(const [,type,quote,explanation]of entries){
   const row=document.createElement('li'),label=document.createElement('strong');
   label.textContent=type.toLowerCase()+' indicator';
   row.append(document.createTextNode(quote+' - '),label,document.createTextNode(': '+explanation));
   list.append(row);
  }
  body.replaceChildren(list);
  observe();
 }
 const observer=new MutationObserver(render);
 function observe(){observer.observe(body,{childList:true,characterData:true,subtree:true});}
 observe();render();
})();