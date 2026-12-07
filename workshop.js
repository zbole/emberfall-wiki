(() => {
  'use strict';
  const {D,$,escape,toast,roomNames}=window.EmberWiki, KEY='emberfall-dungeon-draft-v1';
  const copy=value=>JSON.parse(JSON.stringify(value));
  let design=copy(D.default_design),layer=0,selected=0,tab='dungeon';
  let lastShuffleSeed=null;
  try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&validate(saved).length===0)design=saved;}catch{}
  function neighbors(n){const c=n%5;return [...(c?[n-1]:[]),...(c<4?[n+1]:[]),n<5?n+5:n-5];}
  function validate(value){
    const errors=[],integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
    if(!value||value.format!=='emberfall-dungeon'||value.version!==1)return ['请选择禁区拼接工坊导出的JSON地图。'];
    if(!integer(value.seed,0,2147483647)||!integer(value.spawn_col,0,4))errors.push('种子或出生列无效。');
    if('geometry' in value&&!['classic','expedition','wandering'].includes(value.geometry))errors.push('未知的禁区地形版本。');
    if(!Array.isArray(value.layers)||value.layers.length!==4)return [...errors,'需要四层禁区。'];
    value.layers.forEach((floor,i)=>{
      if(!floor||!integer(floor.exit_col,0,4)||!Array.isArray(floor.rooms)||floor.rooms.length!==10){errors.push(`第${i+1}层需要十个房间与一个有效出口。`);return;}
      if(floor.rooms.some(r=>!r||!D.room_types.includes(r.variant)||typeof r.mirror!=='boolean'))errors.push(`第${i+1}层包含无效房间。`);
      if(!Array.isArray(floor.edges)||floor.edges.length>13){errors.push(`第${i+1}层通道无效。`);return;}
      const unique=new Set();let broken=false;
      for(const edge of floor.edges){
        if(!Array.isArray(edge)||edge.length!==2||!integer(edge[0],0,9)||!integer(edge[1],0,9)||!neighbors(edge[0]).includes(edge[1])){broken=true;continue;}
        const key=[...edge].sort((a,b)=>a-b).join(':');if(unique.has(key))broken=true;unique.add(key);
      }
      if(broken){errors.push(`第${i+1}层有重复通道或跨房间连线。`);return;}
      const seen=new Set([0]),queue=[0];
      for(let c=0;c<queue.length;c++)for(const [a,b] of floor.edges){const next=a===queue[c]?b:b===queue[c]?a:-1;if(next>=0&&!seen.has(next)){seen.add(next);queue.push(next);}}
      if(seen.size!==10)errors.push(`第${i+1}层还有${10-seen.size}个房间不通，请连接虚线通道。`);
    });
    for(const key of ['gate','shrine'])if(!value[key]||!integer(value[key].layer,0,3)||!integer(value[key].node,0,9))errors.push(`${key==='gate'?'撤离信标':'遗迹石台'}位置无效。`);
    if(value.gate&&value.shrine&&value.gate.layer===value.shrine.layer&&value.gate.node===value.shrine.node)errors.push('撤离信标和遗迹石台需要放在不同房间。');
    if(typeof value.name!=='string'||value.name.length>60)errors.push('地图名称请控制在60字以内。');
    return errors;
  }
  function saveDraft(){try{localStorage.setItem(KEY,JSON.stringify(design));}catch{toast('本机草稿空间不足，请导出JSON备份。');}}
  function download(value,name){const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
  function mount(){
    $('#content').innerHTML=`<div class="workshop-top"><div><h1>地图工坊</h1><p class="lede">把四层禁区拼成你的路线，再从地下图书馆出发。</p></div></div><div class="book-tabs" role="tablist"><button role="tab" id="dungeon-tab" aria-selected="${tab==='dungeon'}" class="${tab==='dungeon'?'active':''}">拼接禁区</button><button role="tab" id="academy-tab" aria-selected="${tab==='academy'}" class="${tab==='academy'?'active':''}">2D庇护所</button></div><section id="workshop-body"></section>`;
    $('#dungeon-tab').onclick=()=>{tab='dungeon';mount();};$('#academy-tab').onclick=()=>{tab='academy';mount();};
    if(tab==='academy')academyGuide();else dungeon();
  }
  function academyGuide(){
    $('#workshop-body').innerHTML=`<div class="guide-layout"><article class="guide-body"><h2 style="margin-top:0">在书架之间，暂时安身</h2><p>新生默认进入格兰芬多的地下书库。按 J 即可在游戏中翻开录取信。符文工作桌用于练习，Tab 背包用于选择出征杖和装配伙伴魔杖。</p><img class="room-screenshot" src="assets/shelter.png" alt="2D地下图书馆，放大的像素学徒与符文工作桌" loading="lazy"><ol><li><strong>读信与规划。</strong>按 J 打开日志，查看录取信、书库笔记与学院势力。</li><li><strong>准备法杖。</strong>走到符文工作桌按E，选择既定魔杖或自定义，进入练习试射。</li><li><strong>载入地图。</strong>按F6选择禁区拼接JSON；从右侧长廊走出书库，在你自己的布局里探索。</li></ol><div class="study-note"><div><h3>在这里准备守夜</h3><p>在书库按 Tab 打开「伙伴魔杖」，给同行伙伴装上撤离带回的法术。准备好后回应艾烬，一起去封印庭院迎战史莱姆王。</p></div></div><p><a href="#story">阅读主线与势力草案</a>。3D学院和布局编辑器已停用，旧布局文件保留，禁区拼接JSON仍可使用。</p></article><aside class="guide-aside"><h3>游戏内快捷键</h3><p><kbd>J</kbd> 打开日志</p><p><kbd>F6</kbd> 载入禁区地图</p><p><kbd>Esc</kbd> 营地暂停</p><p><kbd>F11</kbd> 切换全屏</p></aside></div>`;
  }
  function dungeon(){
    $('#workshop-body').innerHTML=`<div class="map-toolbar"><label>地图名称<input id="map-name" maxlength="60" value="${escape(design.name)}"></label><label>细节种子<input id="map-seed" type="number" min="0" max="2147483647" value="${design.seed}"></label><label>地形<select id="map-geometry"><option value="wandering" ${design.geometry==='wandering'?'selected':''}>错层禁区</option><option value="expedition" ${design.geometry==='expedition'?'selected':''}>主题机关</option><option value="classic" ${!['wandering','expedition'].includes(design.geometry)?'selected':''}>经典房间</option></select></label><div class="map-actions"><button class="secondary" id="shuffle-map">随机排布</button><button class="secondary" id="import-map">导入JSON</button><button class="primary" id="export-map">导出地图</button></div></div><div class="book-tabs" id="layer-tabs" role="tablist">${D.themes.map((name,i)=>`<button role="tab" data-layer="${i}" aria-selected="${i===layer}" class="${i===layer?'active':''}">${escape(name)}</button>`).join('')}</div><div class="workshop-status" id="map-status" role="status"></div><div class="map-editor"><div><div class="map-canvas"><svg id="blueprint" viewBox="0 0 950 430" role="group" aria-label="当前层房间拼接图"></svg></div><div class="map-legend"><span>点击房间修改类型</span><span>点击实线或虚线切换通道</span><span>右键房间切换镜像</span></div></div><aside class="map-inspector" id="map-inspector"></aside></div><div class="study-note"><div><h3>怎么放进游戏？</h3><p>导出JSON文件，回到营地按<kbd>F6</kbd>选择它。走出右侧长廊后会使用这份布局。新手教程仍使用教学地图；自绘禁区用于单人和自由练习，双人模式使用默认随机地图。草稿会自动保存在此浏览器中。</p></div></div><input class="import-field" id="map-file" type="file" accept=".json,application/json">`;
    $('#map-name').oninput=e=>{design.name=e.target.value;saveDraft();updateStatus();};
    $('#map-geometry').onchange=e=>{design.geometry=e.target.value;changed();};
    $('#map-seed').onchange=e=>{design.seed=Number(e.target.value);lastShuffleSeed=null;saveDraft();updateStatus();};
    document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{layer=Number(b.dataset.layer);selected=0;dungeon();});
    $('#shuffle-map').onclick=()=>{
      const seed=design.seed===lastShuffleSeed?crypto.getRandomValues(new Uint32Array(1))[0]>>>1:design.seed;
      design=randomize(seed,$('#map-geometry').value);
      lastShuffleSeed=design.seed;
      selected=0;saveDraft();dungeon();toast('四层房间与通道已重新排布。');
    };
    $('#export-map').onclick=()=>{const errors=validate(design);if(errors.length){toast(errors[0]);return;}download(design,'emberfall-dungeon.json');toast('地图已导出。在游戏营地按F6载入。');};
    $('#import-map').onclick=()=>$('#map-file').click();
    $('#map-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>65536)throw new Error('地图文件超过64KB。');const data=JSON.parse(await file.text());const errors=validate(data);if(errors.length)throw new Error(errors[0]);design=data;layer=0;selected=0;saveDraft();dungeon();toast('地图已载入，可以继续修改。');}catch(error){toast(error.message||'无法读取地图JSON。');}};
    drawMap();inspector();updateStatus();
  }
  const outlines={cistern:'-50,40 -55,-10 -35,-40 35,-40 55,-10 50,40',garden:'-50,40 -50,-20 -25,-47 25,-47 50,-20 50,40',terraces:'-55,40 -55,0 -28,0 -28,-40 15,-40 15,-20 55,-20 55,40',gallery:'-52,40 -52,-43 52,-43 52,40',vault:'-46,40 -53,-5 -26,-44 23,-44 53,-5 46,40',crossing:'-53,40 -55,-8 -30,-38 -10,-30 -5,10 5,10 10,-36 30,-47 55,-16 53,40',bridge:'-55,40 -55,-15 -28,-41 36,-41 55,-15 55,40',shaft:'-51,40 -51,-5 -23,-5 -23,-48 23,-48 23,-5 51,-5 51,40'};
  function hasEdge(a,b){return design.layers[layer].edges.some(e=>e.includes(a)&&e.includes(b));}
  function routeCount(floor,entry){
    const goal=5+floor.exit_col;
    const reachable=blocked=>{
      const seen=new Set([entry]),queue=[entry];
      for(let i=0;i<queue.length;i++){
        const here=queue[i];
        for(const [a,b] of floor.edges){
          const next=here===a?b:here===b?a:-1;
          if(next>=0&&next!==blocked&&!seen.has(next)){seen.add(next);queue.push(next);}
        }
      }
      return seen.has(goal);
    };
    // A direct door counts as one route. To find a second, test the remainder.
    if(floor.edges.some(([a,b])=>(a===entry&&b===goal)||(b===entry&&a===goal))){
      const rest=floor.edges.filter(([a,b])=>!((a===entry&&b===goal)||(b===entry&&a===goal)));
      return 1+Number(routeCount({...floor,edges:rest},entry)>0);
    }
    if(!reachable(-1))return 0;
    for(let room=0;room<10;room++){
      if(room!==entry&&room!==goal&&!reachable(room))return 1;
    }
    return 2;
  }
  function drawMap(){
    const svg=$('#blueprint'),floor=design.layers[layer],pos=n=>[95+(n%5)*185,115+Math.floor(n/5)*175];
    let content='';
    for(let a=0;a<10;a++)for(const b of neighbors(a).filter(b=>b>a)){
      const p=pos(a),q=pos(b),on=hasEdge(a,b);
      content+=`<line class="map-line ${on?'':'off'}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/><line tabindex="0" role="button" aria-label="${on?'关闭':'连接'}房间${a+1}和${b+1}" class="map-line-hit" data-edge="${a},${b}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
    }
    floor.rooms.forEach((room,i)=>{
      const [x,y]=pos(i),flags=[];
      if(i===(layer===0?design.spawn_col:design.layers[layer-1].exit_col))flags.push([layer===0?'出生':'入口','#527b73']);
      if(design.gate.layer===layer&&design.gate.node===i)flags.push(['信标','#456b94']);
      if(design.shrine.layer===layer&&design.shrine.node===i)flags.push(['遗迹石台','#8a6b9b']);
      content+=`<g tabindex="0" role="button" aria-label="${roomNames[room.variant]} 房间${i+1}" class="room-node ${i===selected?'selected':''}" data-room="${i}" transform="translate(${x},${y})"><rect class="tile" x="-72" y="-66" width="144" height="130" rx="5"/><polygon points="${outlines[room.variant]}" transform="translate(0,-8) scale(${room.mirror?-0.65:0.65},.65)" fill="${['#a7c4b3','#c8b397','#b4a9c5','#a1b9ce'][layer]}" stroke="#587282" stroke-width="2"/><text x="0" y="40" text-anchor="middle" font-size="15" fill="#203d54">${roomNames[room.variant]}</text>${room.mirror?'<text x="58" y="-43" text-anchor="middle" font-size="11" fill="#647784">镜</text>':''}${flags.map(([label,color],f)=>`<rect x="${-65+f*44}" y="-62" width="41" height="20" fill="${color}" rx="2"/><text x="${-44+f*44}" y="-48" text-anchor="middle" font-size="12" fill="white">${label}</text>`).join('')}</g>`;
      if(i===5+floor.exit_col)content+=`<g transform="translate(${x},${y+88})"><path d="M-25 0h50" stroke="#b39252" stroke-width="3"/><text x="0" y="25" text-anchor="middle" font-size="14" fill="#7b6138">壁炉与层间出口</text></g>`;
    });
    svg.innerHTML=content;
    svg.querySelectorAll('[data-room]').forEach(node=>{node.onclick=()=>{selected=Number(node.dataset.room);drawMap();inspector();};node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();node.click();}};node.oncontextmenu=e=>{e.preventDefault();const index=Number(node.dataset.room);floor.rooms[index].mirror=!floor.rooms[index].mirror;selected=index;changed();};});
    svg.querySelectorAll('[data-edge]').forEach(line=>{line.onclick=()=>{const [a,b]=line.dataset.edge.split(',').map(Number),index=floor.edges.findIndex(e=>e.includes(a)&&e.includes(b));if(index>=0)floor.edges.splice(index,1);else floor.edges.push([a,b]);changed();};line.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();line.click();}};});
  }
  function inspector(){
    const room=design.layers[layer].rooms[selected];
    $('#map-inspector').innerHTML=`<h3>房间${selected+1}</h3><label>房间结构<select id="room-kind">${D.room_types.map(t=>`<option value="${t}" ${room.variant===t?'selected':''}>${roomNames[t]}</option>`).join('')}</select></label><label class="check-label"><input id="room-mirror" type="checkbox" ${room.mirror?'checked':''}>水平镜像</label>${layer===0&&selected<5?'<button id="set-spawn" class="secondary">设为出生房</button>':''}${selected>=5?'<button id="set-exit" class="secondary">设为本层出口</button>':''}<button id="set-gate" class="secondary">放置撤离信标</button><button id="set-shrine" class="secondary">放置遗迹石台</button><p class="inspector-note">每层保留十个房间。出口设在下排房间，安全屋与壁炉会自动接在出口之后。</p>`;
    $('#room-kind').onchange=e=>{room.variant=e.target.value;changed();};$('#room-mirror').onchange=e=>{room.mirror=e.target.checked;changed();};
    if($('#set-spawn'))$('#set-spawn').onclick=()=>{design.spawn_col=selected;changed();};
    if($('#set-exit'))$('#set-exit').onclick=()=>{design.layers[layer].exit_col=selected-5;changed();};
    $('#set-gate').onclick=()=>{design.gate={layer,node:selected};changed();};$('#set-shrine').onclick=()=>{design.shrine={layer,node:selected};changed();};
  }
  function updateStatus(){
    const errors=validate(design),status=$('#map-status');
    status.classList.toggle('error',errors.length>0);
    const entry=layer===0?design.spawn_col:design.layers[layer-1].exit_col;
    status.textContent=errors.length?errors.join('\n'):(routeCount(design.layers[layer],entry)===2?'本层有两条独立路线通往壁炉。':'本层只有一条独立路线通往壁炉。');
    $('#export-map').disabled=errors.length>0;
  }
  function changed(){saveDraft();drawMap();inspector();updateStatus();}
  function randomize(seed,geometry='wandering'){
    seed=Number.isSafeInteger(seed)&&seed>=0&&seed<=2147483647?seed:741209;
    let word=seed;const random=()=>{word=(word+0x6D2B79F5)|0;let n=Math.imul(word^(word>>>15),1|word);n^=n+Math.imul(n^(n>>>7),61|n);return ((n^(n>>>14))>>>0)/4294967296;};
    const data=copy(D.default_design);data.seed=seed;data.name=design.name||'我的四层禁区';
    data.geometry=['classic','expedition','wandering'].includes(geometry)?geometry:'wandering';
    const pick=options=>options[Math.floor(random()*options.length)];
    if(data.geometry==='wandering')data.spawn_col=pick([0,1,2,3,4]);
    let entry=data.spawn_col;
    for(const floor of data.layers){
      const bag=[...D.room_types];
      for(let i=bag.length-1;i;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
      floor.rooms=Array.from({length:10},(_,i)=>({variant:bag[i]||pick(bag),mirror:random()<.5}));
      const exit=pick([0,1,2,3,4].filter(col=>Math.abs(entry-col)>=2));
      floor.exit_col=exit;
      floor.edges=[];
      const reached=new Set();
      const connect=(a,b)=>{floor.edges.push([Math.min(a,b),Math.max(a,b)]);reached.add(a);reached.add(b);};
      connect(entry,entry+5);
      connect(exit,exit+5);
      const step=Math.sign(exit-entry);
      for(let col=entry;col!==exit;col+=step){
        connect(col,col+step);
        connect(col+5,col+step+5);
      }
      while(reached.size<10){
        const frontier=[];
        for(const a of reached)for(const b of neighbors(a))if(!reached.has(b))frontier.push([a,b]);
        connect(...pick(frontier));
      }
      const unused=[];
      for(let a=0;a<10;a++)for(const b of neighbors(a)){
        if(a<b&&!floor.edges.some(([u,v])=>u===a&&v===b))unused.push([a,b]);
      }
      if(unused.length)connect(...pick(unused));
      floor.edges.sort(([a,b],[c,d])=>a-c||b-d);
      entry=exit;
    }
    return data;
  }
  window.EmberWorkshop={mount,validate,randomize,neighbors,routeCount,getDesign:()=>copy(design)};
})();
