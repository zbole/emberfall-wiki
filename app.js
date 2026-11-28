/* Generated game data remains read-only. UI state and personal drafts stay local. */
(() => {
  'use strict';
  const D=window.EMBERFALL_DATA, $=s=>document.querySelector(s);
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=(v,unit='')=>Number.isFinite(Number(v))?`${Number(Number(v).toFixed(3))}${unit}`:'—';
  const signed=(v,unit='秒')=>Number.isFinite(Number(v))?`${Number(v)>0?'+':''}${number(v,unit)}`:'—';
  const names={home:'营地藏书箱',spells:'法术',wands:'魔杖',enemies:'禁区生物',materials:'材料',guide:'探索与规则',workshop:'地图工坊',story:'主线与势力',about:'关于资料'};
  const categories={projectile:'投射',modifier:'修正',multicast:'多重施法',static_projectile:'驻留法术',utility:'辅助',passive:'被动',other:'特殊',trigger:'触发投射',timer:'定时投射'};
  const icons={home:'⌂',spells:'✧',wands:'╱',enemies:'♞',materials:'▧',guide:'▤',story:'♧',workshop:'⌘'};
  const roomNames={cistern:'蓄水池',garden:'尖顶温室',terraces:'阶梯工坊',gallery:'双层回廊',vault:'斜壁密库',crossing:'双洞交汇',bridge:'悬桥',shaft:'竖井'};
  const state={page:'home',query:'',category:'all',playable:true,sort:'default',index:0};
  const spellMap=new Map(D.spells.map(s=>[s.id,s]));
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
    if(state.page==='home')home();else if(['spells','wands','enemies','materials'].includes(state.page))catalog();else if(state.page==='workshop')window.EmberWorkshop?.mount();else if(state.page==='guide')guide();else if(state.page==='story')story();else about();
  }
  function home(){
    const count=D.spells.filter(s=>s.playable).length;
    $('#content').innerHTML=`<section class="cover"><div class="cover-copy"><h1>余烬秘院百科</h1><p>录取信还在催你报到。<br>可那座学校，已经失守了。</p><div class="quick-links"><a class="primary" href="#spells">查找法术</a><a class="secondary" href="#workshop">设计我的地图</a></div><p class="cover-caption">游戏资料随版本同步 · 当前 v${escape(D.version)}</p></div><div class="cover-picture" role="img" aria-label="地下图书馆中的壁炉、书架与符文工作桌"></div></section>
      <div class="section-heading"><h2>从这里翻开</h2><a href="#guide">第一次进入禁区</a></div><div class="catalog-home">
      ${[['spells','咒',`${count}种可用法术，查看耗魔、冷却与触发条件`,`${count}条`],['wands','杖','练习配方、典藏魔杖与随机属性样例',`${D.wands.length}条`],['enemies','兽','认出攻击前兆，了解阵营和死亡残留',`${D.enemies.length}种`],['materials','石','燃烧、腐蚀、重力与可以破坏的墙',`${D.materials.length}种`]].map(([id,glyph,text,c])=>`<a href="#${id}"><span class="book-icon" aria-hidden="true">${glyph}</span><div><h3>${names[id]}</h3><p>${text}</p></div><b>${c}</b></a>`).join('')}</div>
      <aside class="study-note"><div><h3>你也可以成为地图设计师</h3><p>在地图工坊拼接四层禁区，再回到地下图书馆载入试玩。<a href="#story">阅读主线与势力草案</a>，了解这片营地为什么必须留下来。</p></div></aside>`;
  }
  function catalog(){
    const type=state.page;
    const descriptions={spells:'使用游戏里的学院名称、旧名称或法术ID搜索。词条中的数值对应本游戏。',wands:'练习场配方与随机法杖是两种来源。随机样例的属性由注明的种子生成。',enemies:'先看蓄力前兆，再决定闪避或还击。不同阵营的野怪也会互相攻击。',materials:'地形本身也是战斗的一部分。水、火、油、岩浆和酸液会影响周围环境。'};
    let filters='';
    if(type==='spells')filters=`<label class="visually-hidden" for="category">法术分类</label><select id="category"><option value="all">全部法术</option><option value="projectile">投射</option><option value="modifier">修正</option><option value="trigger">触发法术</option><option value="destruction">破坏地形</option></select><label class="check-label"><input type="checkbox" id="playable" ${state.playable?'checked':''}>只看已实装</label><label class="visually-hidden" for="sort">排序</label><select id="sort"><option value="default">目录顺序</option><option value="mana">耗魔从低到高</option><option value="delay">施法修正从小到大</option><option value="name">按名称</option></select>`;
    if(type==='wands')filters='<label class="visually-hidden" for="category">魔杖来源</label><select id="category"><option value="all">全部来源</option><option value="practice">练习场配方</option><option value="standard">经典研习杖</option><option value="relic">典藏遗物</option><option value="seeded">种子样例</option></select>';
    if(type==='enemies')filters='<label class="visually-hidden" for="category">生物阵营</label><select id="category"><option value="all">全部阵营</option><option value="学院守卫">学院守卫</option><option value="禁区生物">禁区生物</option></select>';
    if(type==='materials')filters='<label class="visually-hidden" for="category">材料性质</label><select id="category"><option value="all">全部材料</option><option value="solid">实体材料</option><option value="dynamic">会流动或变化</option><option value="emissive">自带光照</option></select>';
    $('#content').innerHTML=header(names[type],descriptions[type])+`<div class="filters">${filters}<span class="results-count" id="result-count"></span></div><div class="table-wrap" id="catalog-table"></div><div id="pagination"></div>`;
    $('#category').value=state.category;
    if($('#sort'))$('#sort').value=state.sort;
    $('#category').onchange=e=>{state.category=e.target.value;state.index=0;drawResults();};
    if($('#sort'))$('#sort').onchange=e=>{state.sort=e.target.value;state.index=0;drawResults();};
    if($('#playable'))$('#playable').onchange=e=>{state.playable=e.target.checked;state.index=0;drawResults();};
    drawResults();
  }
  function results(){
    let values=D[state.page].filter(s=>`${s.name} ${s.source_name||''} ${s.name_en||''} ${s.id} ${s.description||''}`.toLocaleLowerCase().includes(state.query.toLocaleLowerCase()));
    if(state.page==='spells'){
      if(state.playable)values=values.filter(s=>s.playable);
      if(state.category==='trigger')values=values.filter(s=>getTags(s).includes('触发'));
      else if(state.category==='destruction')values=values.filter(s=>getTags(s).includes('破坏地形'));
      else if(state.category!=='all')values=values.filter(s=>category(s)===state.category);
    }else if(state.category!=='all')values=values.filter(s=>state.page==='wands'?s.group===state.category:state.page==='enemies'?s.faction===state.category:s[state.category]);
    if(state.sort==='mana')values.sort((a,b)=>(a.mana??0)-(b.mana??0));
    if(state.sort==='delay')values.sort((a,b)=>(a.cast_delay??0)-(b.cast_delay??0));
    if(state.sort==='name')values.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
    return values;
  }
  function drawResults(){
    const items=results(),start=state.index*40,page=items.slice(start,start+40);
    $('#result-count').textContent=`${items.length}条结果${state.query?` · “${state.query}”`:''}`;
    const headers={spells:['法术','类型','耗魔','施法修正','地形'],wands:['魔杖','容量','魔力','恢复速度','咒序'],enemies:['生物','生命','单次伤害','蓄力','阵营'],materials:['材料','形态','运动','光照','性质']}[state.page];
    let rows=page.map(s=>{
      let info='';
      if(state.page==='spells')info=`<td><div class="item-name"><span class="spell-icon-frame">${icon(s)}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.source_name||s.id)} ${!s.playable?'<span class="pill archive">尚未实装</span>':''}</small></div></div></td><td>${categories[s.category]||'特殊'}</td><td>${number(s.mana)}</td><td>${signed(s.cast_delay,'s')}</td><td>${s.destroys_terrain?'可破坏':s.terrain_behavior==='enable'?'增强破坏':'依组合'}</td>`;
      if(state.page==='wands')info=`<td><div class="item-name"><span class="wand-swatch" style="color:${escape(s.color)}" aria-hidden="true">╱✧</span><div><strong>${escape(s.name)}</strong><small>${({practice:'练习场配方',standard:'经典研习杖',relic:'典藏遗物',seeded:'种子样例'})[s.group]}</small></div></div></td><td>${s.stats?.capacity??'—'}格</td><td>${number(s.stats?.mana_max)}</td><td>${number(s.stats?.mana_regen,'/s')}</td><td>${s.stats?.shuffle?'乱序':'顺序'}</td>`;
      if(state.page==='enemies')info=`<td><div class="item-name"><span class="book-icon" aria-hidden="true">${s.id==='magma_slime'?'焰':s.id==='acid_roamer'?'蚀':'兽'}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.id)}</small></div></div></td><td>${number(s.health)}</td><td>${number(s.damage)}</td><td>${number(s.windup,'s')}</td><td>${s.faction}</td>`;
      if(state.page==='materials')info=`<td><div class="item-name"><span class="book-icon" aria-hidden="true">${escape(s.name[0])}</span><div><strong>${escape(s.name)}</strong><small>${escape(s.key)}</small></div></div></td><td>${s.solid?'实体':'可穿过'}</td><td>${s.dynamic?'动态':'静态'}</td><td>${s.emissive?'发光':'不发光'}</td><td>${escape(s.description).slice(0,30)}${s.description.length>30?'…':''}</td>`;
      return `<tr class="entry-row" tabindex="0" role="button" aria-label="查看${escape(s.name)}" data-detail="${escape(s.id)}">${info}</tr>`;
    }).join('');
    $('#catalog-table').innerHTML=items.length?`<table><thead><tr>${headers.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`:'<div class="empty"><strong>没有找到这个词条</strong>试试简短的名称、原名或法术ID，也可以调整分类与实装筛选。</div>';
    const total=Math.max(1,Math.ceil(items.length/40));
    $('#pagination').innerHTML=`<div class="pagination"><span>第${state.index+1} / ${total}页</span><div><button class="secondary" id="previous" ${state.index===0?'disabled':''}>上一页</button><button class="secondary" id="next" ${state.index+1>=total?'disabled':''}>下一页</button></div></div>`;
    $('#previous').onclick=()=>{state.index--;drawResults();};$('#next').onclick=()=>{state.index++;drawResults();};
    document.querySelectorAll('[data-detail]').forEach(row=>{row.onclick=()=>openDetail(state.page,row.dataset.detail);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();row.click();}};});
  }
  function stats(entries){return `<div class="stats-grid">${entries.map(([label,value])=>`<div class="stat"><span>${label}</span><b>${escape(value)}</b></div>`).join('')}</div>`;}
  function openDetail(type,id,changeRoute=true){
    const s=D[type].find(v=>String(v.id)===String(id));if(!s)return;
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
    }else if(type==='enemies')content=stats([['生命',number(s.health)],['单次直接伤害',number(s.damage)],['攻击前摇',number(s.windup,'秒')],['攻击恢复',number(s.recovery,'秒')],['攻击距离',number(s.range,'像素')],['击杀经验',number(s.xp)],['阵营',s.faction],['地形破坏','普通材质可破坏']]);
    else content=stats([['实体碰撞',s.solid?'有':'无'],['材料运动',s.dynamic?'动态模拟':'静态地形'],['天然光源',s.emissive?'是':'否'],['材料ID',s.key]]);
    $('#detail-content').innerHTML=`<div class="detail-title">${visual}<div><h2>${escape(s.name)}</h2><div class="detail-subtitle">${escape(s.source_name||s.key||s.id)}</div></div></div><p class="detail-description">${escape(s.description||s.desc||s.hint||'')} ${s.playable===false?'<span class="pill archive">尚未实装</span>':''}</p>${content}<p class="detail-subtitle" style="margin-top:22px">本游戏 v${escape(D.version)} 的当前数据。法术会受到修正、触发载荷和魔杖特性影响。</p>`;
    $('#detail-content').querySelectorAll('[data-spell]').forEach(b=>b.onclick=()=>openDetail('spells',b.dataset.spell));
    if(!$('#detail').open)$('#detail').showModal();
  }
  function guide(){
    $('#content').innerHTML=header('法术重制 · 首批验收','v0.48 暂时只开放四枚具有完整 PixelFX 表现的法术。')+`<article class="guide-body"><img class="room-screenshot" src="assets/spell-samples-v48.png" alt="赤光束、羽箭、等离子弹与奥术飞弹的施放、飞行和命中特效"><h2>先试这四枚</h2><p>赤光束使用 laser-bolt，高速直线飞行；羽箭使用 arrow，受重力影响并在墙上留下箭痕；等离子弹使用 plasma-shot，命中后小范围爆破，可以破坏木材；奥术飞弹使用 magic-missile，先聚能，再带着扭转光带寻找视线内的目标。</p><h2>进入验收场</h2><p>运行游戏目录中的“法术验收.cmd”，可以直接进入；也可在地下图书馆工作桌进入自由练习，选择四把试作魔杖。练习中按1–4或点底部按钮切换，左键试射，空格飞行，Tab组装。近靶、浮靶和远靶不会反击，会显示实际伤害；右侧木材、岩石、金属墙用于试验材料效果。</p><h2>旧程序暂时封存</h2><p>旧法术、旧预设与触发教程暂时停用，等待重制后重新验收。已拥有的旧魔杖、守卫、组装顺序和剩余次数保留在存档中，暂停施法；进入新战局使用本轮的可用法术。当前没有开放修正或触发卡，不会用旧法术填充列表。</p><p><a href="#spells">查看本轮四枚法术的完整属性</a>。基础伤害、魔力、冷却、弹道、命中与地形反馈均由游戏实际模拟，图片是已接入素材的画帧。</p></article>`;
  }
  function story(){
    const factions=D.factions||[],intro=D.story_intro||[],plan=D.camp_plan||[];
    $('#content').innerHTML=header('未举行的开学典礼','2D地下图书馆 · 白昼探索、禁书唤杖与夜巡守灯。')+`<article class="guide-body"><div class="study-note"><div><h3>v0.48 法术重制预览</h3><p>目前只开放四枚重制样品。旧法术与旧守卫程序暂停施法，已有装备和次数保留；可在禁书台取回旧魔杖。</p><a href="#guide">进入首批法术验收说明</a></div></div><h2>烧不掉的录取信</h2>${intro.map((line,i)=>`<p${i===4?' class="key-line"':''}>${escape(line)}</p>`).join('')}<h2>火光之外，谁在争夺学校</h2>${factions.map(f=>`<section><h3 style="border-left:4px solid ${escape(f.color)};padding-left:12px">${escape(f.name)}</h3><p class="muted">${escape(f.origin)} · ${escape(f.kind)}</p><p>${escape(f.line)}</p></section>`).join('')}<h2>余烬营地</h2><p>玩家建立的中立幸存者庇护所。你最初只想找到学校，后来却必须决定：当四个学院只肯保护自己人时，你愿意把谁留在火光里？</p><h2>白天搜寻，夜晚守家</h2><img class="room-screenshot" src="assets/night-defense.png" alt="使用原有2D角色、怪物和真实法杖施法守住地下图书馆" loading="lazy"><p>探索中的白昼累计六分钟，菜单、教程和练习不计时。暮色来临时飞路粉会把你和战利品带回书库；准备好也可提前敲夜钟。普通退出探索仍沿用禁区中的壁炉与撤离区。</p><p>守卫受伤后可花30黄金修复，也可取回原魔杖。取回不会恢复当天唤醒次数，修复不会补充有限次法术。无名夜巡逐日变强，需要继续探索并改良防线。守夜失败后可在夜钟面板选择“再找些补给”，得到同一天的三分钟补给出行；不会刷新唤醒次数。</p>${plan.map(p=>`<h3>${escape(p.name)}</h3><p>${escape(p.detail)}</p>`).join('')}<div class="study-note"><div><h3>当前完成到哪里</h3><p>v${escape(D.version)}已实装个人存档的昼夜循环：地下图书馆有动态火盆、营火与火把；在右侧符文台阅读《无声造物》，每天把一把真正带回的法杖唤醒为活体守卫。最多驻防四位，保留原来的法术、耗蓝、充能与有限次数。石阶旁按E敲响夜钟，亲自挡住三波夜巡、守护藏名灯，胜利后进入下一天。失败与重启不会刷新每日次数。黄金建设和幸存者护送仍属后续内容；联机探索保留，营地夜战目前为单人。</p></div></div></article>`;
  }
  function about(){
    $('#content').innerHTML=header('关于这本百科','这是余烬秘院自己的资料库，记录的是当前游戏真正使用的数据。')+`<article class="guide-body"><h2>资料如何更新</h2><p>法术、魔杖、怪物数值与材料性质从游戏目录导出。当前版本为v${escape(D.version)}，收录${D.spells.length}条法术资料，其中${D.spells.filter(s=>s.playable).length}条已经实装。默认检索隐藏尚未实装的条目。</p><p>随机魔杖样例注明种子；同名法杖不保证拥有相同属性。法术面板展示基础数据，组合后的效果以游戏中的施法预览和实际表现为准。</p><h2>自己的草稿</h2><p>网页地图草稿存储在浏览器本地。导出JSON可做独立备份，也可以在另一台设备导入。页面不会自动把你的草稿写进游戏目录。</p><h2>素材</h2><p>主角复用项目早先生成的紫帽像素学徒，以更大的尺寸绘制。现有NPC使用KayKit免费CC0素材制作的独立2D图集。百科封面来自地下图书馆的实际游戏画面，法术图标沿用游戏自己的图标系统。</p><h2>本地使用</h2><p>本项目的<code>wiki/dist/index.html</code>也能直接离线打开。运行项目里的“更新百科.cmd”会重新导出最新游戏数据与图标。百科不需要API密钥。</p></article>`;
  }
  $('#global-search').onsubmit=e=>{e.preventDefault();if(!['spells','wands','enemies','materials'].includes(state.page))navigate('spells');else{state.query=$('#search').value.trim();state.index=0;drawResults();}};
  $('#search').oninput=()=>{state.query=$('#search').value.trim();state.index=0;if(['spells','wands','enemies','materials'].includes(state.page))drawResults();else if(state.query)navigate('spells');};
  $('#menu-toggle').onclick=()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));};
  function closeDetail(){if(location.hash.includes('/'))history.replaceState(null,'',`#${state.page}`);$('#detail').close();}
  $('.close-detail').onclick=closeDetail;$('#detail').addEventListener('cancel',()=>{if(location.hash.includes('/'))history.replaceState(null,'',`#${state.page}`);});$('#detail').onclick=e=>{if(e.target===$('#detail')){const r=$('#detail').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDetail();}};
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#search').focus();}if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');}});
  function route(){const [page,id]=location.hash.slice(1).split('/');if($('#detail').open)$('#detail').close();setPage(page||'home');if(id&&['spells','wands','enemies','materials'].includes(page))openDetail(page,decodeURIComponent(id),false);}
  window.addEventListener('hashchange',route);
  $('#edition').textContent=`游戏 v${D.version}`;$('#footer-version').textContent=`v${D.version}`;
  window.EmberWiki={D,$,escape,toast,roomNames,render,navigate,openDetail};
  document.addEventListener('DOMContentLoaded',route);
})();
