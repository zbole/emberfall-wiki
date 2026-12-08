/* Generated game data remains read-only. UI state and personal drafts stay local. */
(() => {
  'use strict';
  const D=window.EMBERFALL_DATA, $=s=>document.querySelector(s);
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=(v,unit='')=>Number.isFinite(Number(v))?`${Number(Number(v).toFixed(3))}${unit}`:'—';
  const signed=(v,unit='秒')=>Number.isFinite(Number(v))?`${Number(v)>0?'+':''}${number(v,unit)}`:'—';
  const names={home:'营地藏书箱',spells:'法术',wands:'魔杖',enemies:'禁区生物',materials:'材料',perks:'天赋与增益',guide:'探索与规则',workshop:'地图工坊',story:'主线与势力',about:'关于资料'};
  const categories={projectile:'投射',modifier:'修正',multicast:'多重施法',static_projectile:'驻留法术',utility:'辅助',passive:'被动',other:'特殊',trigger:'触发投射',timer:'定时投射'};
  const icons={home:'⌂',spells:'✧',wands:'╱',enemies:'♞',materials:'▧',perks:'✦',guide:'▤',story:'♧',workshop:'⌘'};
  const roomNames={cistern:'蓄水池',garden:'尖顶温室',terraces:'阶梯工坊',gallery:'双层回廊',vault:'斜壁密库',crossing:'双洞交汇',bridge:'悬桥',shaft:'竖井'};
  const state={page:'home',query:'',category:'all',playable:true,sort:'default',index:0};
  const spellMap=new Map(D.spells.map(s=>[s.id,s]));
  const catalogs={spells:D.spells,wands:D.wands,enemies:D.enemies,materials:D.materials,perks:D.camp_perks};
  const perkGroups={explore:'探索与移动',survival:'生存与免疫',casting:'施法'};
  const perkIcon=p=>`<span class="spell-icon-frame"><span class="perk-icon" aria-hidden="true" style="background-position:-${(p.icon_index%7)*48}px -${Math.floor(p.icon_index/7)*48}px"></span></span>`;
  const canStack=p=>p.stackable?'可叠加':'单次生效';
  const readable=id=>spellMap.get(String(id).replace(/^noita:/,''))?.name||id;
  const icon=(spell,size=48)=>{
    if(!spell)return '';
    const index=spell.icon_index,k=size/64;
    return `<span class="spell-icon" role="img" aria-label="${escape(spell.name)}图标" style="width:${size}px;height:${size}px;background-position:${-(index%16)*64*k}px ${-Math.floor(index/16)*64*k}px;background-size:${1024*k}px ${D.icon_rows*64*k}px"></span>`;
  };
  function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2800);}
  function category(s){return ['modifier','multicast','utility','passive','other'].includes(s.category)?'modifier':'projectile';}
  function getTags(s){const tags=[];const p=s.projectile||{};if(p.trigger_mode||/TRIGGER|TIMER|trigger|timer/.test(s.id))tags.push('触发');if(p.self_hit||s.self_damage)tags.push('可能伤己');if(s.destroys_terrain||p.destroys_terrain)tags.push('破坏地形');return tags;}
  function setPage(page){if(!names[page])page='home';state.page=page;state.index=0;state.category='all';state.sort='default';state.query=$('#search').value.trim();$('#sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');window.scrollTo({top:0});render();}
  function navigate(page){if(location.hash===`#${page}`)setPage(page);else location.hash=page;}
  function header(title,description){return `<h1>${title}</h1><p class="lede">${description}</p>`;}
  function render(){
    $('#breadcrumb').textContent=names[state.page];
    document.title=`${names[state.page]} · 余烬秘院百科`;
    $('#nav').innerHTML=Object.keys(icons).map(id=>`<a href="#${id}" ${state.page===id?'aria-current="page"':''} class="${state.page===id?'active':''}"><span aria-hidden="true" class="nav-symbol">${icons[id]}</span>${names[id]}</a>`).join('');
    if(state.page==='home')home();else if(Object.hasOwn(catalogs,state.page))catalog();else if(state.page==='workshop')window.EmberWorkshop?.mount();else if(state.page==='guide')guide();else if(state.page==='story')story();else about();
  }
  function home(){
    const count=D.spells.filter(s=>s.playable).length;
    $('#content').innerHTML=`<section class="cover"><div class="cover-copy"><h1>余烬秘院百科</h1><p>录取信还在催你报到。<br>可那座学校，已经失守了。</p><div class="quick-links"><a class="primary" href="#spells">查找法术</a><a class="secondary" href="#workshop">设计我的地图</a></div><p class="cover-caption">游戏资料随版本同步 · 当前 v${escape(D.version)}</p></div><div class="cover-picture" role="img" aria-label="格兰芬多旧书库的窄窗、练习台与开放长廊"></div></section>
      <div class="section-heading"><h2>从这里翻开</h2><a href="#guide">第一次进入禁区</a></div><div class="catalog-home">
      ${[['spells','咒',`${count}种可用法术，查看耗魔、冷却与触发条件`,`${count}条`],['wands','杖','学院初始杖和各具机制的练习配方',`${D.wands.length}条`],['enemies','兽','认出攻击前兆，了解阵营和死亡残留',`${D.enemies.length}种`],['materials','石','燃烧、腐蚀、重力与可以破坏的墙',`${D.materials.length}种`],['perks','印','祭坛三选一、叠加规则与夜市永久强化',`${D.camp_perks.length}项`]].map(([id,glyph,text,c])=>`<a href="#${id}"><span class="book-icon" aria-hidden="true">${glyph}</span><div><h3>${names[id]}</h3><p>${text}</p></div><b>${c}</b></a>`).join('')}</div>
      <aside class="study-note"><div><h3>你也可以成为地图设计师</h3><p>在地图工坊拼接四层禁区，再回到地下图书馆载入试玩。<a href="#story">阅读主线与势力</a>，了解这片营地为什么必须留下来。</p></div></aside>`;
  }
  function catalog(){
    const type=state.page;
    const descriptions={spells:'使用游戏里的学院名称、旧名称或法术ID搜索。词条中的数值对应本游戏。',wands:'挑一根想玩的魔杖，在练习场试用齐发追踪、定时流星、旋转护身弹或其他配方。随机法杖的组合随种子变化。',enemies:'先看蓄力前兆，再决定闪避或还击。不同阵营的野怪也会互相攻击。',materials:'地形本身也是战斗的一部分。水、火、油、岩浆和酸液会影响周围环境。',perks:'每个单人营地可选一项祭坛天赋。按名称检索或点击词条，查看实际效果、叠加规则与牌库张数。'};
    let filters='';
    if(type==='spells')filters=`<label class="visually-hidden" for="category">法术分类</label><select id="category"><option value="all">全部法术</option><option value="projectile">投射</option><option value="modifier">修正</option><option value="trigger">触发法术</option><option value="destruction">破坏地形</option></select><label class="check-label"><input type="checkbox" id="playable" ${state.playable?'checked':''}>只看已实装</label><label class="visually-hidden" for="sort">排序</label><select id="sort"><option value="default">目录顺序</option><option value="mana">耗魔从低到高</option><option value="delay">施法修正从小到大</option><option value="name">按名称</option></select>`;
    if(type==='wands')filters='<label class="visually-hidden" for="category">魔杖来源</label><select id="category"><option value="all">全部魔杖</option><option value="practice">练习场配方</option><option value="school">学院初始杖</option></select>';
    if(type==='enemies')filters='<label class="visually-hidden" for="category">生物阵营</label><select id="category"><option value="all">全部阵营</option><option value="学院守卫">学院守卫</option><option value="禁区生物">禁区生物</option></select>';
    if(type==='materials')filters='<label class="visually-hidden" for="category">材料性质</label><select id="category"><option value="all">全部材料</option><option value="solid">实体材料</option><option value="dynamic">会流动或变化</option><option value="emissive">自带光照</option></select>';
    if(type==='perks')filters=`<label class="visually-hidden" for="category">天赋分类</label><select id="category"><option value="all">全部天赋</option>${Object.entries(perkGroups).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select>`;
    const introduction=type==='perks'?'<p class="perk-intro">在层底篝火旁按 <kbd>E</kbd> 扎营，再到祭坛按 <kbd>E</kbd>。从三个不同天赋中选一个，右侧层门才会打开。已选天赋会带到下一层，在出征结算时清空，包括首次击败史莱姆王回书库。夜市的永久强化会保存在存档中。</p>':'';
    $('#content').innerHTML=header(names[type],descriptions[type])+introduction+`<div class="filters">${filters}<span class="results-count" id="result-count"></span></div><div class="table-wrap" id="catalog-table"></div><div id="pagination"></div>`+(type==='perks'?permanentBuffs():'');
    $('#category').value=state.category;
    if($('#sort'))$('#sort').value=state.sort;
    $('#category').onchange=e=>{state.category=e.target.value;state.index=0;drawResults();};
    if($('#sort'))$('#sort').onchange=e=>{state.sort=e.target.value;state.index=0;drawResults();};
    if($('#playable'))$('#playable').onchange=e=>{state.playable=e.target.checked;state.index=0;drawResults();};
    drawResults();
  }
  function results(){
    let values=catalogs[state.page].filter(s=>`${s.name} ${s.source_name||''} ${s.name_en||''} ${s.id} ${s.description||s.effect||''}`.toLocaleLowerCase().includes(state.query.toLocaleLowerCase()));
    if(state.page==='spells'){
      if(state.playable)values=values.filter(s=>s.playable);
      if(state.category==='trigger')values=values.filter(s=>getTags(s).includes('触发'));
      else if(state.category==='destruction')values=values.filter(s=>getTags(s).includes('破坏地形'));
      else if(state.category!=='all')values=values.filter(s=>category(s)===state.category);
    }else if(state.category!=='all')values=values.filter(s=>['wands','perks'].includes(state.page)?s.group===state.category:state.page==='enemies'?s.faction===state.category:s[state.category]);
    if(state.sort==='mana')values.sort((a,b)=>(a.mana??0)-(b.mana??0));
    if(state.sort==='delay')values.sort((a,b)=>(a.cast_delay??0)-(b.cast_delay??0));
    if(state.sort==='name')values.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
    return values;
  }
  function drawResults(){
    const items=results(),start=state.index*40,page=items.slice(start,start+40);
    $('#result-count').textContent=`${items.length}条结果${state.query?` · “${state.query}”`:''}`;
    const headers={spells:['法术','类型','耗魔','施法修正','地形'],wands:['魔杖','容量','魔力','恢复速度','咒序'],enemies:['生物','生命','单次伤害','蓄力','阵营'],materials:['材料','形态','运动','光照','性质'],perks:['天赋','效果','叠加']}[state.page];
    let rows=page.map(s=>{
      let info='';
      if(state.page==='spells')info=`<td><div class="item-name"><span class="spell-icon-frame">${icon(s)}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.source_name||s.id)} ${!s.playable?'<span class="pill archive">尚未实装</span>':''}</small></div></div></td><td>${categories[s.category]||'特殊'}</td><td>${number(s.mana)}</td><td>${signed(s.cast_delay,'s')}</td><td>${s.destroys_terrain?'可破坏':s.terrain_behavior==='enable'?'增强破坏':'依组合'}</td>`;
      if(state.page==='wands')info=`<td><div class="item-name"><span class="wand-swatch" style="color:${escape(s.color)}" aria-hidden="true">╱✧</span><div><strong>${escape(s.name)}</strong><small>${escape(s.trait||'学院初始杖')}</small></div></div></td><td>${s.stats?.capacity??'—'}格</td><td>${number(s.stats?.mana_max)}</td><td>${number(s.stats?.mana_regen,'/s')}</td><td>${s.stats?.shuffle?'乱序':'顺序'}</td>`;
      if(state.page==='enemies')info=`<td><div class="item-name"><span class="book-icon" aria-hidden="true">${s.id==='magma_slime'?'焰':s.id==='acid_roamer'?'蚀':'兽'}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.id)}</small></div></div></td><td>${number(s.health)}</td><td>${number(s.damage)}</td><td>${number(s.windup,'s')}</td><td>${s.faction}</td>`;
      if(state.page==='materials')info=`<td><div class="item-name"><span class="book-icon" aria-hidden="true">${escape(s.name[0])}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.key)}</small></div></div></td><td>${s.solid?'实体':'可穿过'}</td><td>${s.dynamic?'动态':'静态'}</td><td>${s.emissive?'发光':'不发光'}</td><td>${escape(s.description).slice(0,30)}${s.description.length>30?'…':''}</td>`;
      if(state.page==='perks')info=`<td><div class="item-name perk-name">${perkIcon(s)}<div><strong>${escape(s.name)}</strong><small>${escape(s.name_en)}</small></div></div></td><td>${escape(s.effect)}</td><td><span class="perk-stack">${canStack(s)}</span></td>`;
      return `<tr class="entry-row" tabindex="0" role="button" aria-label="查看${escape(s.name)}" data-detail="${escape(s.id)}">${info}</tr>`;
    }).join('');
    $('#catalog-table').innerHTML=items.length?`<table><thead><tr>${headers.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`:'<div class="empty"><strong>没有找到这个词条</strong>试试简短的名称、原名或编号，也可以调整筛选条件。</div>';
    const total=Math.max(1,Math.ceil(items.length/40));
    $('#pagination').innerHTML=`<div class="pagination"><span>第${state.index+1} / ${total}页</span><div><button class="secondary" id="previous" ${state.index===0?'disabled':''}>上一页</button><button class="secondary" id="next" ${state.index+1>=total?'disabled':''}>下一页</button></div></div>`;
    $('#previous').onclick=()=>{state.index--;drawResults();};$('#next').onclick=()=>{state.index++;drawResults();};
    document.querySelectorAll('[data-detail]').forEach(row=>{row.onclick=()=>openDetail(state.page,row.dataset.detail);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();row.click();}};});
  }
  function stats(entries){return `<div class="stats-grid">${entries.map(([label,value])=>`<div class="stat"><span>${label}</span><b>${escape(value)}</b></div>`).join('')}</div>`;}
  function openDetail(type,id,changeRoute=true){
    const s=catalogs[type]?.find(v=>String(v.id)===String(id));if(!s)return;
    if(changeRoute)history.pushState(null,"",`#${type}/${encodeURIComponent(id)}`);
    let content='',visual='';
    if(type==='spells'){
      visual=`<span class="spell-icon-frame">${icon(s)}</span>`;
      const p=s.projectile||{},notes=getTags(s);
      content=stats([['类型',categories[s.category]||'特殊'],['法力消耗',number(s.mana)],['投射物伤害',number(p.damage??s.damage)],['投射物速度',number(p.speed)],['施法延迟修正',signed(s.cast_delay)],['充能延迟修正',signed(s.recharge??s.recharge_delay??s.recharge_time)],['散射修正',signed(s.spread,'°')],['破坏地形',s.destroys_terrain?'可以':s.terrain_behavior==='enable'?'增强后续弹体':'由组合决定']]);
      if(p.trigger_mode)notes.push(`触发时机：${({hit:'碰撞命中',timer:'定时',expiry:'寿命结束',bounce:'弹跳',proximity:'靠近目标',distance:'行进距离',apex:'最高点'})[p.trigger_mode]||p.trigger_mode}；载荷抽取 ${p.payload_draws??1} 张。`);
      if(!s.playable)notes.unshift('这是资料条目，当前游戏尚未实装，不能在组装台选择。');
      if(p.self_hit)notes.push('发射前留出安全距离；自己的危险法术仍可能伤到自己。');
      if(notes.length)content+=`<div class="detail-notes"><h3>使用时留意</h3><ul>${notes.map(n=>`<li>${escape(n)}</li>`).join('')}</ul></div>`;
    }else if(type==='wands'){
      visual=`<span class="wand-swatch" style="color:${escape(s.color)}">╱✧</span>`;
      content=stats([['容量',`${s.stats?.capacity}格`],['咒序',s.stats?.shuffle?'乱序':'顺序'],['魔力上限',number(s.stats?.mana_max)],['魔力恢复',number(s.stats?.mana_regen,'/s')],['基础施法延迟',number(s.stats?.cast_delay,'秒')],['基础充能时间',number(s.stats?.recharge_time,'秒')],['每次抽取',number(s.stats?.spells_per_cast,'张')],['散射',number(s.stats?.spread,'°')]]);
      content+='<h3>预装咒序</h3><div class="related-slots">'+(s.slots||[]).filter(Boolean).map(id=>`<button class="slot-link" title="${escape(readable(id))}" data-spell="${escape(id)}">${icon(spellMap.get(id),40)}</button>`).join('')+'</div>';
      if(s.example_only)content+='<p class="detail-notes">这是种子741209生成的样例，并不代表所有同名魔杖。实际属性请以捡到的那一把为准。</p>';
    }else if(type==='perks'){
      visual=perkIcon(s);
      content=stats([['类型',perkGroups[s.group]],['叠加',canStack(s)],['单趟牌库',`${s.tickets} 张`],['获取','单人营地祭坛']]);
      content+=`<div class="detail-notes"><h3>实战规则</h3><p>${escape(s.note)}</p><p>同名候选卡要在不同营地遇到。同一层只能领取一项。</p></div>`;
    }else if(type==='enemies')content=stats([['生命',number(s.health)],['单次直接伤害',number(s.damage)],['攻击前摇',number(s.windup,'秒')],['攻击恢复',number(s.recovery,'秒')],['攻击距离',number(s.range,'像素')],['阵营',s.faction],['地形破坏','普通材质可破坏']]);
    else content=stats([['实体碰撞',s.solid?'有':'无'],['材料运动',s.dynamic?'动态模拟':'静态地形'],['天然光源',s.emissive?'是':'否'],['材料ID',s.key]]);
    $('#detail-content').innerHTML=`<div class="detail-title">${visual}<div><h2>${escape(s.name)}</h2><div class="detail-subtitle">${escape(s.source_name||s.name_en||s.key||s.id)}</div></div></div><p class="detail-description">${escape(s.description||s.effect||s.desc||s.hint||'')} ${s.playable===false?'<span class="pill archive">尚未实装</span>':''}</p>${content}<p class="detail-subtitle" style="margin-top:22px">余烬秘院 v${escape(D.version)}${type==='spells'?' · 法术面板为基础数据，实际施法受修正、载荷和魔杖特性影响。':''}</p>`;
    $('#detail-content').querySelectorAll('[data-spell]').forEach(b=>b.onclick=()=>openDetail('spells',b.dataset.spell));
    if(!$('#detail').open)$('#detail').showModal();
  }
  function permanentBuffs(){
    return `<section class="perk-permanent" aria-labelledby="permanent-title"><h2 id="permanent-title">永久强化</h2><p>在夜市购买。升一级，价格增加一次初价。首胜获得的扫帚与护盾也会随存档保留。</p><dl>${D.camp_services.map(s=>`<dt>${escape(s.name)} <small>${number(s.base_price,' 金起')} · 最多 ${s.max_rank} 级</small></dt><dd>${escape(s.description)}</dd>`).join('')}</dl><p><a href="#story">查看首胜奖励</a></p></section>`;
  }
  function floorRewards(){
    return (D.night_bosses||[]).map((boss,i)=>`<section><h3>第 ${i+1} 层 · ${escape(boss.name)}</h3><p>${number(boss.base_health)} 生命 · 首胜获得${escape(boss.reward)}。${escape(boss.detail)}</p></section>`).join('');
  }
  function guide(){
    $('#content').innerHTML=header('探索与规则','从地下图书馆出发，再到自己搭配触发杖，了解一次出征的规则。')+`<div class="guide-layout"><article class="guide-body"><h2 id="guide-start">第一次出征</h2><p>启动时有三个固定存档槽。点空槽选择难度后进入书库，新档默认选中「见习」。名字按位置默认为「存档1」「存档2」「存档3」，以后可以改名。新档默认使用三格顺序杖。在书库走到艾烬身旁按 E 交谈，可选择普通顺序杖、两根四格乱序杖或第四款「紫杉木·凝星」。凝星有三个顺序槽，按住左键时星光会聚到杖尖，镜头逐渐拉近。约 1.2 秒蓄满，松开才施法。满蓄投射物造成三倍伤害。在自由练习的既定魔杖中也能试用。点已有存档继续。删除后该位置腾空。旧版多出的存档可在「旧存档」中打开，在离线书库按 Esc 可以换档。体验版在艾烬身旁按 E，选择「体验 · 超级机枪杖」，可在书库或单人禁区试射预装的虹光追踪组合。你和艾烬从格兰芬多地下书库出发。新档只开放白天探索。跟着日出铜牌，按住 D 或 → 走出右侧长廊。第一次出征会进入教学房。取回残页后，把触发箭装进第一格，教学借给你的辉光爆破装进第二格。瞄准铜靶，亲眼看看爆炸发生在哪里。装卡时会列出法杖的基础延迟、法术卡的修正、整轮充能时间和本次耗魔。</p><div class="key-line"><kbd>A</kbd> <kbd>D</kbd> 贴地骑行，<kbd>E</kbd> 互动，<kbd>J</kbd> 打开日志。战局中用鼠标瞄准施法，<kbd>空格</kbd> 拉升扫帚，<kbd>Tab</kbd> 改装，默认 <kbd>右键</kbd> 横扫物体。打开 Esc 设置可更换扫击备用键，并调整画面、音量和阅读速度。</div><section id="guide-home"><h2>格兰芬多地下书库</h2><p>第一次安营以后，回书库可使用练习台等设施。打开 Tab 的「伙伴魔杖」，选左侧法术，再点伙伴的一个杖槽安装。依次点击两个杖槽可以交换位置。第二层首胜后，苔梨也可在这一页选为同行伙伴。</p><img class="room-screenshot" src="assets/home-inventory.png" alt="书库中的伙伴魔杖与法术卡" loading="lazy"></section><h2 id="guide-wand">一把杖，三种等待</h2><p><strong>施法延迟</strong>是这次施法后，到下一次施法之间的等待。魔杖有基础数值，读到的法术还会增加或减少它。</p><p><strong>充能时间</strong>是咒序读完一轮后，重新装好整副咒语需要的时间。快速读完所有槽位，不等于整根杖能一直连射。</p><p><strong>魔力</strong>是施法所需的资源。一次施法够蓝、持续射击不缺蓝，是两个问题。持续消耗高于恢复速度时，仍然会打空魔力。改装界面中的诊断会给出本游戏实际计算的结果。</p><p>投射物会随出手时的伤害变大，蓄力与伤害修正都算在内。爆炸和挖掘范围仍由各法术与尺寸修正决定。触发载荷按自己的伤害决定大小。</p><h2 id="guide-trigger">触发法术像一封信</h2><p>外层投射物负责把后面的咒语送到远处。碰触回响在命中时打开，钟摆回响按定时条件打开，余烬回响在寿命结束时打开。把多重施法和投射物放进载荷，就能在触发位置打出一组魔法。</p><p>修正一般作用于它随后读到的施法组；触发器的内外层有自己的读取范围。不要只把所有减冷却卡堆在一起，要看它们实际被哪一层读到了。</p><h2 id="guide-depth">四层禁区</h2><div class="theme-strip">${D.themes.map(n=>`<div>${escape(n)}</div>`).join('')}</div><p>新法杖只在层底夜市出售。靠近行商按 E，在「买法杖」页可以试射和买杖。单人能携带两把法杖，按 1 或 2 切换。「买法术」页单独出售三张咒页，付金后收入法术袋，也可以装给伙伴。野怪和首领挨打时会出现受击特效。每层有三段相连的禁区，共 30 间房。随机出征时，每层会生成不同的洞形。有的书厅围着连通中庭修起高台，有的区域由竖井贯穿，还有的沿大断层向下倾斜。沿主路找到层底平台，也可以绕进物资更好的支路。正式单人出征会遇到随机生成的遗迹。厚木梁把房间连在一起，烧掉支撑后可能露出下面的密道。手动机关仍可用在自制地图中。</p><img class="room-screenshot" src="assets/expedition-rooms.jpg" alt="四层禁区机关房的游戏实景" loading="lazy"><p>抵达层底平台，走近火堆按 <kbd>E</kbd> 安营。入夜后行商开张，靠近按 E 交易。单人营地的篝火旁有一座祭坛，按 E 可从三个天赋中选一个。选定后右侧入口开启，走到尽头挑战层间守卫。<a href="#perks">查阅天赋效果和叠加规则</a>。</p><p>双人从书库告示板组队，在火堆旁各按一次 E。两人可以分开交易，右端会合后一起挑战。一人倒下仍可继续，两人全灭一起回书库。</p><h3>夜市的黄金和法术</h3><p>白天收集的黄金在安营时入账。夜市收购散装法术，有限次法术的售价随剩余次数变化。魔杖上装好的法术会随杖带入首领房。其余未出售的法术最多带入 64 张，多出的留在库存。</p><p>夜市可为伙伴的法杖加槽，也可强化小史莱姆。打赢史莱姆王后，王体里会露出一只睡着的小史莱姆。和艾烬说话可带它回家，也可稍后回书库再收养。<a href="#perks">查看永久强化和价格</a>。</p><h3>层间首领战</h3><p>单人通常在获胜后带着两把法杖、剩余法术和已选天赋进下一层。首次打赢史莱姆王会先回书库，再从第一层出发。若在首领房落败，你会回到书库，从第一层重来。每趟正式出征结束，随机从本趟取得的法术中留下一张。空手而归时会从出发用的基础杖上留下一张。下次正式出发自动随身携带，双人分别结算。黄金、首胜奖励和夜市升级保留。</p><p><a href="#story">查看四层守卫与各层首胜奖励</a></p><h2 id="guide-pages">寻找法术书残页</h2><p>每次正常出征会生成新的房间和路线。击败小怪后会掉出金块，走过即可拾取。怪物出没的位置越深，金块价值越高。每层藏有三到四张法术书残页，其中一张可在厚木梁下的密室找到，走近即会翻开，指向符文可看属性。点击或按 1、2、3 选走一个法术，按 Esc 合上后可回来再选。教学房的残页固定给触发箭。单人禁区沿途也有可独立拾取的法术符，走近自动获得一张法术。左下角的小地图会记住走过的路。薄荷色三角是自己，琥珀菱形是发现的机关，淡紫书页是发现的残页，浅绿十字是法术符，已使用的标记变灰。双人各自记录所见。按 Tab 摊开魔法书，指向图标查看属性，按编号往格子里装卡。顺序杖按编号抽取，乱序杖每轮打乱卡片。齐发法术会多抽卡，触发弹把后续抽到的法术带到落点。借纹可以重复本次施法已读过的上一张常驻修正，并支付那张卡的耗魔。右页可筛选飞星、引信、破界、织咒四套法术。两人同行时，同一张残页只可由一人收取。成功带回的法术也可以装进伙伴的魔杖。</p><p>林冠接渡站的整跨木桥可以烧穿，下面是装卸坑。温室在苗床之间留有水渠，上方还有干栈道。后面的设施也各有走法，详见<a href="#story">十二处设施与通路</a>。</p><img class="room-screenshot" src="assets/spellbook-page.png" alt="禁区走廊里有一张带红蜡印的法术残页。" loading="lazy"><h2 id="guide-environment">把场景也当成武器</h2><p>野怪可以打碎普通地形。靠近并瞄准瓶罐，按右键挥扫帚可将它挑过低台阶。露在土外的瓶肩也能扫中。燃气罐受击会漏气、飞行或爆炸，打断锁链便会落下。木头被火一点点烧毁；金属挡得住常规爆炸与酸液。水、酸液、油和岩浆会连贯加速下落，落地铺开，不再被切成横向薄片；水与酸液会混出不同浓度，颜色、伤害与腐蚀强度随浓度变化；混合保留酸量。水或酸性溶液碰到岩浆会冒蒸汽，把接触的岩浆凝固成可挖开的岩石。油浮在水和酸液上，碰到岩浆则燃烧。沙子掩埋会扣血，水能洗掉危险，怪物互杀后留下的酸液与岩浆仍然存在。</p><h2 id="guide-own-map">设计自己的地图</h2><p><a href="#workshop">禁区拼接工坊</a>会生成可载入游戏的JSON地图。回到营地按<kbd>F6</kbd>打开文件，走出右侧长廊便能试玩。3D学院及其布局编辑器已停用；禁区地图工坊继续可用。</p></article><aside class="guide-aside"><h3>本页目录</h3>${[['guide-home','格兰芬多书库'],['guide-start','准备与出发'],['guide-wand','冷却与魔力'],['guide-trigger','理解触发载荷'],['guide-depth','安营、夜市与层门'],['guide-pages','法术书残页'],['guide-environment','环境互动'],['guide-own-map','自己设计地图']].map(([id,name])=>`<a href="#${id}" data-scroll="${id}">${name}</a>`).join('')}</aside></div>`;
    document.querySelectorAll('[data-scroll]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.scroll).scrollIntoView({block:'start'});});
  }
  function story(){
    const factions=D.factions||[],intro=D.story_intro||[],plan=D.camp_plan||[];
    const itinerary=(D.story_chapters||[]).map((chapter,index)=>`<section><h3>第 ${index+1} 层 · ${escape(chapter.title)}</h3><p>${escape(chapter.lead)}</p><ul>${chapter.sites.map((site,i)=>`<li><strong>${escape(site)}</strong> ${escape(chapter.routes[i])}</li>`).join('')}</ul></section>`).join('');
    $('#content').innerHTML=header(D.story_title,'一封迟到的录取信，一份被改写的名册。')+`<article class="guide-body"><h2>烧不掉的录取信</h2>${intro.map((line,i)=>`<p${i===4?' class="key-line"':''}>${escape(line)}</p>`).join('')}<h2>火光之外，谁在争夺学校</h2>${factions.map(f=>`<section><h3 style="border-left:4px solid ${escape(f.color)};padding-left:12px">${escape(f.name)}</h3><p class="muted">${escape(f.origin)} · ${escape(f.kind)}</p><p>${escape(f.line)}</p></section>`).join('')}<h2>通往点名炉的四章</h2>${itinerary}<h2>随身日志与书库</h2><p>按 J 可以在书库、禁区和首领战时翻看这封信。走近十二处旧建筑的铜铭牌，会把现场记录存进「地宫见闻」。单人阅读时战斗暂停，合上日志后回到原来的界面。</p><img class="room-screenshot" src="assets/journal.png" alt="游戏内随身日志中的格兰芬多录取信" loading="lazy"><h2>四道层门的首胜奖励</h2>${floorRewards()}<p>史莱姆王起跳前会压低王冠，并标出落点。它会随血量降低追加连跳、震波和幼体。离开落点，越过贴地震波。王冠碎开时，两个分体会继续战斗；它们和场上剩余的幼体都倒下后才算胜利。</p><h2>法术搭配</h2><p>v0.49恢复原法术解释器、触发和多重施法、冷却与魔力计算、11种练习预设、新手引导、商店与魔杖搭配。资料共479条，其中243条可用。刚加入的四枚试作法术已经停用，不再出现在构筑、奖励或随机魔杖中。含试作法术的旧装备保留所有权与次数，可以保管和取回。</p><h2>跟着艾烬找到下一道层门</h2>${plan.map(p=>`<h3>${escape(p.name)}</h3><p>${escape(p.detail)}</p>`).join('')}<p>最终层胜利后，剩余散卡与当前杖上从禁区获得的法术会收入书库。返回书库可再度出征。</p></article>`;
  }
  function about(){
    $('#content').innerHTML=header('关于这本百科','这是余烬秘院自己的资料库，记录的是当前游戏真正使用的数据。')+`<article class="guide-body"><h2>资料如何更新</h2><p>法术、魔杖、怪物数值与材料性质从游戏目录导出。当前版本为v${escape(D.version)}，收录${D.spells.length}条法术资料，其中${D.spells.filter(s=>s.playable).length}条已经实装。默认检索隐藏尚未实装的条目。</p><p>随机魔杖样例注明种子；同名法杖不保证拥有相同属性。法术面板展示基础数据，组合后的效果以游戏中的施法预览和实际表现为准。</p><h2>自己的草稿</h2><p>网页地图草稿存储在浏览器本地。导出JSON可做独立备份，也可以在另一台设备导入。页面不会自动把你的草稿写进游戏目录。</p><h2>素材</h2><p>主角复用项目早先生成的紫帽像素学徒，以更大的尺寸绘制。教授、同学、档案员和工匠采用与学徒同画风的四帧像素图集。百科封面来自地下图书馆的实际游戏画面，法术图标沿用游戏自己的图标系统。</p><h2>本地使用</h2><p>本项目的<code>wiki/dist/index.html</code>也能直接离线打开。运行项目里的“更新百科.cmd”会重新导出最新游戏数据与图标。百科不需要API密钥。</p></article>`;
  }
  $('#global-search').onsubmit=e=>{e.preventDefault();if(!Object.hasOwn(catalogs,state.page))navigate('spells');else{state.query=$('#search').value.trim();state.index=0;drawResults();}};
  $('#search').oninput=()=>{state.query=$('#search').value.trim();state.index=0;if(Object.hasOwn(catalogs,state.page))drawResults();else if(state.query)navigate('spells');};
  $('#menu-toggle').onclick=()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));};
  function closeDetail(){if(location.hash.includes('/'))history.replaceState(null,'',`#${state.page}`);$('#detail').close();}
  $('.close-detail').onclick=closeDetail;$('#detail').addEventListener('cancel',()=>{if(location.hash.includes('/'))history.replaceState(null,'',`#${state.page}`);});$('#detail').onclick=e=>{if(e.target===$('#detail')){const r=$('#detail').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDetail();}};
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#search').focus();}if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');}});
  function route(){const [page,id]=location.hash.slice(1).split('/');if($('#detail').open)$('#detail').close();setPage(page||'home');if(id&&Object.hasOwn(catalogs,page))openDetail(page,decodeURIComponent(id),false);}
  window.addEventListener('hashchange',route);
  $('#edition').textContent=`游戏 v${D.version}`;$('#footer-version').textContent=`v${D.version}`;
  window.EmberWiki={D,$,escape,toast,roomNames,render,navigate,openDetail};
  document.addEventListener('DOMContentLoaded',route);
})();
