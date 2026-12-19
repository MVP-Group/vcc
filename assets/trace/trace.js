'use strict';
window.TraceExplorer = (() => {
  const B = window.BASKETBALL_EXAMPLE;
  const T = {runs:{...window.TRACE.runs,...B.annotations},clips:window.TRACE.clips};
  const I = {runs:{...window.TRACE_INTENTS.runs,...B.intents},finals:{...window.TRACE_INTENTS.finals,...B.finals}};
  const E = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const A = path => {
    const file='media/'+path.split('/').pop();
    return file.endsWith('.mp4') && !document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"')
      ? file.replace(/\.mp4$/,'.webm') : file;
  };
  const kinds = {
    navigate:{short:'N',name:'Navigate files',color:'#a8c5e2',ink:'#23486b'},
    search:{short:'S',name:'Search text',color:'#087e99'},
    read:{short:'R',name:'Read text',color:'#bf3768'},
    count:{short:'C',name:'Count / parse',color:'#946b12'},
    query:{short:'Q',name:'Query the VCC compiled database',color:'#6751c6'},
    flow:{short:'G',name:'Game flow',color:'#138c78'},
    procedure:{short:'P',name:'Activate procedure',color:'#138c78'},
    submit:{short:'!',name:'Failed submission',color:'#b34731'},
    answer:{short:'A',name:'Final answer',color:'#66717b'},
    limit:{short:'END',name:'Turn limit',color:'#dc2626'}
  };
  function verdictMarkup(status){
    if(status==='Correct'||status==='Incorrect')return `<span class="trace-verdict trace-verdict-icon" role="img" aria-label="${E(status)}">${status==='Correct'?'✓':'✗'}</span>`;
    return `<span class="trace-verdict">${E(status)}</span>`;
  }
  const workflows = {
    'traj/soccer/raw':[
      'Searches per-game files to find Chelsea–Brighton.',
      'Reads clip descriptions around Buonanotte’s goal and sets the move’s start at 41:49.',
      'Counts 10 passes. The earlier part of the buildup is left out.'
    ],
    'traj/soccer/compiled':[
      'Finds the match and Buonanotte’s goal in the compiled tables.',
      'Reads all 42 events in the possession, with player positions.',
      'Counts and checks the 19 passes made by the goalkeeper and back four.'
    ],
    'traj/basketball/raw':B.pair.raw.workflow,
    'traj/basketball/compiled':B.pair.compiled.workflow,
    'traj/hockey/raw':[
      'Finds the wording used to record errors leading to goals.',
      'Tries corpus-wide scans, then returns to parsing individual games.',
      'Reaches the turn limit without finding the repeated pattern.'
    ],
    'traj/hockey/compiled':[
      'Uses the goals table’s blamed-player and game-winning fields.',
      'Requires the opponent’s goal to come before the player’s winning goal.',
      'Verifies the four matching games for Gavrikov and Vesey across seasons.'
    ],
  };
  const analysisStages = {
    'traj/basketball/compiled':B.stages.compiled.map(([,label])=>label),
    'traj/soccer/compiled':['Find the match','Retrieve the scoring sequence','Count and check passes','Answer'],
    'traj/hockey/compiled':['Inspect goal records','Link errors to winning goals','Verify across seasons','Answer'],
  };
  const instances = new Map();
  const category = c => c.tool === 'activate_skill' ? 'procedure' : c.cat;
  function tableOf(out) {
    const lines=out.trimEnd().split('\n');
    if(!lines[0]?.includes('\t'))return null;
    const head=lines[0].split('\t'), rows=[],notes=[];
    for(const line of lines.slice(1)){
      if(!line.trim())continue;
      const r=line.split('\t');
      if(r.length===head.length)rows.push(r);else notes.push(line);
    }
    return {head,rows,notes};
  }
  function jsonStrings(field,out){
    const re=new RegExp('"'+field+'"\\s*:\\s*("(?:\\\\.|[^"\\\\])*")','g'),values=[];
    for(const m of out.matchAll(re)){try{const v=JSON.parse(m[1]);if(!values.includes(v))values.push(v);}catch{}}
    return values;
  }
  const chunked = (xs,render,label='records',limit=5) => xs.map((x,i)=>`<div ${i>=limit?'hidden data-extra-result':''}>${render(x,i)}</div>`).join('')+(xs.length>limit?`<button class="trace-more" data-trace-more>Show all ${xs.length} ${label}</button>`:'');
  const empty = text => `<div class="trace-empty">${E(text)}</div>`;
  function mediaButton(id,small=false) {
    const c=T.clips[id];
    if(!c?.video||!c.poster)return '';
    return `<button class="trace-media ${small?'small':''}" data-trace-video="${E(id)}" aria-label="Play source clip ${E(id)}"><img src="${E(A(c.poster))}" alt="Source video ${E(id)}" loading="lazy"><span class="trace-play" aria-hidden="true">▶</span><span class="trace-media-label">View source clip</span></button>`;
  }
  function clipLabel(id){
    const c=T.clips[id];
    return c?`${c.title}${c.start?' · '+c.start+'–'+c.end:''}`:'';
  }
  function linkedClips(ids) {
    const usable=[...new Set(ids)].filter(id=>T.clips[id]?.video);
    if(!usable.length)return '';
    return `<div class="trace-linked"><h4>Source clips matching the returned events</h4><p class="trace-source-note">The tool returned text. Videos are linked for inspection.</p><div class="trace-linked-grid">${usable.map(id=>`<div>${mediaButton(id)}<b>${E(id)}</b><p>${E(clipLabel(id))}</p></div>`).join('')}</div></div>`;
  }
  function formatTable(t) {
    const {head,rows,notes}=t;
    const records=rows.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])));
    if(head.includes('caption')){
      return `<h4 class="trace-result-count">${rows.length} event rows returned</h4><div class="trace-event-list">${chunked(records,(r,i)=>`<article class="trace-event-card"><div class="trace-event-meta"><span>${E(r.clock || r.start_elapsed || (r.period?'Period '+r.period:''))}</span><span>${E(r.team||'')}${r.p1_pos?' · '+E(r.p1_pos):''}</span></div><p>${E(r.caption)}</p>${r.seq?`<span class="trace-record-id">seq ${E(r.seq)}</span>`:''}</article>`,'events',6)}</div>${notes.map(n=>`<p class="trace-source-note">${E(n)}</p>`).join('')}`;
    }
    if(head.includes('home')&&head.includes('away')){
      return `<h4 class="trace-result-count">${rows.length} match rows returned</h4><div class="trace-record-list">${chunked(records,r=>`<article class="trace-document-card"><div class="trace-doc-mark" aria-hidden="true">▤</div><div><b>${E(r.home)}${r.home_score!==undefined?' '+E(r.home_score)+'–'+E(r.away_score):' vs.'} ${E(r.away)}</b><p class="trace-record-id">${E(r.game_id||'')} · ${E(r.date||'')}</p>${Object.entries(r).filter(([k])=>!['home','away','home_score','away_score','game_id','date'].includes(k)).map(([k,v])=>`<span class="trace-field">${E(k)}: ${E(v)}</span>`).join('')}</div></article>`,'matches')}</div>`;
    }
    if(head.includes('build_up')){
      return `<h4 class="trace-result-count">${rows.length} goal-chain ${rows.length===1?'row':'rows'} returned</h4>${chunked(records,r=>`<article class="trace-goal-record"><div class="trace-event-meta"><span>${E(r.clock||'Goal chain')}</span><span>${E(r.team||'')}</span></div><h4>${E(r.scorer_player||'Goal record')}</h4><div class="trace-fields">${Object.entries(r).filter(([k,v])=>k!=='build_up'&&k!=='scorer_player'&&v!=='').map(([k,v])=>`<span class="trace-field"><b>${E(k)}</b> ${E(v)}</span>`).join('')}</div><section class="trace-sequence"><h5>Returned event sequence</h5><p class="trace-prewrap">${E(r.build_up)}</p></section></article>`,'goal chains',3)}`;
    }
    if(head.includes('pass_count')){
      return `<h4 class="trace-result-count">${rows.length} player counts returned</h4><div class="trace-count-list">${records.map(r=>`<div><span>${E(r.p1)}</span><span class="trace-count-bar" style="--count:${Number(r.pass_count)||0}"></span><b>${E(r.pass_count)}</b></div>`).join('')}</div>`;
    }
    return `<h4 class="trace-result-count">${rows.length} ${rows.length===1?'row':'rows'} in the saved output</h4><div class="trace-table-scroll"><table class="trace-table"><thead><tr>${head.map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr ${i>=8?'hidden data-extra-result':''}>${r.map(v=>`<td${v.length>160?' class="long-cell"':''}>${E(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length>8?`<button class="trace-more" data-trace-more>Show all ${rows.length} rows</button>`:''}${notes.map(n=>`<p class="trace-source-note">${E(n)}</p>`).join('')}`;
  }
  function returnedOutput(c,ann={}) {
    let h='';
    if(c.error)h+=`<div class="trace-error"><b>${c.status==='disallowed'?'Command rejected':'Tool error'}</b><p>${E(c.error)}</p></div>`;
    if(c.status==='truncated')h+=`<p class="trace-source-note">The tool output was truncated during this saved run.</p>`;
    const out=c.output||'';
    if(!out.trim())return h+empty(c.error?'No result body was returned.':'No matches or rows returned.');
    if(c.procedure){
      return h+`<article class="trace-procedure"><h4>${E(c.procedure.name)}</h4><p>${E(c.procedure.description)}</p><p class="trace-prewrap">${E(out)}</p></article>`;
    }
    const table=tableOf(out);
    if(table)return h+formatTable(table)+linkedClips(ann.linked_clips||[]);
    let obj=null;try{obj=JSON.parse(out);}catch{}
    if(obj&&typeof obj==='object'&&!Array.isArray(obj)&&obj.team1&&obj.team2){
      return h+`<article class="trace-document-card"><div class="trace-doc-mark" aria-hidden="true">▤</div><div><h4>${E(obj.team1)} ${E(obj.team1_score)}–${E(obj.team2_score)} ${E(obj.team2)}</h4><p class="trace-record-id">game_info.json · ${E(obj.game_id)} · ${E(obj.date)}</p><div class="trace-fields">${Object.entries(obj).filter(([k])=>!['team1','team2','team1_score','team2_score','game_id','date'].includes(k)).map(([k,v])=>`<span class="trace-field">${E(k)}: ${E(v)}</span>`).join('')}</div></div></article>`;
    }
    if(ann.logs?.length){
      return h+`<h4 class="trace-result-count">${ann.logs.length} distinct clip-log ${ann.logs.length===1?'excerpt':'excerpts'} returned</h4><p class="trace-source-note">The tool read event descriptions. Source videos are linked for inspection.</p><div class="trace-record-list">${chunked(ann.logs,r=>{
        const id=r.clip_ids?.[0];
        return `<article class="trace-clip-card">${id?mediaButton(id,true):''}<div><b>${id?E(id):'Returned clip description'}</b>${id?`<p class="trace-record-id">${E(clipLabel(id))}</p>`:''}<div class="trace-log-lines">${r.text.split('\n').map(s=>`<p>${E(s)}</p>`).join('')}</div></div></article>`;
      },'excerpts',3)}</div>`;
    }
    if(ann.returned_clip_ids?.length){
      const emptyEvents=/"events"\s*:\s*\[\s*\]/.test(out);
      return h+`<h4 class="trace-result-count">${ann.returned_clip_ids.length} clip identifiers in the output</h4><div class="trace-record-list">${chunked(ann.returned_clip_ids,id=>`<article class="trace-clip-card">${mediaButton(id,true)}<div><b>${E(id)}</b><p class="trace-record-id">${E(clipLabel(id))}</p><p>${emptyEvents?'Returned events: []':'Identifier appears in the saved tool output.'}</p></div></article>`,'clip identifiers',3)}</div>`;
    }
    const captions=jsonStrings('caption',out);
    if(captions.length)return h+`<h4 class="trace-result-count">${captions.length} caption records in the output</h4><div class="trace-event-list">${chunked(captions,s=>`<article class="trace-event-card"><p>${E(s)}</p></article>`,'captions',5)}</div>`;
    if(ann.documents?.length){
      return h+`<h4 class="trace-result-count">${ann.documents.length} source paths returned or referenced</h4><div class="trace-record-list">${chunked(ann.documents,d=>`<article class="trace-document-card"><div class="trace-doc-mark" aria-hidden="true">▤</div><div><b>${E(d.game_id)} · ${E(d.name)}</b><p class="trace-path">${E(d.path)}</p>${d.title?`<p class="trace-record-id">Source metadata: ${E(d.title)}${d.date?' · '+E(d.date):''}</p>`:''}</div></article>`,'paths',5)}</div>`;
    }
    if(/^\s*\d+(?:\.\d+)?\s*$/.test(out))return h+`<div class="trace-returned-number"><span>Returned count</span><strong>${E(out.trim())}</strong></div>`;
    if(ann.context_document){
      const d=ann.context_document;
      const text=ann.format_headings?out.split('\n').filter(s=>s.trim()).map(s=>{const m=s.match(/^(#{1,3})\s+(.+)$/);if(!m)return `<p>${E(s)}</p>`;const tag='h'+(m[1].length+2);return `<${tag}>${E(m[2])}</${tag}>`;}).join(''):out.split(/\n\s*\n/).map(p=>`<p>${E(p)}</p>`).join('');
      return h+`<article class="trace-text-document"><header><span aria-hidden="true">▤</span><div><b>${E(d.name)}</b>${d.title?`<p>${E(d.title)}</p>`:''}</div></header><div class="trace-document-text">${text}</div></article>`;
    }
    return h+`<div class="trace-text-document"><div class="trace-document-text trace-prewrap">${E(out)}</div></div>`;
  }
  function rangeContains(turn,range){const [a,b]=String(range).split('-').map(Number);return turn>=a&&turn<=(b||a);}
  function runItems(state,lane){
    const run=state.pair[lane],items=run.calls.map((c,i)=>({kind:category(c),turn:c.turn,index:i,c}));
    items.push({kind:run.final?'answer':'limit',turn:run.final?.turn||run.turns,index:run.calls.length});
    return items;
  }
  function tileRows(state,lane,columns){
    const run=state.pair[lane],items=runItems(state,lane);
    const phases=(run.milestones||[]).map((m,n)=>({...m,n,items:items.filter(it=>rangeContains(it.turn,m.turns))})).filter(m=>m.items.length);
    const tile=it=>{
      const k=kinds[it.kind]||kinds.read,selected=state.selection?.lane===lane&&state.selection.index===it.index;
      return `<button class="trace-tile ${selected?'selected':''} ${it.kind==='answer'||it.kind==='limit'?(run.correct?'correct-final':'wrong-final'):''}" data-trace-call="${it.index}" data-trace-lane="${lane}" style="--tile-color:${k.color};color:${k.ink||'#fff'}" aria-label="${E(state.labels[lane]+' · '+(it.c?'Turn '+it.turn+' · '+k.name+' · '+(it.c.summary||''):(run.final?'Final answer: '+run.short:'Turn limit reached')))}" aria-pressed="${selected}" title="${E(it.c?'Turn '+it.turn+': '+(it.c.summary||k.name):(run.final?'Final answer':'Turn limit'))}">${k.short}</button>`;
    };
    const rows=[];
    for(let start=0;start<items.length;start+=columns){
      const row=items.slice(start,start+columns);
      const segments=phases.map(m=>({...m,visible:m.items.filter(it=>it.index>=start&&it.index<start+columns)})).filter(m=>m.visible.length);
      const label=m=>m.items.length===1&&['answer','limit'].includes(m.items[0].kind)?(m.items[0].kind==='answer'?(run.final_label||'Answer'):'Turn limit'):(analysisStages[state.prefix+'/'+lane]?.[m.n]||m.text);
      const captions=!segments.length?'':!matchMedia('(max-width:680px)').matches&&items.length<=columns&&items.length>=columns*.65
        ? `<div class="trace-phases" style="--tiles:${columns}">${segments.map(m=>`<div data-phase-start="${m.visible[0].index}" data-phase-length="${m.visible.length}" title="${E(m.text)}" style="grid-column:span ${m.visible.length}"><span>${E(label(m))}</span></div>`).join('')}</div>`
        : `<div class="trace-row-captions" style="--row-fraction:${row.length/columns}">${segments.map((m,i)=>`${i?`<span aria-hidden="true" data-phase-start="${m.visible[0].index}"> · </span>`:''}<span data-phase-start="${m.visible[0].index}" title="${E(m.text)}">${E(label(m))}</span>`).join('')}</div>`;
      rows.push(`<div class="trace-strip-row" data-row-start="${start}"><div class="trace-strip" style="--tiles:${columns}">${row.map(tile).join('')}</div>${captions}</div>`);
    }
    return rows.join('');
  }
  function strip(state,lane){
    const run=state.pair[lane],gridCount=state.isRun?run.calls.length+1:Math.max(...state.lanes.map(l=>state.pair[l].calls.length+1));
    const verdict=run.verdict||(run.correct?'Correct':run.final?'Incorrect':'Turn limit');
    const finalValue=run.final?run.short:'No answer produced';
    return `<div class="trace-lane" data-trace-run="${lane}"><div class="trace-lane-heading">${state.isRun?'<strong>Tool calls</strong>':`<button class="trace-open-run" data-trace-open-run="${lane}" aria-haspopup="dialog">${E(state.labels[lane])}</button>`}</div><div class="trace-strip-scroll" data-trace-strip-lane="${lane}">${tileRows(state,lane,gridCount)}</div><div class="trace-run-footer"><span class="trace-run-stats">${run.calls.length} tool calls · ${run.turns} turns</span><div class="trace-outcome ${run.correct?'is-correct':'is-wrong'}"><strong class="trace-final-value">${E(finalValue)}</strong>${verdictMarkup(verdict)}</div></div></div>`;
  }
  function fitTiles(state){
    if(!state.root.isConnected||!state.root.getClientRects().length)return;
    const strips=[...state.root.querySelectorAll('[data-trace-strip-lane]')];
    if(!strips.length)return;
    const widths=strips.map(s=>s.clientWidth-8).filter(w=>w>0);
    const available=widths.length?Math.min(...widths):0;
    if(available<=0)return;
    const maximum=state.isRun?state.pair[state.runLane].calls.length+1:Math.max(...state.lanes.map(l=>state.pair[l].calls.length+1));
    const minimum=matchMedia('(max-width:680px)').matches?32:(state.isRun?26:22);
    const capacity=Math.max(1,Math.floor((available+4)/(minimum+4)));
    const columns=Math.ceil(maximum/Math.ceil(maximum/capacity));
    for(const strip of strips){
      if(strip.dataset.columns===String(columns))continue;
      const focused=strip.contains(document.activeElement)?document.activeElement:null;
      const index=focused?.dataset.traceCall;
      strip.innerHTML=tileRows(state,strip.dataset.traceStripLane,columns);strip.dataset.columns=columns;
      if(index!==undefined)strip.querySelector(`[data-trace-call="${index}"]`)?.focus({preventScroll:true});
    }
    if(state.playback)refreshPlayback(state);
  }
  const resizeObserver=new ResizeObserver(entries=>{
    for(const entry of entries){const state=instances.get(entry.target.id);if(state)fitTiles(state);}
  });
  function refreshPlayback(state){
    const p=state.playback;if(!p)return;
    state.root.classList.add('trace-playback');
    state.root.dataset.playbackStatus=p.complete?'complete':p.playing?'playing':'paused';
    state.root.dataset.playbackLane=state.lanes[p.current];
    for(const lane of state.lanes){
      const run=state.pair[lane],count=p.counts[lane],total=run.calls.length+1;
      const el=state.root.querySelector(`[data-trace-run="${lane}"]`);
      el.hidden=lane!==state.lanes[0]&&count===0;
      el.classList.toggle('is-playback-active',!p.complete&&lane===state.lanes[p.current]);
      el.querySelector('.trace-run-footer').hidden=count!==total;
      for(const tile of el.querySelectorAll('.trace-tile')){
        const index=+tile.dataset.traceCall,visible=index<count;
        tile.classList.toggle('is-unrevealed',!visible);tile.disabled=!visible;
        tile.setAttribute('aria-hidden',String(!visible));
        tile.classList.toggle('is-playback-current',visible&&!p.complete&&lane===state.lanes[p.current]&&index===count-1);
      }
      for(const row of el.querySelectorAll('.trace-strip-row')){
        const start=+row.dataset.rowStart;row.hidden=start>=count;
        const cols=+row.querySelector('.trace-strip').style.getPropertyValue('--tiles');
        const caption=row.querySelector('.trace-row-captions');
        if(caption)caption.style.setProperty('--row-fraction',Math.min(Math.max(count-start,0),row.querySelectorAll('.trace-tile').length)/cols);
      }
      for(const phase of el.querySelectorAll('[data-phase-start]')){
        const shown=count-(+phase.dataset.phaseStart);phase.style.visibility=shown>0?'visible':'hidden';
        if(phase.dataset.phaseLength)phase.style.setProperty('--phase-fraction',Math.min(Math.max(shown,0),+phase.dataset.phaseLength)/(+phase.dataset.phaseLength));
      }
    }
    const lane=state.lanes[p.current],run=state.pair[lane],count=p.counts[lane];
    const label=state.root.querySelector('.trace-playback-label'),summary=state.root.querySelector('.trace-playback-summary');
    label.textContent=p.complete?'Comparison complete':`${state.labels[lane]} · ${count>run.calls.length?'Run finished':`Tool call ${count} of ${run.calls.length}`}`;
    summary.textContent=p.complete?'Select a tile to inspect its query and returned evidence.':count===0?(state.prefix.startsWith('traj/')?'Watch the raw run first, then the compiled run.':'Watch each run in order. Pause to inspect any tile.'):count>run.calls.length?(I.finals[state.prefix+'/'+lane]||run.short):(I.runs[state.prefix+'/'+lane]?.[run.calls[count-1]?.sourceIndex??count-1]?.text||run.calls[count-1].summary);
    const toggle=state.root.querySelector('[data-trace-playback="toggle"]');
    toggle.textContent=p.playing?'Pause':'Play';toggle.disabled=p.complete;
    toggle.setAttribute('aria-label',p.playing?'Pause comparison playback':'Play comparison playback');
    state.root.querySelector('[data-trace-playback="all"]').disabled=p.complete;
  }
  function queuePlayback(state,delay=400){
    const p=state.playback;if(!p)return;
    clearTimeout(p.timer);p.timer=null;
    if(!p.playing||p.complete||!p.visible||document.hidden||!state.root.isConnected||!state.root.getClientRects().length)return;
    p.timer=setTimeout(()=>advancePlayback(state),delay);
  }
  function advancePlayback(state){
    const p=state.playback;
    if(!p||!p.playing||!p.visible||document.hidden||!state.root.isConnected||!state.root.getClientRects().length)return;
    const previousLane=state.lanes[p.current];
    if(p.counts[previousLane]===state.pair[previousLane].calls.length+1)p.current++;
    const lane=state.lanes[p.current],total=state.pair[lane].calls.length+1;
    p.counts[lane]++;
    if(p.current===state.lanes.length-1&&p.counts[lane]===total){p.complete=true;p.playing=false;}
    refreshPlayback(state);
    queuePlayback(state,p.counts[lane]===total?1300:400);
  }
  function pausePlayback(state){
    if(!state.playback)return;
    state.playback.playing=false;clearTimeout(state.playback.timer);refreshPlayback(state);
  }
  const playbackObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const state=instances.get(entry.target.id);if(state?.root!==entry.target||!state.playback)continue;
      state.playback.visible=entry.isIntersecting;queuePlayback(state,80);
    }
  },{threshold:0});
  const playbackSectionObserver=new MutationObserver(entries=>{
    for(const entry of entries)for(const state of instances.values()){
      if(!state.playback||!entry.target.contains(state.root))continue;
      const rect=state.root.getBoundingClientRect();
      state.playback.visible=!entry.target.hidden&&rect.bottom>0&&rect.top<innerHeight&&rect.width>0;
      queuePlayback(state,80);
    }
  });
  document.addEventListener('visibilitychange',()=>{
    for(const state of instances.values())if(state.playback)queuePlayback(state);
  });
  function overview(state){
    const lane=state.runLane,run=state.pair[lane];
    const clips=(state.sourceClips||[]).filter(id=>T.clips[id]?.video);
    return `<section class="trace-workflows trace-run-overview"><h4>Overall workflow</h4><ol>${(workflows[state.prefix+'/'+lane]||run.workflow||run.milestones.map(m=>m.text)).map((line,i,a)=>`<li${i===a.length-1&&!run.correct?' class="trace-failure-note"':''}>${E(line)}</li>`).join('')}</ol></section>${clips.length?`<section class="trace-supporting-clips"><h4>Supporting videos</h4><div class="trace-linked-grid">${clips.map(id=>`<div>${mediaButton(id)}<span class="trace-record-id">${E(id)}</span></div>`).join('')}</div></section>`:''}<p class="trace-click-hint">Click any tile to inspect.</p>`;
  }

  function detail(state){
    const {lane,index}=state.selection,run=state.pair[lane],c=run.calls[index],key=state.prefix+'/'+lane;
    const toolbar=`<div class="trace-inspector-actions"><button data-trace-prev ${index===0?'disabled':''}>Previous</button><button data-trace-next ${index===run.calls.length?'disabled':''}>Next</button><button data-trace-close aria-label="Return to run overview">Overview</button></div>`;
    if(!c){
      return `<section class="trace-inspector"><div class="trace-inspector-heading"><h4>${E(state.labels[lane])} · ${run.final?'Final answer':'Turn limit reached'}</h4>${toolbar}</div><h5 class="trace-intent-label">${run.final?'Agent reasoning':'Run outcome'}</h5><p class="trace-call-summary trace-intent-summary">${E(I.finals[key])}</p><div class="trace-answer-card ${run.correct?'trace-correct':'trace-wrong'}">${verdictMarkup(run.verdict||(run.correct?'Correct':run.final?'Incorrect':'Turn limit'))}<strong>${E(run.short)}</strong><p>Reference: ${E(state.reference)}</p></div></section>`;
    }
    const sourceIndex=c.sourceIndex??index,ann=T.runs[key]?.[sourceIndex]||{},k=kinds[category(c)]||kinds.read;
    return `<section class="trace-inspector" style="--selected-color:${k.color}" aria-label="Selected tool call"><div class="trace-inspector-heading"><h4>${E(state.labels[lane])} · Turn ${c.turn} · ${c.tool==='sql'?'':E(c.tool)+' · '}${E(k.name)}</h4>${toolbar}</div><h5 class="trace-intent-label">${(c.has_reasoning??c.reasoning?.trim())?'Agent reasoning':'Agent action'}</h5><p class="trace-call-summary trace-intent-summary" aria-label="Agent intent and action">${E(I.runs[key][sourceIndex].text)}</p><div class="trace-arguments"><span>${c.tool==='sql'?'Query':['activate_skill','game_flow'].includes(c.tool)?'Arguments':'Command'}</span><pre>${E(c.args)}</pre></div><div class="trace-result-body">${returnedOutput(c,ann)}</div>${c.note?`<p class="trace-source-note">${E(c.note)}</p>`:''}</section>`;
  }
  function render(state,focusTile=false){
    const lanes=state.isRun?[state.runLane]:state.lanes,used=new Set();
    lanes.forEach(l=>{state.pair[l].calls.forEach(c=>used.add(category(c)));used.add(state.pair[l].final?'answer':'limit');});
    const header=state.isRun?'':`<div class="trace-topbar"><span class="trace-kicker">Tool calls</span>${state.playback?'<div class="trace-playback-controls" role="group" aria-label="Comparison playback"><button data-trace-playback="toggle">Pause</button><button data-trace-playback="replay">Replay</button><button data-trace-playback="all">Show all</button></div>':'<span class="trace-select-hint">Open a run or tile to inspect.</span>'}</div>`;
    const legend=`<div class="trace-legend">${[...used].map(cat=>{const k=kinds[cat]||kinds.read;return `<span><i style="background:${k.color};color:${k.ink||'#fff'}">${k.short}</i>${k.name}</span>`;}).join('')}</div>`;
    const caption=state.playback?'<div class="trace-playback-caption"><span class="trace-playback-label"></span><p class="trace-playback-summary"></p></div>':'';
    state.root.innerHTML=header+`<div class="trace-tracks">${lanes.map(l=>strip(state,l)).join('')}</div>`+caption+legend+(state.isRun?`<div class="trace-detail-region" aria-live="polite">${state.selection?detail(state):overview(state)}</div>`:'');
    if(state.playback)refreshPlayback(state);
    fitTiles(state);
    if(focusTile&&state.selection){const t=state.root.querySelector(`[data-trace-call="${state.selection.index}"][data-trace-lane="${state.selection.lane}"]`);t?.focus({preventScroll:true});if(t){
      const track=t.closest('.trace-tracks'),tr=track.getBoundingClientRect(),tile=t.getBoundingClientRect();
      if(tile.top<tr.top+6)track.scrollTop+=tile.top-tr.top-6;
      else if(tile.bottom>tr.bottom-6)track.scrollTop+=tile.bottom-tr.bottom+6;
    }}
  }

  function mount(selector,options){
    const root=document.querySelector(selector);
    root.classList.add('agent-trace');
    const pair={...options.pair};
    for(const lane of options.lanes){
      const run=pair[lane];
      if(run.calls.some(c=>c.hidden))pair[lane]={...run,calls:run.calls.map((c,sourceIndex)=>({...c,sourceIndex})).filter(c=>!c.hidden)};
    }
    const state={...options,pair,root,selection:null,isRun:false};
    const previous=instances.get(root.id);if(previous){resizeObserver.unobserve(previous.root);playbackObserver.unobserve(previous.root);clearTimeout(previous.playback?.timer);}
    if(state.animateComparison)state.playback={counts:Object.fromEntries(state.lanes.map(l=>[l,0])),current:0,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,complete:false,visible:false,timer:null};
    instances.set(root.id,state);render(state);resizeObserver.observe(root);
    if(state.playback && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.root.querySelector('[data-trace-playback="all"]').click();
    }
    if(state.playback){playbackObserver.observe(root);const section=root.closest('section');if(section)playbackSectionObserver.observe(section,{attributes:true,attributeFilter:['hidden']});}
  }
  let mediaOpener=null;
  function playClip(id,opener){
    const c=T.clips[id];if(!c?.video)return;
    let dlg=document.querySelector('#trace-video-dialog');
    if(!dlg){dlg=document.createElement('dialog');dlg.id='trace-video-dialog';dlg.setAttribute('aria-label','Source video');dlg.className='trace-video-dialog';dlg.innerHTML='<div class="dialog-toolbar"><h2>Source clip</h2><button class="button" data-close-trace-video>Close</button></div><video controls muted playsinline></video><p class="trace-video-description"></p>';document.body.append(dlg);dlg.addEventListener('close',()=>{const v=dlg.querySelector('video');v.pause();v.removeAttribute('src');v.load();if(mediaOpener?.isConnected)mediaOpener.focus({preventScroll:true});});dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close-trace-video]'))dlg.close();});}
    mediaOpener=opener;dlg.querySelector('h2').textContent=id;dlg.querySelector('video').src=A(c.video);dlg.querySelector('video').poster=A(c.poster);dlg.querySelector('.trace-video-description').textContent=clipLabel(id)+' · Source video linked to the saved text result.';dlg.showModal();
    dlg.querySelector('video').muted=true;dlg.querySelector('video').play().catch(()=>{});
  }
  function openRun(parent,lane,index=null,opener=null){
    if(parent.playback)pausePlayback(parent);
    let dlg=document.querySelector('#trace-agent-dialog');
    if(!dlg){
      dlg=document.createElement('dialog');dlg.id='trace-agent-dialog';dlg.className='trace-agent-dialog trace-run-dialog';dlg.setAttribute('aria-label','Agent run overview');
      dlg.innerHTML='<div class="dialog-toolbar"><h2>Agent trace</h2><button class="button" data-close-trace-agent>Close</button></div><p class="trace-modal-question"></p><div class="trace-modal-content"><div id="trace-popup-view" class="agent-trace trace-run-view"></div></div>';
      document.body.append(dlg);
      dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close-trace-agent]'))dlg.close();});
      dlg.addEventListener('close',()=>{resizeObserver.unobserve(dlg.querySelector('#trace-popup-view'));instances.delete('trace-popup-view');dlg.querySelector('#trace-popup-view').innerHTML='';if(dlg._opener?.isConnected)dlg._opener.focus({preventScroll:true});});
    }
    const state={...parent,playback:null,root:dlg.querySelector('#trace-popup-view'),isRun:true,runLane:lane,selection:index==null?null:{lane,index}};
    instances.set(state.root.id,state);
    dlg._opener=opener;dlg.querySelector('.dialog-toolbar h2').textContent=parent.labels[lane]+' · Agent trace';
    dlg.querySelector('.trace-modal-question').innerHTML=E(parent.question)+(parent.condition?`<small class="trace-modal-condition${parent.condition.startsWith('Compilation update:')?' trace-compilation-condition':''}">${E(parent.condition)}</small>`:'');
    render(state);
    if(!dlg.open){updateDialogBounds();dlg.showModal();}
    fitTiles(state);resizeObserver.observe(state.root);
    if(index!=null)render(state,true);else dlg.querySelector('[data-close-trace-agent]').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.traceVideo){playClip(b.dataset.traceVideo,b);return;}
    const root=b.closest('.agent-trace'),state=root&&instances.get(root.id);if(!state)return;
    if(b.dataset.tracePlayback){
      const p=state.playback;if(!p)return;
      clearTimeout(p.timer);
      if(b.dataset.tracePlayback==='all'){p.counts=Object.fromEntries(state.lanes.map(l=>[l,state.pair[l].calls.length+1]));p.current=state.lanes.length-1;p.complete=true;p.playing=false;}
      else if(b.dataset.tracePlayback==='replay'){p.counts=Object.fromEntries(state.lanes.map(l=>[l,0]));p.current=0;p.complete=false;p.playing=true;}
      else p.playing=!p.playing;
      refreshPlayback(state);queuePlayback(state,80);return;
    }
    if(b.dataset.traceOpenRun){openRun(state,b.dataset.traceOpenRun,null,b);return;}
    if(b.dataset.traceCall!==undefined){const next={lane:b.dataset.traceLane,index:+b.dataset.traceCall};if(!state.isRun){openRun(state,next.lane,next.index,b);return;}state.selection=state.selection?.index===next.index?null:next;render(state,!!state.selection);}
    if(b.hasAttribute('data-trace-close')){state.selection=null;render(state);}
    if(b.hasAttribute('data-trace-prev')&&state.selection?.index>0){state.selection.index--;render(state,true);}
    if(b.hasAttribute('data-trace-next')&&state.selection&&state.selection.index<state.pair[state.selection.lane].calls.length){state.selection.index++;render(state,true);}
    if(b.hasAttribute('data-trace-more')){root.querySelectorAll('[data-extra-result]').forEach(x=>x.hidden=false);b.hidden=true;}
  });
  document.addEventListener('keydown',e=>{
    const b=e.target.closest('.trace-tile');if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();const state=instances.get(b.closest('.agent-trace').id),lane=b.dataset.traceLane,max=state.playback?state.playback.counts[lane]-1:state.pair[lane].calls.length,i=+b.dataset.traceCall;
    const index=e.key==='Home'?0:e.key==='End'?max:Math.min(max,Math.max(0,i+(e.key==='ArrowRight'?1:-1)));
    if(!state.isRun){openRun(state,lane,index,b);return;}
    state.selection={lane,index};render(state,true);
  });
  function visible(){
    const state=instances.get('compare-trace');
    if(state?.playback&&!state.playback.visible){state.playback.visible=true;queuePlayback(state,80);}
  }
  return {mount,visible};
})();
const Q = window.QUAL;
const $ = (s, root = document) => root.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trajectoryTitles = {
  soccer: {tab:'A goal’s buildup', sport:'Soccer', question:'In Brighton’s 3–2 loss at Chelsea in December 2023, how many passes from Brighton’s goalkeeper and back four led to Buonanotte’s first-half goal?', context:'The buildup to Buonanotte’s first-half goal · Chelsea vs. Brighton',
    intro:'The raw run misses the beginning of the move. VCC connects the whole sequence.', raw:'10', compiled:'19', unit:'passes'},
  hockey: {tab:'An error, then a winner', sport:'Hockey', question:'In the games from 2019–20 through 2022–23, which two players made an error that led to an opponent’s goal, then scored the winning goal in the same game? Each player did this in more than one season.', context:'NHL footage · 2019–20 through 2022–23',
    intro:'The same player must appear on both sides of the story, in the right order, more than once.', raw:'No answer', compiled:'Gavrikov & Vesey'},
  basketball: {tab:'Driving left or right', sport:'Basketball', question:window.BASKETBALL_EXAMPLE.question, context:'RJ Barrett · 2021–22',
    intro:'Compare shooting results on left and right drives using the season’s video descriptions.', raw:window.BASKETBALL_EXAMPLE.pair.raw.short, compiled:window.BASKETBALL_EXAMPLE.pair.compiled.short}
};
const SPORT_ORDER = ['basketball','soccer','hockey'];
let activeSport = 'basketball';

function renderCompare() {
  const t=trajectoryTitles[activeSport],d=activeSport==='basketball'?window.BASKETBALL_EXAMPLE.pair:Q.traj[activeSport];
  $('#compare-content').innerHTML=`<div class="case-picker" role="group" aria-label="Select a comparison">${SPORT_ORDER.map(k=>[k,trajectoryTitles[k]]).map(([k,v])=>`<button data-sport="${k}" aria-pressed="${k===activeSport}" class="${k===activeSport?'on':''}">${v.sport}</button>`).join('')}</div><article class="story-card"><div class="trace-questionbar"><h2>${esc(t.question)}</h2></div><div id="compare-trace"></div></article>`;
  TraceExplorer.mount('#compare-trace',{question:t.question,pair:d,prefix:'traj/'+activeSport,lanes:['raw','compiled'],labels:{raw:'Raw corpus',compiled:'Compiled corpus'},reference:d.reference,evidencePrefix:'traj:'+activeSport,animateComparison:true});
}

