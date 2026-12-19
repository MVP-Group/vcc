'use strict';
const $ = (sel,root=document)=>root.querySelector(sel);
const all = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
const loop = (n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
const components=all('.components strong').map(x=>x.textContent);
const poster=id=>'assets/stills/'+id+'.jpg';
function illustrate(){
 const cells=['437393_2','436676_0','437393_214','436676_2','5465046_172','5354732_119','5464984_225','5465046_74','176534_107','618148_252','176516_2','617901_100'];
 const matrix=y=>`matrix(1 -.324 .74 .585 42 ${y})`;
 const pane=(y,content)=>`<g transform="${matrix(y)}"><g class="slab slab-${y}">${content}</g></g>`;
 const box=(x,y,w,h,f,r=2,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}" ${more}/>`;
 const slab=(col,fill)=>`<path d="M0 0v8l390 0v203h10V0Z" transform="translate(-6 9)" fill="#101b34"/>
 <path d="M0 210 400 210 392 221 0 221 -8 219 -8 11 0 0Z" fill="${col}" stroke="#83b3ef" stroke-opacity=".34"/>
 ${box(0,0,400,211,fill,6,'stroke="#a3c0e8" stroke-opacity=".63" stroke-width="1.1"')}
 <path d="M-6 215H394M-5 218H393" stroke="#93b2ec" opacity=".42" stroke-width=".7"/>`;
 const plates=pane(389,slab('#263c69','url(#ice)')+
 loop(3,i=>`<g transform="translate(${12+127*i} 11)">
 ${box(0,0,121,190,'#132848',4,'stroke="#5579a8"')}
 ${loop(5,k=>box(9,14+18*k,55+(k*17+i*31)%46,7,'#749aca',2,'opacity=".5"'))}
 <g fill="none" stroke="#c0d9ff" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.55" transform="translate(36 105) scale(2)">${$('#'+['layers','code','review'][i]).innerHTML}</g>
 </g>`)+
 `<path d="M15 211H387" stroke="#b6e6ff" stroke-width="3" filter="url(#shine)"/>`)+
 pane(279,slab('#1c314b','url(#navy)')+
 loop(7,i=>`<g transform="translate(12 ${9+28*i})">
 ${box(0,0,376,25,i===5?'#29496c':'#132339',2,'stroke="#465b76" stroke-width=".7"')}
 <image href="${poster(cells[11-i])}" x="4" y="2" width="38" height="21" preserveAspectRatio="xMidYMid slice"/>
 ${loop(4,j=>box(59+80*j,10,27+(i*26+j*11)%38,6,['#b8d3ef','#88b3e0','#8496dc','#748db9'][j]))}
 </g>`)+`<path d="M50 10v191M139 10v191M219 10v191M299 10v191" stroke="#546989" opacity=".58"/>`)+
 pane(169,slab('#1c2b35','#0b141b')+
 loop(12,i=>`<g transform="translate(${9+96*(i%4)} ${9+65*Math.floor(i/4)})">
 <image href="${poster(cells[i])}" width="93" height="62" preserveAspectRatio="xMidYMid slice" clip-path="url(#crop)"/>
 <rect width="93" height="62" rx="2" fill="#102025" fill-opacity=".10" stroke="#d3ebef" stroke-opacity=".42" stroke-width=".75"/>
 </g>`)+`<path d="M0 76H400M0 141H400" stroke="#090f13" stroke-width="2"/>
 <g clip-path="url(#topClip)"><g class="sweep"><rect width="75" height="211" fill="url(#scan)"/><path d="M75 0V211" stroke="#f7faff" stroke-width="1.6"/></g></g>`);
 $('#art').innerHTML=`<svg viewBox="0 0 652 566" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".85" fill="#9aaab7"/></pattern>
 <radialGradient id="fade"><stop offset=".5" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
 <mask id="cloud" x="-20%" y="-20%" width="140%" height="140%"><ellipse cx="330" cy="284" rx="425" ry="360" fill="url(#fade)"/></mask>
 <linearGradient id="navy" x2="0" y2="1"><stop stop-color="#0c141c"/><stop offset="1" stop-color="#142039"/></linearGradient>
 <linearGradient id="ice" x2=".2" y2="1"><stop stop-color="#0b1427"/><stop offset="1" stop-color="#14284b"/></linearGradient>
 <linearGradient id="scan"><stop stop-color="#d4e6ff" stop-opacity="0"/><stop offset="1" stop-color="#d4e6ff" stop-opacity=".49"/></linearGradient>
 <filter id="shine" x="-20%" y="-700%" width="140%" height="1500%"><feGaussianBlur stdDeviation="5"/></filter>
 <clipPath id="topClip"><rect width="400" height="211" rx="6"/></clipPath>
 <clipPath id="crop"><rect width="93" height="62" rx="2"/></clipPath>
 </defs>
 <rect x="-70" y="-70" width="800" height="700" fill="url(#dots)" mask="url(#cloud)" opacity=".26"/>
 <g fill="none" stroke="#c8e5ff" stroke-width=".9" stroke-opacity=".38" stroke-dasharray="3 5">
 <path d="M42 169V389M442 39V260M598 163V383M198 292V513"/>
 ${pane(415,box(0,0,400,211,'none',5))}</g>
 ${plates}
 <g stroke="#bbd4fa" opacity=".68" fill="none">${[[42,169],[442,39],[598,163],[198,292],[42,389],[598,383],[198,513]].map(([x,y])=>`<path d="M${x-6} ${y}h12m-6 -6v12"/>`).join('')}</g>
 <path d="M598 171V381" stroke="#c8e4ff" opacity=".49" stroke-dasharray="3 4"/>
 ${loop(3,i=>{
  const x=270+i*127,y=489-i*41,target=120+206*i;
  return `<path d="M${x} ${y}V${y+24}L${target} 542V559" stroke="#83a9dd" fill="none" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="4" fill="#c2ddff" stroke="#132641" stroke-width="1.5"/>`;
 })}
 </svg>`;
 $('#artlabels').innerHTML=components.map((label,k)=>`<a href="#${label.toLowerCase()}" aria-label="Explore ${label}">${label}</a>`).join('');
}
illustrate();
function toggleMenu(open){
 $('#links').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=()=>toggleMenu(!$('#links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const sections=all('main>section');
function activeNav(){
 const marker=Math.min(240,innerHeight*.34);
 const active=sections.filter(x=>x.getBoundingClientRect().top<=marker).pop();
 all('nav a').forEach(link=>{
  if(link.hash==='#'+({learning:'method',transfer:'results',captions:'results'}[active?.id]||active?.id))link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 });
}
addEventListener('scroll',activeNav,{passive:true});
addEventListener('resize',activeNav);
activeNav();
// Table 1 and Supplement D.1. Each row gives raw and compiled [accuracy, turns, tokens in thousands].
const results={
 shell:[
  ['Basketball',[45,27.7,464.8],[78.5,11.7,234.8]],
  ['Soccer',[34.5,27.7,535.5],[64,16.9,472.6]],
  ['Hockey',[38.5,30.2,515.4],[70.5,15.1,355.3]]
 ]
};
const historyData=[[44.0, 27.8, 410.3], [57.7, 23.4, 376.2], [67.0, 15.4, 248.4], [75.0, 15.2, 255.4], [76.7, 16.0, 287.9], [79.0, 16.7, 314.8], [76.0, 16.5, 308.6], [76.7, 14.3, 292.2], [79.3, 14.0, 291.0], [77.3, 14.1, 273.0], [78.0, 12.6, 254.5]];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const img=(id,alt='')=>`<img alt="${alt}" src="${poster(id)}">`;
const signed=n=>(n>0?'+':'')+Number(n.toFixed(1));
function watch(el,callback,ratio=.32){
 const obs=new IntersectionObserver(([e])=>callback(e.isIntersecting && e.intersectionRatio>=ratio),{threshold:[0,ratio]});
 obs.observe(el);
}
const gameFrames=['867662_183','867662_178','867705_79','867736_7','867739_85','867822_87','780841_174','867863_12','867834_148','867705_16','868397_28','867957_108'];

// Figure 1. Finish the raw search before revealing the compiled lookup.
function animateComparison(figure) {
 const stacked = matchMedia('(max-width:900px)');
 const raw = $('.raw',figure), compiled = $('.compiled',figure);
 const files = all('.mosaic span',raw);
 const linked = all('tbody:first-of-type .plays td',compiled).slice(0,3);
 const panels = [raw,compiled].map(host=>({host,steps:all('.route-steps button',host)}));
 const stepMs = 2300;
 function draw({host,steps},time) {
  const phase = Math.floor(time/stepMs), done = phase>=steps.length;
  const progress = time/stepMs-phase;
  const active = done ? 'done' : String(phase);
  if(host.dataset.phase!==active){
   host.dataset.phase=active;
   steps.forEach((button,i)=>{
    if(i===phase)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
   });
  }
  if(host===compiled) {
   const playing=phase===1?Math.floor(progress*3):-1;
   linked.forEach((cell,i)=>cell.classList.toggle('inspect',i===playing));
   return;
  }
  // Sweep the files, focus on the two winning shots, then locate and compare the rematch.
  const sweep=Math.floor(progress*(files.length+3));
  const focus=phase===1 ? Math.floor(progress*2) : phase===2 ? 2 : phase===3 ? Math.floor(progress*3) : -1;
  const clips=[8,18,48];
  const found=done || phase>=3 ? 3 : phase===2 ? (progress>.52?3:2) : phase===1 ? (progress>.48?2:1) : 0;
  const key=phase===0||phase===2 ? active+'-'+sweep : active+'-'+focus+'-'+found;
  if(host.dataset.cursor===key)return;
  host.dataset.cursor=key;
  files.forEach((file,i)=>{
   const position=clips.indexOf(i);
   const searching=phase===0 || (phase===2 && progress<=.52);
   const cursor=phase===2 ? 22+Math.floor(sweep*.9) : sweep;
   file.classList.toggle('scanning',searching && i<=cursor && i>cursor-3);
   file.classList.toggle('scanned',phase>0 || i<=cursor-3);
   file.classList.toggle('found',position>=0 && position<found);
   file.classList.toggle('inspect',position>=0 && position<found && position===focus);
  });
 }
 // Each piece of the table follows the same clock as the comparison controls.
 const table=$('.play-index',compiled);
 const introMs=1400, cues=[];
 function reveal(element,at,ms,frames){
  const effect=element.animate(frames,{
   duration:ms,fill:'backwards',easing:'cubic-bezier(.2,.75,.28,1)'
  });
  effect.pause();
  effect.currentTime=0;
  cues.push({effect,at,ms,elapsed:0});
 }
 const fromLeft=[{opacity:0,transform:'translateX(-9px)'},{opacity:1,transform:'none'}];
 const fromAbove=[{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}];
 const fade=[{opacity:0},{opacity:1}];
 // Let the files settle before the first search. Both panels share a clock
 // so pause, replay, step selection and reduced motion also cover the entrance.
 reveal($('.side-title h4',raw),0,280,fade);
 reveal($('.media-types',raw),120,280,fade);
 files.forEach((file,i)=>{
  const row=Math.floor(i/11), col=i%11;
  const x=(5-col)*22, y=(2-row)*22;
  reveal(file,190+63*col+39*row,370,[
   {opacity:0,transform:'translate('+x+'%,calc('+y+'% + 16px)) scale(.58)'},
   {opacity:.8,transform:'none'}
  ]);
 });
 for(const el of all('.route-steps,.outcome',raw))reveal(el,1100,300,fade);

 const introCount=cues.length;
 reveal($('.axes',table),100,240,fade);
 all('th[scope=rowgroup]',table).forEach((name,i)=>reveal(name,245+i*155,310,fromLeft));
 reveal($('.opponent',table),925,230,fade);
 all('th[scope=colgroup]',table).forEach((team,i)=>reveal(team,1080+i*150,300,fromAbove));
 all('thead tr:last-child th',table).forEach((week,i)=>reveal(week,1340+i*62,240,fade));

 // Fill each row left to right. Finish all the shot indicators before stacking the records.
 const rowTime=(start,i)=>start+Math.floor(i/6)*465+(i%6)*62;
 all('.wins th[scope=row]',table).forEach((label,i)=>reveal(label,2000+i*465,210,fromLeft));
 all('.wins td',table).forEach((cell,i)=>{
  const at=rowTime(2140,i);
  reveal(cell,at,130,fade);
  reveal($('svg',cell),at,250,[
   {transform:'scale(.44)',strokeDasharray:'32',strokeDashoffset:32},
   {transform:'scale(1.16)',strokeDasharray:'32',strokeDashoffset:0,offset:.68},
   {transform:'scale(1)',strokeDasharray:'32',strokeDashoffset:0}
  ]);
 });
 all('.plays th',table).forEach((label,i)=>reveal(label,3710+i*465,210,fromLeft));
 all('.plays td',table).forEach((cell,i)=>{
  const at=rowTime(3850,i);
  reveal(cell,at,210,fade);
  reveal($('span',cell),at,330,[
   {transform:'translateY(12px) scale(.75)'},
   {transform:'translateY(-1px) scale(1.04)',offset:.74},
   {transform:'none'}
  ]);
 });
 const buildMs=5620;
 function assemble(time){
  for(let i=0;i<cues.length;i++){
   const cue=cues[i];
   const elapsed=i<introCount?time:time-compiledStart;
   const position=Math.max(0,Math.min(cue.ms,elapsed-cue.at));
   if(position!==cue.elapsed){
    cue.effect.currentTime=position;
    cue.elapsed=position;
   }
  }
 }
 const rawEnd=introMs+panels[0].steps.length*stepMs;
 const compiledStart=rawEnd+1200;
 const lookupStart=compiledStart+buildMs;
 const duration=lookupStart+panels[1].steps.length*stepMs;
 const controls=[
  {button:$('figcaption .concept-play',figure),start:0,end:duration},
  {button:$('.concept-play',raw),start:0,end:rawEnd},
  {button:$('.concept-play',compiled),start:compiledStart,end:duration}
 ];
 const visibility=new Map();
 let time=reduced.matches?duration:0, paused=false, frame=0, last=0;

 function paint(){
  const waiting=time<compiledStart;
  figure.classList.toggle('raw-only',waiting);
  assemble(time);
  if(time<lookupStart){
   const state=waiting?'waiting':'building';
   if(compiled.dataset.phase!==state){
    compiled.dataset.phase=state;
    panels[1].steps.forEach(step=>step.removeAttribute('aria-current'));
    linked.forEach(cell=>cell.classList.remove('inspect'));
   }
  }else{
   draw(panels[1],time-lookupStart);
  }
  if(time<introMs){
   if(raw.dataset.phase!=='entering'){
    raw.dataset.phase='entering';
    delete raw.dataset.cursor;
    panels[0].steps.forEach(step=>step.removeAttribute('aria-current'));
    files.forEach(file=>file.classList.remove('scanning','scanned','found','inspect'));
   }
  }else{
   draw(panels[0],Math.min(time,rawEnd)-introMs);
  }
  for(const {button,start,end} of controls){
   const progress=Math.min(1,Math.max(0,(time-start)/(end-start)));
   button.style.setProperty('--remaining',1-progress);
  }
 }
 function tick(now){
  const previous=time;
  if(last)time=Math.min(duration,time+now-last);
  last=now;
  if(time===duration || (previous<rawEnd && time>=rawEnd) ||
     (previous<compiledStart && time>=compiledStart)){
   update();
   return;
  }
  paint();
  frame=requestAnimationFrame(tick);
 }
 function update(){
  cancelAnimationFrame(frame);
  last=0;
  const current=time<compiledStart?raw:compiled;
  const running=visibility.get(current)&&!paused&&!document.hidden&&time<duration;
  for(const {button,start,end,name} of controls){
   const label=time>=end?'Replay':running&&time>=start?'Pause':'Play';
   button.setAttribute('aria-label',label+' '+name);
   button.title=label;
   $('use',button).setAttribute('href',label==='Replay'?'#again':label==='Pause'?'#pause':'#play');
  }
  paint();
  if(running)frame=requestAnimationFrame(tick);
 }
 for(const control of controls){
  const {button,start,end}=control;
  control.name=button.getAttribute('aria-label').slice(5);
  button.hidden=false;
  button.addEventListener('click',()=>{
   if(time>=end || time<start){time=start;paused=false}
   else paused=!paused;
   update();
  });
 }
 panels.forEach(({steps},index)=>{
  steps.forEach((button,i)=>button.addEventListener('click',()=>{
   time=(index?lookupStart:introMs)+(i+(reduced.matches ? .82 : 0))*stepMs;
   paused=reduced.matches;
   update();
  }));
 });
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const target=Math.min(.62*entry.boundingClientRect.height,.6*(entry.rootBounds?.height||innerHeight));
   visibility.set(entry.target,entry.isIntersecting&&entry.intersectionRect.height>=target);
  }
  // Scrolling on to the second panel should not leave an empty screen.
  if(stacked.matches && time<compiledStart && visibility.get(compiled) && !visibility.get(raw)){
   time=compiledStart;
  }
  update();
 },{threshold:Array.from({length:21},(_,i)=>i/20)});
 observer.observe(raw);
 observer.observe(compiled);
 document.addEventListener('visibilitychange',update);
 reduced.addEventListener('change',()=>{
  if(reduced.matches)time=duration;
  update();
 });
 update();
}
animateComparison($('#concept'));

function demonstrate(stage,controls,keys,draw,ms){
 const button=document.createElement('button');
 button.className='start-stop';
 $(controls).append(button);
 const host=$(stage);
 let index=0,active=false,manual=false,ended=false,paused=reduced.matches,timer=0,time=ms,started=0;
 function stop(){
  if(!timer)return;
  clearTimeout(timer);timer=0;
  time=Math.max(50,time-performance.now()+started);
 }
 function update(){
  stop();
  const running=active&&!document.hidden&&!paused&&!ended;
  host.classList.toggle('stopped',!running);
  button.innerHTML=icon(ended?'again':paused?'play':'pause');
  button.setAttribute('aria-label',(ended?'Replay':paused?'Play':'Pause')+(stage==='#training'?' learning highlights':' compilation cycle'));
  if(!running)return;
  started=performance.now();
  timer=setTimeout(()=>{
   timer=0;
   if(index+1>=keys.length){ended=true;update()}
   else set(keys[index+1]);
  },time);
 }
 function set(key){
  stop();time=ms;
  index=keys.filter(x=>x<=key).length-1;
  ended=manual&&key===keys[keys.length-1];
  host.dataset.frame=key;
  draw(key);
  update();
 }
 function select(key){
  paused=true;manual=true;set(key);
 }
 button.onclick=()=>{
  manual=false;
  if(ended){paused=false;set(keys[0]);return}
  paused=!paused;update();
 };
 reduced.addEventListener('change',()=>{if(reduced.matches)paused=true;update()});
 document.addEventListener('visibilitychange',update);
 set(keys[0]);
 watch(host,on=>{active=on;update()},Math.min(.55,innerHeight*.6/Math.max(1,host.offsetHeight)));
 return select;
}

const phaseText=[
 'The coding agent reviews the answers and execution traces, then proposes a change to the representation, tools, or strategies.',
 'VCC evaluates the analysis agent on the revised corpus, measuring accuracy, turns and tokens per question.',
 'VCC keeps versions that offer the best trade-offs between accuracy and computational cost.'
];
const phases=all('.phase');
const choosePhase=demonstrate('#compiler','#method-controls',[0,1,2],i=>{
 phases.forEach((node,k)=>node.setAttribute('aria-pressed',String(i===k)));
 $('#instruction').textContent=phaseText[i];
},5300);
phases.forEach((node,i)=>node.onclick=()=>choosePhase(i));
all('#artlabels a').forEach(a=>{
 a.onclick=()=>{
  const item=$(a.hash);
  item.classList.remove('pointed');void item.offsetWidth;item.classList.add('pointed');
 };
});

const versions=[
 ['Raw corpus','Searching game files','The agent writes code to search the raw files.'],
 ['Representation','One record per play','VCC builds an event table from descriptions of overlapping clips.'],
 ['Representation + Tools','Queryable tables','One SQL query groups a player’s moves across games and counts how often each occurred.'],
 ['Representation + Tools','Following a team’s plays','VCC groups events while one team controls the ball.'],
 ['Representation','Comparing official totals','VCC adds official totals by quarter and game.'],
 ['Strategies','Checking a draft answer','VCC adds a strategy for checking draft answers against the evidence.'],
 ['Representation','Rejecting a scoring change','Iteration 4 achieved higher accuracy in fewer turns.'],
 ['Tools','Four lookups in one turn','A turn can include up to four independent tool calls.'],
 ['Strategies','Guides for recurring tasks','VCC adds step-by-step instructions for four tasks.'],
 ['Representation + Tools','Tracking changes in the lead','VCC precomputes score margins and lead changes.'],
 ['Tools','Correcting a search','The SQL tool suggests the closest matching names.']
];
const itemLine=(title,rows,kind='')=>`<div class="example-data ${kind}"><h4>${title}</h4>${rows.map(([a,b],i)=>`<div style="--row:${i}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
function overlap(){
 const windows=[[1297.734,1311.424],[1304.414,1316.724],[1310.964,1325.894]];
 const percent=value=>(value-windows[0][0])*100/(windows[2][1]-windows[0][0]);
 return `<div class="overlap" style="--shot:${percent(1311.004)}%">
  <div class="pin-title"><span>Trey Burke’s shot</span></div>
  <div class="filmstrip">${loop(8,k=>`<img src="assets/illustration/clip-${k}.jpg" alt="">`)}</div>
  <div class="windows">${windows.map(([a,b],k)=>`<div style="--i:${k};margin-left:${percent(a)}%;width:${percent(b)-percent(a)}%">Clip ${k+1}</div>`).join('')}</div>
  <div class="syncline"></div></div>`;
}
function example(i){
 switch(i){
 case 0:return itemLine('Evidence for one game', [['Plays','Video descriptions'],['Game context','Report'],['Final totals','Statistics']]);
 case 1:return overlap();
 case 2:return itemLine('Kristaps Porziņģis · Move counts',[['Fadeaway','92'],['Shot fake','83'],['Spin move','49']]);
 case 3:return itemLine('Scoring plays in one possession',[['Josh Okogie · Two free throws','+2'],['Jordan McLaughlin · Three-pointer','+3'],['Total','5 points']]);
 case 4:return itemLine('First quarter · Charlotte vs. Atlanta',[['Gordon Hayward','12 points'],['Atlanta Hawks team','11 points']]);
 case 5:return itemLine('Brooklyn’s largest lead',[['Draft answer','16 points'],['Score check','67 − 48'],['After review','19 points']],'reviewed');
 case 6:return itemLine('Training accuracy · Turns per question',[4,6].map(k=>['Iteration '+k,historyData[k][0].toFixed(1)+'%  ·  '+historyData[k][1].toFixed(1)]));
 case 7:return `<div class="turns-demo"><h4>Look up four players</h4>${[4,1].map(n=>`<div><span>${n===4?'4 turns':'1 turn'}</span><div class="requests group${n}">${['Davis','Antetokounmpo','Embiid','Dončić'].map(name=>`<span title="${name}">${icon('database')}</span>`).join('')}</div></div>`).join('')}</div>`;
 case 8:return itemLine('Analysis guides',[['Find events','Count plays'],['Select time intervals','Compare rates']],'guides');
 case 9:return itemLine('Washington vs. Cleveland',[['Largest deficit for Washington','10 points'],['Lead changes','11'],['Final score','97–94']]);
 case 10:return itemLine('Locate the Clippers–Celtics game',[['LA Clippers','No match'],['Suggested name','Los Angeles Clippers'],['Game found','Clippers 107–104 Celtics']],'reviewed');
 }
}

// Both measures share an iteration axis. Each has its own units.
const X=i=>54+45.2*i;
const Y=(row,k)=>252-((row[k]-(k?10:40))/(k?20:40))*224;
const plotLines=[0,1].map(k=>historyData.map((row,i)=>X(i)+','+Y(row,k)).join(' '));
$('#curve').innerHTML=`<svg viewBox="0 0 560 306" role="group" aria-label="Training accuracy and turns per question by iteration">
 ${loop(5,r=>`<g transform="translate(0 ${252-r*56})"><text class="ac" x="41" y="5" text-anchor="end">${40+r*10}%</text><path d="M54 0H506" stroke="#2b394b"/><text class="tr" x="518" y="5">${10+r*5}</text></g>`)}
 <path id="focus-iteration" d="M0 12V263" stroke="#a6b4c4" stroke-opacity=".7" stroke-dasharray="4 4"/>
 ${plotLines.map((line,k)=>`<polyline points="${line}" class="series ${k?'tr':'ac'}" />`).join('')}
 ${historyData.map((row,i)=>`<g class="point" role="button" tabindex="0" aria-label="Iteration ${i}, ${row[0]}% accuracy, ${row[1]} turns per question. ${versions[i][1]}" transform="translate(${X(i)} 0)">
 <rect x="-22" width="44" height="306" fill="transparent"/>
 <circle class="ac" cy="${Y(row,0)}" r="5.3"/><rect class="tr square" x="-5" y="${Y(row,1)-5}" width="10" height="10" rx="1"/>
 <text y="290" text-anchor="middle">${i}</text></g>`).join('')}</svg>`;
const points=all('.point');
const chooseIteration=demonstrate('#training','#learning-controls',[1,2,5,7,10],i=>{
 const [component,title,body]=versions[i];
 $('#round-label').textContent=`${i===0?'Start':'Iteration '+i} · ${component}`;
 $('#innovation').textContent=title;
 $('#effect').textContent=body;
 $('#evidence').innerHTML=example(i);
 $('#accuracy').textContent=historyData[i][0].toFixed(1)+'%';
 $('#turns').textContent=historyData[i][1].toFixed(1);
 $('#focus-iteration').style.transform=`translateX(${X(i)}px)`;
 points.forEach((g,k)=>g.setAttribute('aria-pressed',String(k===i)));
},5800);
points.forEach((el,i)=>{
 el.onclick=()=>chooseIteration(i);
 el.onkeydown=e=>{
  if(!['Enter',' ','ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const k=e.key==='Home'?0:e.key==='End'?10:(i+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)+11)%11;
  chooseIteration(k);points[k].focus({preventScroll:true});
 };
});


const metric=(n,k)=>n.toFixed(1)+['%','','K'][k];
const charts=$('#main-charts');
const agentButtons=all('.agent-switch button');
function renderResults(agent){
 const rows=results[agent];
 agentButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.agent===agent)));
 const sum=(v,k)=>rows.reduce((tot,entry)=>tot+entry[v][k],0);
 const gain=(sum(2,0)-sum(1,0))/rows.length,savings=(1-sum(2,2)/sum(1,2))*100;
 charts.innerHTML=[0,2].map(k=>{
  const max=k===0?100:1000;
  return `<div class="result-chart"><h3>${k===0?'Accuracy ↑':'Tokens per question ↓'}</h3>
  ${rows.map(([sport,...values])=>`<div class="pair"><h4>${sport}</h4>
  ${values.map((r,index)=>`<div class="barline"><span class="sr-only">${index?'Compiled corpus':'Raw corpus'}</span><div><i style="width:${r[k]/max*100}%"></i></div><b>${metric(r[k],k)}</b></div>`).join('')}</div>`).join('')}
  <div class="difference"><b>${k===0?'+'+gain.toFixed(1):'−'+savings.toFixed(1)+'%'}</b><span>${k===0?'percentage points':'tokens per question'}</span></div></div>`;
 }).join('');
}
agentButtons.forEach(button=>button.addEventListener('click',()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 charts.classList.add('switched');
 renderResults(button.dataset.agent);
}));
renderResults('shell');
function reveal(el){watch(el,on=>{if(on)el.classList.add('in-view')},.23)}
reveal($('#main-charts'));
const mini=$('#art svg').cloneNode(true);
mini.setAttribute('viewBox','0 3 647 523');
mini.lastElementChild.remove();
all('path[d$="V559"],circle[r="4"]',mini).forEach(e=>e.remove());
all('[id]',mini).forEach(el=>el.id='copy-'+el.id);
all('image',mini).forEach((e,i)=>e.setAttribute('href',poster(gameFrames[i%gameFrames.length])));
$('#transfer-art').innerHTML=mini.outerHTML.replaceAll('url(#','url(#copy-');
// Accuracy on the expanded test corpus (Table 3) and with a different agent (Table 2).
const transfers=[
 ['Growing corpus','Basketball','2022–23 games added after compilation',36,72],
 ['Unseen sport','Soccer','No soccer training questions',30,66],
 ['New agent','GPT-5.6','No recompilation',85.5,91.5]
];
$('#transfers').innerHTML=transfers.map(([category,title,note,raw,compiled],i)=>`<div class="destination" style="--n:${i}"><div><span class="micro">${category}</span><h3>${title}</h3><p>${note}</p></div><div class="lift"><strong>${signed(compiled-raw)} <small>pts</small></strong><span>${metric(raw,0)} ${icon('next')} ${metric(compiled,0)}</span></div></div>`).join('');
reveal($('.routes'));

