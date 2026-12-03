'use strict';
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s.\-_]/g, '');
const categories = {AR:'アサルトライフル',SMG:'サブマシンガン',SG:'ショットガン',LMG:'ライトマシンガン',MR:'マークスマンライフル',SR:'スナイパーライフル',HG:'ハンドガン',Launcher:'ランチャー',Melee:'近接'};
const read = async key => {
 const response = await fetch('data/' + key + '.json');
 if (!response.ok) throw Error(key + ': ' + response.status);
 return response.json();
};
const lookup = list => Object.fromEntries(list.map(item => [item.id, item]));
let weapons, attachments, sources;
function references(ids) {
 const links = [...new Set(ids || [])].map(id => sources[id]).filter(Boolean);
 return '<details class="details"><summary>情報源・検証状況</summary><p>公開資料をもとにした候補です。最新パッチでの装備可否・日本語部品名・性能はPS5実機未確認。</p><ul>' +
 links.map(source => '<li><a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.title)+'</a>（'+esc(source.checked)+'）</li>').join('') + '</ul></details>';
}
function weaponPage() {
 const category = $('#category'), search = $('#search'), list = $('#weapon-list'), mobile = $('#mobile-weapon'), detail = $('#weapon-detail');
 const params = new URLSearchParams(location.search);
 let selected = weapons[params.get('id')] || weapons.m4 || Object.values(weapons)[0], currentBuild = params.get('build');
 category.insertAdjacentHTML('beforeend', Object.entries(categories).map(([id,name])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join(''));
 function syncUrl() {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('id', selected.id);
  if(currentBuild) url.searchParams.set('build', currentBuild);
  history.replaceState(null,'',url);
 }
 function showBuild(id) {
  const w = selected, b = w.builds.find(b=>b.id===id) || w.builds[0];
  if (!b) return;
  currentBuild=b.id;
  detail.querySelectorAll('.tab').forEach(button=>{
   const active=button.dataset.build===b.id;
   button.classList.toggle('active',active);
   button.setAttribute('aria-pressed', String(active));
  });
  $('#build-detail').innerHTML =
  '<div class="build-heading"><h3>'+esc(b.name)+' '+(b.type==='推奨'?'<span class="tag">おすすめ</span>':'')+'</h3><p>'+esc(b.level)+' / 得意距離：'+esc(b.range)+'</p></div>'+
  '<p class="intro">'+esc(b.concept)+'</p><h4 class="subheading">アタッチメント</h4>'+
  '<table class="parts-table"><thead><tr><th scope="col">装備箇所</th><th scope="col">名称（英語）</th></tr></thead><tbody>'+
  b.parts.map(part=>{const a=attachments[part.id];return '<tr><td>'+esc(a.slot)+'</td><td>'+esc(a.name)+'</td></tr>';}).join('')+'</tbody></table>'+
  '<div class="apex"><strong>エイペックス：'+esc(b.apex||'なし')+'</strong><p>'+esc(b.apexReason)+'</p></div>'+
  '<div class="notes"><div><h4>長所</h4><p>'+esc(b.benefit)+'</p></div><div><h4>短所</h4><p>'+esc(b.drawback)+'</p></div></div>'+
  '<h4 class="subheading">立ち回り</h4><p>'+esc(b.play)+'</p>'+
  references([...w.sources,...b.sources]);
  syncUrl();
 }
 function showWeapon(w, buildId) {
  selected=w;currentBuild=buildId||null;
  detail.innerHTML='<div class="detail-head"><div class="category">'+esc(categories[w.category])+'</div><h2>'+esc(w.name)+'</h2><p>'+esc(w.description)+'</p><div class="meta">得意距離：'+esc(w.range)+'　／　解放：'+esc(w.unlock)+(w.aliases.length?'　／　別名・設計図：'+esc(w.aliases.join('、')):'')+'</div></div>'+
  (w.builds.length?'<div class="tabs" role="group" aria-label="カスタムの切替">'+w.builds.map(b=>'<button type="button" class="tab" data-build="'+esc(b.id)+'">'+esc(b.type==='推奨'?'おすすめ':b.type==='特化'?b.name:b.type)+'</button>').join('')+'</div><div id="build-detail"></div>':(w.fixed?'<p class="empty">固定装備：アタッチメント・エイペックスなし</p><h4 class="subheading">立ち回り</h4><p>'+esc(w.usage)+'</p>':'<p class="empty">この武器のカスタムは準備中です。</p>')+references(w.sources));
  if(w.builds.length) {detail.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showBuild(b.dataset.build)));showBuild(currentBuild);}
  else syncUrl();
  mobile.value=w.id;
  list.querySelectorAll('.weapon-row').forEach(button=>{const active=button.dataset.id===w.id;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
 }
 function filter() {
  const query=normalize(search.value);
  const filtered=Object.values(weapons).filter(w=>(!category.value||w.category===category.value)&&(!query||normalize([w.name,w.english,...w.aliases].join(' ')).includes(query)));
  $('#count').textContent=filtered.length+'件';
  list.innerHTML=Object.entries(categories).map(([id,name])=>{
   const rows=filtered.filter(w=>w.category===id);
   return rows.length?'<h3 class="category-label">'+esc(name)+'</h3>'+rows.map(w=>'<button type="button" class="weapon-row '+(!w.builds.length&&!w.fixed?'pending':'')+'" data-id="'+esc(w.id)+'">'+esc(w.name)+'<small>'+ (w.builds.length?w.builds.length+'構成':w.fixed?'固定装備':'準備中')+'</small></button>').join(''):'';
  }).join('');
  mobile.innerHTML=Object.entries(categories).map(([id,name])=>{
   const rows=filtered.filter(w=>w.category===id);return rows.length?'<optgroup label="'+esc(name)+'">'+rows.map(w=>'<option value="'+esc(w.id)+'">'+esc(w.name)+(w.builds.length?'':w.fixed?'（固定装備）':'（準備中）')+'</option>').join('')+'</optgroup>':'';
  }).join('');
  mobile.disabled=!filtered.length;
  if(!filtered.length){list.innerHTML='<p class="muted">該当なし</p>';detail.innerHTML='<p class="empty">該当する武器が見つかりません。</p>';return;}
  list.querySelectorAll('.weapon-row').forEach(b=>b.addEventListener('click',()=>showWeapon(weapons[b.dataset.id])));
  const next=filtered.find(w=>w.id===selected.id)||filtered[0];
  showWeapon(next,next.id===selected.id?currentBuild:null);
 }
 search.addEventListener('input',filter);category.addEventListener('change',filter);
 mobile.addEventListener('change',()=>showWeapon(weapons[mobile.value]));
 filter();
}
function modePage(modes, groups) {
 const index=lookup(modes), root=$('#mode-content');
 function render() {
  const group=groups.find(g=>g.id===location.hash.slice(1))||groups[0];
  const entries=group.modes.map(id=>index[id]);
  root.innerHTML='<nav class="mode-select" aria-label="ゲームモード">'+groups.map(g=>'<a class="'+(g===group?'active':'')+'" '+(g===group?'aria-current="page"':'')+' href="#'+esc(g.id)+'">'+esc(g.name)+'</a>').join('')+'</nav>'+
  '<h2 class="mode-title">'+esc(group.name)+'</h2>'+
  '<div class="mode-intro">'+entries.map(m=>'<p>'+(entries.length>1?'<strong>'+esc(m.name)+'</strong>：':'')+esc(m.rule)+'</p><p><strong>立ち回り：</strong>'+esc(m.tips)+'</p>').join('')+'</div>'+
  '<h3 class="subheading">おすすめロードアウト</h3><div class="mode-grid">'+entries.flatMap(m=>m.loadouts.map(l=>loadout(m,l))).join('')+'</div>'+references(entries.flatMap(m=>m.sources));
 }
 function loadout(m,l) {
  const dmz=m.kind==='DMZ';
  const links=l.weapons.map(id=>weapons[id]).filter(Boolean).map(w=>'<a href="index.html?id='+encodeURIComponent(w.id)+'">'+esc(w.name)+'</a>').join(' / ');
  const rows=[[dmz?'武器候補・役割':'おすすめ武器（いずれか）',links],[dmz?'特性':'パーク',l.perks.map(esc).join(' / ')],['リーサル',esc(l.lethal)],['タクティカル',esc(l.tactical)],[dmz?'補給装備':'フィールドアップグレード',esc(l.field)]];
  return '<article class="loadout"><h3>'+esc(l.name)+'</h3><div class="loadout-info">'+(dmz?'<p class="role">'+esc(m.name)+'</p>':'')+'<p>'+esc(l.reason)+'</p><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+v+'</dd>').join('')+'</dl><p class="alt">代替・補足：'+esc(l.alternative)+'</p></div></article>';
 }
 window.addEventListener('hashchange',render);render();
}
(async()=>{
 try{
  const [w,a,s]=await Promise.all(['weapons','attachments','sources'].map(read));
  weapons=lookup(w);attachments=lookup(a);sources=lookup(s);
  if(document.body.dataset.page==='weapons') weaponPage();
  else modePage(await read('modes'),await read('mode-groups'));
 }catch(error){
  console.error(error);
  const target=$('#weapon-detail')||$('#mode-content');
  target.innerHTML='<p class="empty">データを読み込めませんでした。ローカルで確認する場合はHTTPサーバーから開いてください。</p>';
 }
})();
