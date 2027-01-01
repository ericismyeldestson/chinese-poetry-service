'use strict';
const picks = [
  {"id": 754809618346175, "title": "山居秋暝", "author": {"name": "王维", "id": 165173192011955}, "dynasty": {"name": "唐"}, "type": {"name": "五言律诗"}, "content": ["空山新雨后，天气晚来秋。", "明月松间照，清泉石上流。", "竹喧归浣女，莲动下渔舟。", "随意春芳歇，王孙自可留。"]},
  {"id": 5632160728822256, "title": "静夜思", "author": {"name": "李白", "id": 654728722669623}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["床前看月光，疑是地上霜。", "举头望山月，低头思故乡。"]},
  {"id": 8925894802749924, "title": "春夜喜雨", "author": {"name": "杜甫", "id": 1678449054920642}, "dynasty": {"name": "唐"}, "type": {"name": "五言律诗"}, "content": ["好雨知时节，当春乃发生。", "随风潜入夜，润物细无声。", "野径云俱黑，江船火独明。", "晓看红湿处，花重锦官城。"]},
  {"id": 944710470858431, "title": "登鹳雀楼", "author": {"name": "王之涣", "id": 4493251026713594}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["白日依山尽，黄河入海流。", "欲穷千里目，更上一层楼。"]},
  {"id": 513110618660148, "title": "枫桥夜泊", "author": {"name": "张继", "id": 6560274740721191}, "dynasty": {"name": "唐"}, "type": {"name": "七言绝句"}, "content": ["月落乌啼霜满天，江枫渔火对愁眠。", "姑苏城外寒山寺，夜半钟声到客船。"]},
  {"id": 8762773479123817, "title": "题西林壁", "author": {"name": "苏轼", "id": 8493196891697600}, "dynasty": {"name": "宋"}, "type": {"name": "七言绝句"}, "content": ["横看成岭侧成峰，远近高低总不同。", "不识庐山真面目，只缘身在此山中。"]},
  {"id": 881789512956065, "title": "早发白帝城", "author": {"name": "李白", "id": 654728722669623}, "dynasty": {"name": "唐"}, "type": {"name": "七言绝句"}, "content": ["朝辞白帝彩云间，千里江陵一日还。", "两岸猿声啼不住，轻舟已过万重山。"]},
  {"id": 4613644788649748, "title": "鸟鸣涧", "author": {"name": "王维", "id": 165173192011955}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["人闲桂花落，夜静春山空。", "月出惊山鸟，时鸣春涧中。"]},
  {"id": 1666198642562102, "title": "春晓", "author": {"name": "孟浩然", "id": 7397764021228815}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["春眠不觉晓，处处闻啼鸟。", "夜来风雨声，花落知多少。"]},
  {"id": 1026597233137401, "title": "江雪", "author": {"name": "柳宗元", "id": 6595526654097994}, "dynasty": {"name": "唐"}, "type": {"name": "乐府诗"}, "content": ["千山鸟飞绝，万迳人踪灭。", "孤舟蓑笠翁，独钓寒江雪。"]},
  {"id": 6438360267881439, "title": "黄鹤楼送孟浩然之广陵", "author": {"name": "李白", "id": 654728722669623}, "dynasty": {"name": "唐"}, "type": {"name": "乐府诗"}, "content": ["故人西辞黄鹤楼，烟花三月下扬州。", "孤帆远影碧空尽，惟见长江天际流。"]},
  {"id": 626273334350714, "title": "独坐敬亭山", "author": {"name": "李白", "id": 654728722669623}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["众鸟高飞尽，孤云独去闲。", "相看两不厌，只有敬亭山。"]},
  {"id": 79281795854661, "title": "望天门山", "author": {"name": "李白", "id": 654728722669623}, "dynasty": {"name": "唐"}, "type": {"name": "七言绝句"}, "content": ["天门中断楚江开，碧水东流至北回。", "两岸青山相对出，孤帆一片日边来。"]},
  {"id": 7366472648645741, "title": "竹里馆", "author": {"name": "王维", "id": 165173192011955}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["独坐幽篁里，弹琴复长啸。", "深林人不知，明月来相照。"]},
  {"id": 4256473831884527, "title": "鹿柴", "author": {"name": "王维", "id": 165173192011955}, "dynasty": {"name": "唐"}, "type": {"name": "五言绝句"}, "content": ["空山不见人，但闻人语响。", "返影入深林，复照青苔上。"]}
];
const $ = selector => document.querySelector(selector);
const main = $('#main');
const params = new URLSearchParams(location.search);
const path = location.pathname;
const lang = params.get('lang') === 'zh-Hant' ? 'zh-Hant' : 'zh-Hans';
const page = Math.max(1, Math.min(1000, Number.parseInt(params.get('page'), 10) || 1));
const root = 'https://poetry.1919.site';
const count = n => Number(n).toLocaleString('en-US');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
function link(route, fields) {
  const p = new URLSearchParams(fields);
  for (const [key, value] of [...p]) if (!value) p.delete(key);
  return route + (p.size ? '?' + esc(p.toString()) : '');
}
function go(route, fields) { location.assign(route + '?' + new URLSearchParams(fields)); }
function title(text) { document.title = text + ' · 诗泉'; }
const nav = $('#nav');
const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
});
document.addEventListener('click', e => {if (!e.target.closest('header')) setMenu(false);});
for (const a of nav.querySelectorAll('a')) {
  if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
}
let timer;
function notice(text) {
  const el = $('#notice');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {el.hidden = true;}, 3500);
}
async function copy(text) {
  try {await navigator.clipboard.writeText(text);notice('已复制');}
  catch {window.prompt('请手动复制', text);}
}
async function request(url, body) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: body ? {'Content-Type':'application/json'} : {},
      body: body ? JSON.stringify(body) : null, signal:controller.signal
    });
    const data = await res.json().catch(() => null);
    if (res.status === 429) throw Error(`请求较密，请 ${Number(res.headers.get('Retry-After')) || 10} 秒后重试。`);
    if (res.status === 404) throw Error('没有找到对应的记录。');
    if (res.status === 400) throw Error('参数有误，请检查输入后重试。');
    if (!res.ok || !data) throw Error(`服务暂时不可用（HTTP ${res.status}），请稍后重试。`);
    if (data.errors?.length) throw Error('查询未能完成，请核对作品编号，或稍后重试。');
    return data;
  } catch (e) {
    if (e.name === 'AbortError') throw Error('等待响应超时，请稍后重试。');
    if (e instanceof TypeError) throw Error('连接失败，请检查网络后重试。');
    throw e;
  } finally { clearTimeout(timeout); }
}
const shelf = 'shiquan:saved:1';
function saved() {
  try {const a = JSON.parse(localStorage.getItem(shelf));return Array.isArray(a) ? a.filter(x => x && x.p && Array.isArray(x.p.content) && ['zh-Hans','zh-Hant'].includes(x.lang)) : [];}
  catch {return [];}
}
const key = (p, variant = lang) => String(p.id) + ':' + variant;
const seen = new Map();
function keep(p, variant = lang) {
  seen.set(key(p, variant), p);
  return link('/poem', {id:p.id, lang:variant});
}
function lookup(p, variant) {
  if (!p.author?.name) return '佚名';
  return `<a href="${link('/search',{author_id:p.author.id,lang:variant})}">${esc(p.author.name)}</a>`;
}
function formatPoem(p, variant = lang, detail = false) {
  const url = keep(p,variant);
  const marked = saved().some(s => s.key === key(p,variant));
  const name = esc(p.title || '无题');
  return `<div lang="${esc(variant)}" class="work">
    ${detail ? `<h1>${name}</h1>` : `<h3><a href="${url}">${name}</a></h3>`}
    <p class="byline">${esc(p.dynasty?.name || '朝代未详')} · ${lookup(p,variant)}${detail && p.type?.name ? ' · '+esc(p.type.name) : ''}</p>
    <div class="verse">${p.content.map(s=>`<p>${esc(s)}</p>`).join('')}</div>
    <div class="actions" data-key="${esc(key(p,variant))}">
      <button data-action="save" aria-pressed="${marked}">${icon('save')}${marked?'已收藏':'收藏'}</button>
      <button data-action="text">${icon('copy')}复制原文</button>
      <button data-action="share">${icon('share')}复制链接</button>
    </div></div>`;
}
function remember(p,variant) {
  try {sessionStorage.setItem('shiquan:recent', JSON.stringify({key:key(p,variant),p}));} catch {}
}
function poemRow(p,variant=lang,short=false) {
  const subtitle = [p.dynasty?.name, p.author?.name || '佚名'].filter(Boolean).map(esc).join(' · ');
  return `<a class="${short?'compact':'result'}" lang="${esc(variant)}" href="${keep(p,variant)}">
    <span class="between"><strong>${esc(p.title||'无题')}</strong><span>${subtitle}</span></span>
    ${short?'':`<span class="excerpt">${esc(p.content.join(' '))}</span>`}
  </a>`;
}
function switchLang() {
  return `<div class="variants" aria-label="文字版本">${['zh-Hans','zh-Hant'].map((v,i)=>
    `<a ${v===lang?'aria-current="true"':''} href="${link(path,{...Object.fromEntries(params),lang:v,page:''})}">${i?'繁体':'简体'}</a>`).join('')}</div>`;
}
function pager(p) {
  const last = Math.min(1000, p.total_pages);
  if (last < 2 && page===1) return '';
  const item = (n,text) => `<a href="${link(path,{...Object.fromEntries(params),page:n})}">${text}</a>`;
  return `<nav class="pager" aria-label="翻页">${page>1?item(page-1,'上一页'):''}<span>第 ${page} 页${last?' / '+last:''}</span>${page<last?item(page+1,'下一页'):''}</nav>`+
    (p.total_pages>1000?'<p class="note">最多可浏览前 1000 页，建议输入关键词缩小范围。</p>':'');
}
function view(heading, html, variants = true) {
  title(heading);
  main.className='wrap inner';
  main.innerHTML=`<div class="between inner-top"><h1>${esc(heading)}</h1>${variants?switchLang():''}</div>${html}`;
}
function problem(target, e) {
  target.innerHTML=`<div role="alert" class="empty"><p>${esc(e.message)}</p><button data-action="retry">重新加载</button></div>`;
}
async function search() {
  const q=(params.get('q')||'').trim();
  const groups={all:'综合',title:'标题',content:'正文',author:'作者'};
  const selected=Object.hasOwn(groups,params.get('type')) ? params.get('type') : 'all';
  const author = /^[0-9]{1,16}$/.test(params.get('author_id')) ? params.get('author_id') : '';
  const auto=q && [...q].length<3 && selected==='all';
  const type=auto?'author':selected;
  view('诗词库', `<form role="search" class="lookup" action="/search">
    <select name="type" aria-label="检索范围">${Object.entries(groups).map(([k,v])=>`<option value="${k}" ${selected===k?'selected':''}>${v}</option>`).join('')}</select>
    <input aria-label="关键词" type="search" name="q" maxlength="100" placeholder="诗名、诗句或作者" value="${esc(q)}">
    <input type="hidden" name="lang" value="${lang}"><button class="solid">搜索</button></form>
    <div class="between tips"><span>标题或正文至少 3 字，短词默认查作者。</span><button data-action="draw">${icon('shuffle')}随机一首</button></div>
    <div id="results" aria-live="polite">正在检索…</div>`);
  const el=$('#results');
  if ((q && [...q].length<3 && type!=='author') || [...q].length>100 || /[%_\\]/.test(q)) {
    el.innerHTML='<p class="empty" role="alert">请调整关键词。作者可输入 1 至 100 字，其他检索需 3 至 100 字。请去掉百分号、下划线或反斜杠。</p>';
    return;
  }
  const fields={lang,page,page_size:10};
  if (q) Object.assign(fields,{q,type});
  else if (author) fields.author_id=author;
  try {
    const result=await request('/api/v1/poems'+(q?'/search':'')+'?'+new URLSearchParams(fields));
    const name=q ? `${groups[type]}「${esc(q)}」` : (author?esc(result.data[0]?.author?.name||'该作者')+'的作品':'全部作品');
    el.innerHTML=`<div class="between summary"><h2>${name}</h2><span>${count(result.pagination.total)} 首</span></div>`+
      (result.data.length?result.data.map(p=>poemRow(p)).join(''):'<p class="empty">这里没有找到诗词。试试其他关键词，或切换简繁体。</p>')+pager(result.pagination);
  } catch(e) {problem(el,e);}
}
async function authors() {
  view('诗人',`<form class="lookup" action="/search" role="search">
    ${icon('search-icon')}<input name="q" type="search" aria-label="诗人姓名" placeholder="按姓名查找作品" required maxlength="100">
    <input type="hidden" name="type" value="author"><input type="hidden" name="lang" value="${lang}">
    <button class="solid">查作品</button></form><div id="results" aria-live="polite">正在读取…</div>`);
  const target=$('#results');
  try {
    const list=await request('/api/v1/authors?'+new URLSearchParams({lang,page,page_size:24}));
    target.innerHTML=`<div class="between summary"><h2>按作品数排列</h2><span>共 ${count(list.pagination.total)} 位</span></div>
    <div class="author-list" lang="${lang}">${list.data.map(a=>`<a href="${link('/search',{author_id:a.id,lang})}">
      <strong>${esc(a.name)}</strong><span>${esc(a.dynasty||'')} · ${count(a.poem_count)} 首</span></a>`).join('')}</div>`+pager(list.pagination);
  }catch(e){problem(target,e);}
}
async function detail() {
  const id=params.get('id');
  main.className='wrap inner reading';
  main.innerHTML=`<div class="between"><a href="/search">返回诗词库</a>${switchLang()}</div><article id="detail" aria-live="polite">正在读取…</article>`;
  const target=$('#detail');
  try {
    if(!/^[1-9][0-9]{0,15}$/.test(id)) throw Error('作品编号无效。');
    const k=id+':'+lang;
    let p=lang==='zh-Hans' && picks.find(x=>String(x.id)===id);
    if (!p) p=saved().find(x=>x.key===k)?.p;
    if (!p) {
      try {const s=JSON.parse(sessionStorage.getItem('shiquan:recent'));if(s?.key===k) p=s.p;} catch {}
    }
    if (!p) {
      const body={query:'query Read($id:ID!, $lang:Lang!){ poem(id:$id, lang:$lang) { id title content author { id name } dynasty { name } type { name } } }',
        variables:{id,lang:lang==='zh-Hant'?'ZH_HANT':'ZH_HANS'}};
      p=(await request('/graphql',body)).data.poem;
    }
    if (!p || String(p.id)!==id) throw Error('未找到这首作品。');
    title(p.title || '无题');
    target.innerHTML=formatPoem(p,lang,true);
    remember(p,lang);
  } catch(e) {problem(target,e);}
}
function favorites() {
  const list=saved();
  view('我的收藏','<p class="note">作品保存在当前浏览器，清除站点数据后将一并移除。</p>'+
    (list.length?list.map(({p,lang:v})=>poemRow(p,v)).join(''):'<div class="empty"><p>还没有收藏。打开喜欢的诗词，点击「收藏」即可保存在这里。</p><a href="/search">去诗词库选一首 →</a></div>'),false);
}
let offset=0;
function featured() {
  $('#featured').innerHTML=Array.from({length:6},(_,i)=>poemRow(picks[(offset+i)%picks.length],'zh-Hans',true)).join('');
  offset=(offset+6)%picks.length;
}
function home() {
  const day=Math.floor((Date.now()+8*3600000)/86400000);
  const p=picks[day%picks.length];
  $('#daily').innerHTML=formatPoem(p,'zh-Hans');
  offset=(day+1)%picks.length;
  featured();
}
async function random(btn) {
  btn.disabled=true;
  const variant=path==='/'?'zh-Hans':lang;
  try {
    const p=await request('/api/v1/poems/random?lang='+variant);
    if(path==='/') {
      $('#daily-label').textContent='随机一诗';
      $('#daily').innerHTML=formatPoem(p,variant);
    } else {
      remember(p,variant);
      go('/poem',{id:p.id,lang:variant});
    }
  } catch(e){notice(e.message);}
  finally {setTimeout(()=>{btn.disabled=false;},1050);}
}
function example() {
  const choice=$('#example').value;
  const url = {
    title:'/api/v1/poems/search?type=title&q='+encodeURIComponent('静夜思'),
    random:'/api/v1/poems/random', author:'/api/v1/poems/search?type=author&page_size=3&q='+encodeURIComponent('李白'),
    graphql:'/graphql'
  }[choice];
  const body = choice==='graphql'?{query:'query { poems(lang: ZH_HANT, pageSize: 3) { edges { node { id title } } totalCount } }'}:null;
  return {url,body};
}
function snippet() {
  const {url,body}=example();
  $('#response').hidden=true;
  $('#method').textContent=body?'POST /graphql':'GET '+url.split('?')[0];
  const endpoint=root+url;
  const data=JSON.stringify(body);
  const code={
    cURL:`curl -sS '${endpoint}'`+(body?` \\\n  -H 'Content-Type: application/json' \\\n  --data '${data}'`:''),
    JavaScript:`const response = await fetch('${endpoint}'`+(body?`, {
  method: 'POST',
  headers: {'Content-Type':'application/json'},
  body: JSON.stringify(${data})
}`:'')+`);
if (!response.ok) throw Error('HTTP ' + response.status);
const result = await response.json();
if (result.errors) throw Error(result.errors[0].message);
console.log(result);`,
    Python:`import json
from urllib.request import Request, urlopen

req = Request(
    '${endpoint}',
    headers={'User-Agent': 'PoetryReader/1.0'${body?", 'Content-Type': 'application/json'":''}},${body?"\n    data=json.dumps("+data+").encode(),":''}
)
with urlopen(req, timeout=15) as response:
    result = json.load(response)
    if result.get('errors'):
        raise ValueError(result['errors'])
    print(result)`
  };
  $('#snippet').textContent=code[$('#language').value];
}
async function runExample(btn) {
  const {url,body}=example();
  btn.disabled=true;
  $('#example').disabled=$('#language').disabled=true;
  $('#response').hidden=false;
  $('#http').textContent='发送中…';
  $('#payload').textContent='';
  const start=performance.now();
  try {
    const result=await request(url,body);
    $('#http').textContent=`HTTP 200 · ${Math.round(performance.now()-start)} ms`;
    $('#payload').textContent=JSON.stringify(result,null,2);
  } catch(e) {$('#http').textContent=e.message;}
  finally {btn.disabled=$('#example').disabled=$('#language').disabled=false;}
}
function actions(btn) {
  const action=btn.dataset.action;
  switch (action) {
    case 'draw': case 'shuffle': return random(btn);
    case 'refresh': return featured();
    case 'retry': return location.reload();
    case 'copy-code': return copy($('#snippet').textContent);
    case 'run': return runExample(btn);
    case 'example':
      if ($('#example').disabled) return;
      $('#example').value='graphql';snippet();location.hash='quick';
      $('[data-action="run"]').focus();return;
    case 'close': $('#response').hidden=true;return;
  }
  const k=btn.closest('[data-key]')?.dataset.key;
  const p=seen.get(k);
  if (!p) return;
  const variant=k.split(':')[1];
  if(action==='share') return copy(root+'/poem?'+new URLSearchParams({id:p.id,lang:variant}));
  if(action==='text') return copy([p.title,p.author?.name,...p.content].filter(Boolean).join('\n'));
  if(action==='save') {
    const list=saved();
    const exists=list.some(x=>x.key===k);
    const next=exists?list.filter(x=>x.key!==k):[{key:k,p,lang:variant},...list];
    try {localStorage.setItem(shelf,JSON.stringify(next));}
    catch {notice('浏览器无法保存，请检查可用空间和隐私设置。');return;}
    btn.setAttribute('aria-pressed',String(!exists));
    btn.innerHTML=icon('save')+(exists?'收藏':'已收藏');
    notice(exists?'已取消收藏':'已加入我的收藏');
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-action]');
  if (btn && !btn.disabled) actions(btn);
  const a=e.target.closest('a[href^="/poem?"]');
  if(a) {
    const q=new URL(a.href).searchParams;
    const v=q.get('lang');
    const p=seen.get(q.get('id')+':'+v);
    if(p) remember(p,v);
  }
});
window.addEventListener('pageshow', e=>{
  if(e.persisted && path==='/favorites') favorites();
  if(e.persisted && path==='/poem') detail();
});
switch (path) {
  case '/docs': $('#example').onchange=$('#language').onchange=snippet;snippet();break;
  case '/search': search();break;
  case '/authors': authors();break;
  case '/favorites': favorites();break;
  case '/poem': detail();break;
  default: home();
}