const viewer=$('#examples');
let seen=false,ready=false,scrollReturn;
function measureFrame(){
 if(!ready)return;
 const bounds=viewer.getBoundingClientRect(),top=Math.max(0,$('header').offsetHeight-bounds.top),bottom=Math.min(bounds.height,innerHeight-bounds.top);
 if(bottom<=top)return;
 viewer.contentWindow.postMessage({vccViewport:{top,bottom}},'*');
 if(!seen && bottom-top>Math.min(250,bounds.height*.4)){
  seen=true;
  viewer.contentWindow.postMessage('vcc-visible','*');
 }
}
viewer.addEventListener('load',()=>{ready=true;measureFrame()});
addEventListener('message',e=>{
 if(e.source!==viewer.contentWindow || !e.data)return;
 if(Number.isFinite(e.data.vccHeight)){
  ready=true;
  viewer.style.height=Math.max(240,Math.min(4000,Math.ceil(e.data.vccHeight)))+'px';
  requestAnimationFrame(measureFrame);
 }
 if(e.data.vccFocus){
  const r=viewer.getBoundingClientRect(), head=$('header').offsetHeight;
  const needed=Math.min(innerHeight-head-16, r.height, 740);
  const delta=Math.max(0,r.top+needed-innerHeight+8)+Math.min(0,r.bottom-head-needed-8);
  if(Math.abs(delta)>1){
   const from=scrollY;
   window.scrollBy({top:delta,behavior:'instant'});
   scrollReturn={from,to:scrollY};
  }
  measureFrame();
 }
 if(e.data.vccClosed && scrollReturn){
  if(Math.abs(scrollY-scrollReturn.to)<3)window.scrollTo({top:scrollReturn.from,behavior:'instant'});
  scrollReturn=undefined;
 }
});
addEventListener('scroll',measureFrame,{passive:true});
addEventListener('resize',measureFrame);

