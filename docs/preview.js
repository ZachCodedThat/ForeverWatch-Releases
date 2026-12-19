(() => {
 const $ = selector => document.querySelector('.widget '+selector);
 const modal = $('#window');
 const colors = {Druid:'#FF7C0A',Hunter:'#AAD372',Mage:'#3FC7EB',Paladin:'#F48CBA',Priest:'#FFF',Rogue:'#FFF468',Shaman:'#0070DD',Warlock:'#8788EE',Warrior:'#C69B6D'};
 const posts = [
  ['Kaivax','US','5:05 PM','WoW: Forever Additional Raid Adjustments','We’re making a few adjustments to raid encounters with the next scheduled maintenance.','Players returning after a wipe will now appear closer to the entrance.'],
  ['Blizzard','EU','4:32 PM','Class Tuning Incoming','We’ve been reviewing your feedback on class balance.','The next round of tuning includes changes to Holy Shock and Frostbolt. See Patch notes for details.'],
  ['Kaivax','US','2:18 PM','WoW Forever Raid Items Update','Raid rewards','We’ve corrected an issue that prevented some bosses from dropping their full selection of items.'],
  ['Blizzard','US','1:42 PM','Hotfixes for Hyjal Summit','Hyjal Summit','Waves of enemies should now resume correctly after a reset.'],
  ['Kaivax','EU','11:27 AM','Holiday Event Schedule','Winter Veil','Visit the festival vendors in Ironforge and Orgrimmar to pick up seasonal quests.'],
  ['Blizzard','EU','9:10 AM','Scheduled Realm Maintenance','Realm maintenance','Realms will be unavailable briefly during the weekly reset.'],
  ['Kaivax','US','8:45 AM','Dungeon Encounter Feedback','Dungeon updates','Thank you for the detailed reports. We’re investigating several issues with encounter resets.']
 ].map(([author,region,time,title,...body],i)=>({author,region,title,body,read:i>2,
   stamp:'Dec 19, 2026  '+time+' EST',meta:author+'   ·   '+region+'   ·   Dec 19, 2026  '+time+' EST'}));
 const notes = [
  [18,{Paladin:'Holy Shock healing increased by 5%.',Mage:'Frostbolt damage increased by 3%.',General:'Corrected several quest markers.'}],
  [15,{Warrior:'Shield Slam generates more threat.',Druid:'Rejuvenation now benefits from the full set bonus.'}],
  [10,{Hunter:'Pets now return more quickly after combat.',Rogue:'Fixed an issue with Stealth after leaving combat.'}],
  [8,{Shaman:'Chain Heal now correctly selects injured allies.',Priest:'Renew healing increased by 4%.'}],
  [5,{Warlock:'Improved Imp now applies to newly summoned pets.'}],
  [3,{General:'Fixed a raid reset issue in Hyjal Summit.'}]
 ].map(([day,body],i)=>{
  const date='December '+day+', 2026';
  return {date,body,read:i>1,title:'WoW: Forever Hotfixes — '+date,meta:'Blizzard   ·   News'};
 });
 let patch=false, region=0, visible=[];
 const regions=['US + EU','US','EU'];
 function draw(reset=true){
  const feed=$(patch?'#notes':'#posts'), scroll=feed.scrollTop;
  $('#posts').hidden=patch; $('#notes').hidden=!patch;
  const term=$('#query').value.toLowerCase();
  visible=(patch?notes:posts).filter(p=>(patch||!region||p.region===regions[region]) &&
    (p.title+' '+p.meta).toLowerCase().includes(term));
  const count=visible.filter(p=>!p.read).length;
  $('#unread').textContent=count?count+' unread':'No unread items';
  $('#mark').disabled=!count;
  feed.replaceChildren();
  if(!visible.length)feed.innerHTML='<p>No matching updates</p>';
  for(const p of visible){
   const card=document.createElement('button');
   card.className='post'+(p.read?' read':'');
   card.innerHTML='<span>'+(p.read?'':'●  ')+p.meta+'</span>'+p.title;
   card.onclick=()=>openPost(p);
   feed.append(card);
  }
  feed.scrollTop=reset?0:scroll;
 }
 for(const tab of document.querySelectorAll('.widget [aria-controls]')){
  tab.onclick=()=>{
   patch=tab.getAttribute('aria-controls')==='notes';
   $('[aria-controls=posts]').setAttribute('aria-pressed',!patch);
   $('[aria-controls=notes]').setAttribute('aria-pressed',patch);
   draw();
  };
 }
 $('#region').onclick=()=>{region=(region+1)%3;$('#region').textContent=regions[region]+' ▾';draw()};
 $('#query').oninput=()=>draw();
 $('#clear').onclick=()=>{$('#query').value='';draw();$('#query').focus()};
 $('#mark').onclick=()=>{visible.forEach(p=>p.read=true);draw(false)};
 $('#pin').onclick=()=>{
  const pin=$('#pin'), on=pin.textContent==='Pin';
  pin.textContent=on?'Pinned':'Pin';pin.setAttribute('aria-pressed',on);
  document.querySelector('figure').style.position=on?'sticky':'';
  document.querySelector('figure').style.top='8px';
 };
 $('#refresh').onclick=()=>{
  $('#status').textContent='Checking Blizzard…';
  setTimeout(()=>$('#status').textContent='Updated '+new Date().toLocaleTimeString('en-US',{timeZone:'Etc/GMT+5',hour:'numeric',minute:'2-digit'})+' EST',650);
 };
 $('#check').onclick=()=>{
  const label=$('.build'),version=label.textContent;
  if(!version.startsWith('v'))return;
  label.textContent='Up to date';
  setTimeout(()=>{if(label.textContent==='Up to date')label.textContent=version},1700);
 };
 function options(values){return values.map(v=>'<option>'+v+'</option>').join('')}
 function openPost(post){
  let index=notes.indexOf(post),cursor=0;
  modal.className='';
  modal.innerHTML=`<div class="line"><span id="caption"></span><button id="close" aria-label="Close article">×</button></div>
   ${patch?`<div class="line"><label class="class" for="class">View by class</label><select id="class">${options(['Original','Class A–Z',...Object.keys(colors),'General'])}</select></div>
   <div class="line"><button id="newer">‹ Newer</button><select id="dates" aria-label="Patch date">${options(notes.map(n=>n.date))}</select><button id="older">Older ›</button><span id="count"></span></div>`:''}
   <div class="line"><label for="find">${patch?'Find on page':'Find in post'}</label><input id="find"><button id="next">Next</button></div>
   <div class="copy"></div><a class="source" target="_blank" rel="noopener" href="${patch?'https://worldofwarcraft.blizzard.com/en-us/news':'https://'+post.region.toLowerCase()+'.forums.blizzard.com/en/wow/'}">Open on Blizzard  ↗</a>`;
  const copy=$('.copy');
  function render(){
   cursor=0;
   if(patch)post=notes[index];
   post.read=true;draw(false);
   $('#caption').textContent=post.title;
   if(!patch){
    copy.innerHTML='<b>'+post.author+'   ·   '+post.stamp+'</b>'+post.body.map(line=>'<p>'+line+'</p>').join('');
    return;
   }
   $('#dates').selectedIndex=index;
   $('#newer').disabled=index===0;$('#older').disabled=index===notes.length-1;
   $('#count').textContent=(index+1)+' of '+notes.length;
   const choice=$('#class').value;
   let keys=Object.keys(post.body);
   if(choice==='Class A–Z')keys.sort((a,b)=>a==='General'?1:b==='General'?-1:a.localeCompare(b));
   else if(choice!=='Original')keys=keys.filter(k=>k===choice);
   copy.innerHTML='<b>Blizzard   ·   '+post.date+'</b>'+(keys.map(k=>'<strong style="color:'+(colors[k]||'#f1ca81')+'">'+k+'</strong>•  '+post.body[k]).join('')||'<p>No matching changes found. Choose Original to see the complete post.</p>');
   copy.scrollTop=0;
  }
  if(patch){
   $('#class').onchange=render;
   $('#dates').onchange=()=>{index=$('#dates').selectedIndex;render()};
   $('#older').onclick=()=>{index++;render()};
   $('#newer').onclick=()=>{index--;render()};
  }
  $('#close').onclick=()=>modal.close();
  $('#next').onclick=()=>{
   const query=$('#find').value.toLowerCase();
   copy.querySelectorAll('mark').forEach(m=>m.replaceWith(m.textContent));copy.normalize();
   if(!query)return;
   const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT),matches=[];
   while(walker.nextNode()){
    const node=walker.currentNode,text=node.data.toLowerCase();
    for(let i=text.indexOf(query);i>=0;i=text.indexOf(query,i+query.length))matches.push([node,i]);
   }
   if(!matches.length)return;
   const [node,i]=matches[cursor++%matches.length], range=document.createRange(),mark=document.createElement('mark');
   range.setStart(node,i);range.setEnd(node,i+query.length);range.surroundContents(mark);mark.scrollIntoView({block:'nearest'});
  };
  $('#find').oninput=()=>cursor=0;
  $('#find').onkeydown=e=>{if(e.key==='Enter')$('#next').click()};
  render();modal.showModal();
 }
 const preferences={blue:'30 sec',patches:'2 min',alerts:true,login:false,schedule:'On launch + every 6 hours',policy:'Ask before installing'};
 $('#settings').onclick=()=>{
  const intervals=['15 sec','30 sec','1 min','2 min','5 min'];
  const select=(id,name,values)=>'<label>'+name+'<select id="'+id+'">'+options(values)+'</select></label>';
  const version=document.querySelector('#version').textContent;
  const current=version.startsWith('v')?version:'v1.1.1';
  modal.className='settings';
  modal.innerHTML=`<div class="line"><span id="caption">Settings</span><span>${current}</span></div>
   <div class="tabs line"><button>General</button><button>App updates</button><button>What's New</button></div>
   <div class="prefs">
   ${select('blue','Blue post refresh interval',intervals)}
   ${select('patches','Patch note refresh interval',intervals)}
   <label><input type="checkbox" id="alerts"> Show desktop alerts</label>
   <label><input type="checkbox" id="login"> Start at login</label></div>
   <div class="prefs" hidden>
   ${select('schedule','Check for updates',['Manual only','On launch only','On launch + every 6 hours','Daily','Weekly'])}
   ${select('policy','When a scheduled check finds an update',['Ask before installing','Show in footer only','Install and restart automatically'])}
   <p id="hint"></p></div>
   <div class="prefs" hidden><b>Forever Watch ${current}</b><div class="copy"></div></div>
   <div class="line" style="justify-content:flex-end"><button id="cancel" style="color:var(--muted)">Cancel</button><button id="save" style="margin:0;color:var(--gold)">Save</button></div>`;
  const tabs=modal.querySelectorAll('.tabs button'),pages=modal.querySelectorAll('.prefs');
  tabs.forEach((tab,i)=>tab.onclick=()=>tabs.forEach((b,j)=>{
   b.setAttribute('aria-pressed',i===j);pages[j].hidden=i!==j;
  }));
  tabs[0].click();
  const lines=Array.from(document.querySelectorAll('#changes li,#changes p'),el=>el.textContent);
  if(!lines.length)lines.push('After an update — What’s New opens once on your first launch. Later launches take you straight to the widget.','Easier to scan — Each change now has a highlighted heading and a short description.');
  for(const line of lines){
   const [title,...rest]=line.split(' — ');
   const strong=document.createElement('strong'),description=document.createElement('p');
   strong.textContent=title;description.textContent=rest.join(' — ');
   $('.copy').append(strong,description);
  }
  const fields=Object.keys(preferences).map(key=>[$('#'+key),typeof preferences[key]==='boolean'?'checked':'value']);
  for(const [field,prop] of fields)field[prop]=preferences[field.id];
  $('#schedule').onchange=$('#policy').onchange=()=>{
   const off=$('#schedule').value==='Manual only';
   $('#policy').disabled=off;
   $('#hint').textContent=off?'No automatic checks or installs. Use Check for updates whenever you want.':
    ['Show the release notes and wait for your approval.','Show an available update in the footer without a pop-up.','Scheduled checks can close and restart Forever Watch without asking. Open articles will close.'][$('#policy').selectedIndex];
  };
  $('#schedule').onchange();
  $('#cancel').onclick=()=>modal.close();
  $('#save').onclick=()=>{
   for(const [field,prop] of fields)preferences[field.id]=field[prop];
   modal.close();
  };
  modal.showModal();
 };
 draw();
})();