const caseVideos = all('#captions video');
for (const video of caseVideos) {
 video.addEventListener('play', () => {
  for (const other of caseVideos) if (other !== video) other.pause();
 });
 new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) video.pause();
 }).observe(video);
}

const citation=`@misc{ha2026vcc,
  title = {Learning to Compile Video Corpora for Agentic Analysis},
  author = {Ha, Seongsu and Li, Baiqi and Bertasius, Gedas},
  year = {2026},
  eprint = {2612.06693},
  archivePrefix = {arXiv},
  primaryClass = {cs.CV}
}`;
$('#copy').onclick=async ()=>{
 const label=$('#copy span');
 let copied=false;
 try{
  await navigator.clipboard.writeText(citation);
  copied=true;
 }catch{
  const tmp=document.createElement('textarea');
  tmp.value=citation;
  tmp.readOnly=true;
  tmp.className='sr-only';
  document.body.append(tmp);
  tmp.focus({preventScroll:true});
  tmp.select();
  try{copied=document.execCommand('copy')}catch{}
  tmp.remove();
  $('#copy').focus({preventScroll:true});
 }
 if(!copied)return window.prompt('Copy BibTeX',citation);
 label.textContent='Copied';
 setTimeout(()=>label.textContent='Copy BibTeX',1800);
};
