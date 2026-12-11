const STORAGE_KEY='levelup-v1';
const starter=[
{id:1,name:'오늘 할 일 하나 끝내기',detail:'작은 일부터 시작하기',xp:50,done:false},
{id:2,name:'공부 또는 독서 30분',detail:'집중력 훈련',xp:100,done:false},
{id:3,name:'새로운 지식 하나 배우기',detail:'어제보다 성장하기',xp:100,done:false},
{id:4,name:'하루 정리하기',detail:'오늘의 기록 남기기',xp:50,done:false}
];
const rewards=[
{id:'cap',name:'네온 캡',icon:'🧢',cost:150,desc:'스타일을 바꿔보자'},
{id:'cat',name:'우주 고양이',icon:'🐱',cost:250,desc:'든든한 모험 동료'},
{id:'crown',name:'황금 왕관',icon:'👑',cost:500,desc:'진정한 챔피언의 상징'},
{id:'dragon',name:'미니 드래곤',icon:'🐉',cost:800,desc:'전설의 동료'}
];
let state=load();
function load(){try{const v=JSON.parse(localStorage.getItem(STORAGE_KEY));if(v&&Array.isArray(v.quests))return v;}catch(e){}return {quests:starter.map(x=>({...x})),totalXp:0,owned:[],equipped:'🧑‍🚀',doneTotal:0};}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function level(){return Math.floor(state.totalXp/200)+1}
function rank(){const l=level();return l>=15?'전설의 영웅':l>=10?'마스터':l>=5?'숙련 모험가':'초보 모험가'}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2100)}
function render(){
 const l=level(),within=state.totalXp%200,done=state.quests.filter(q=>q.done).length,total=state.quests.length,pct=total?Math.round(done/total*100):0;
 document.getElementById('level').textContent=l;document.getElementById('rank').textContent=rank();
 document.getElementById('levelXp').textContent=within;document.getElementById('totalXp').textContent=state.totalXp+' XP';document.getElementById('xpBar').style.width=(within/200*100)+'%';
 document.getElementById('doneCount').textContent=done+'/'+total;document.getElementById('completion').textContent=pct+'%';document.getElementById('remaining').textContent=(total-done)+'개 남음';
 document.getElementById('avatar').textContent=state.equipped;document.getElementById('profileAvatar').textContent=state.equipped;document.getElementById('profileRank').textContent=rank();document.getElementById('profileLevel').textContent=l;document.getElementById('profileXp').textContent=state.totalXp;document.getElementById('profileDone').textContent=state.doneTotal;
 document.getElementById('wallet').textContent=state.totalXp+' XP 보유';
 document.getElementById('motivation').textContent=done===total&&total?'오늘의 미션을 모두 완료했어! 멋진 성장이야.':'미션 하나씩 완료하면서 경험치를 모아보자.';
 const list=document.getElementById('questList');list.innerHTML='';
 state.quests.forEach(q=>{const card=document.createElement('article');card.className='quest panel'+(q.done?' done':'');
 const check=document.createElement('button');check.className='quest-check';check.textContent='✓';check.setAttribute('aria-label',q.done?'완료 취소':'미션 완료');check.onclick=()=>toggle(q.id);
 const main=document.createElement('div');main.className='quest-main';const title=document.createElement('div');title.className='quest-title';title.textContent=q.name;const sub=document.createElement('div');sub.className='quest-sub';sub.textContent=q.detail||'나만의 도전';main.append(title,sub);
 const tag=document.createElement('span');tag.className='xp-tag';tag.textContent=q.done?'완료':`+${q.xp} XP`;
 card.append(check,main,tag);list.append(card);});
 const shop=document.getElementById('shopGrid');shop.innerHTML='';
 rewards.forEach(r=>{const item=document.createElement('div');item.className='shop-item panel';const icon=document.createElement('div');icon.className='shop-icon';icon.textContent=r.icon;const name=document.createElement('b');name.textContent=r.name;const desc=document.createElement('small');desc.textContent=r.desc+' · '+r.cost+' XP';const btn=document.createElement('button');const owned=state.owned.includes(r.id);btn.textContent=owned?(state.equipped===r.icon?'착용 중':'착용하기'):'구매하기';btn.disabled=!owned&&state.totalXp<r.cost;btn.onclick=()=>buy(r);item.append(icon,name,desc,btn);shop.append(item);});
 save();
}
function toggle(id){const q=state.quests.find(x=>x.id===id);if(!q)return;if(!q.done){q.done=true;state.totalXp+=q.xp;state.doneTotal++;toast(`미션 완료! +${q.xp} XP`);if(state.totalXp%200<q.xp)toast('🎉 LEVEL UP! 레벨이 올랐어!');}else{q.done=false;state.totalXp=Math.max(0,state.totalXp-q.xp);state.doneTotal=Math.max(0,state.doneTotal-1);toast('미션 완료가 취소됐어.');}render();}
function buy(r){if(state.owned.includes(r.id)){state.equipped=r.icon;toast(r.name+' 착용 완료!');}else if(state.totalXp>=r.cost){state.totalXp-=r.cost;state.owned.push(r.id);state.equipped=r.icon;toast(r.name+' 구매 완료!');}render();}
document.getElementById('questForm').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('questInput');const name=input.value.trim();if(!name)return;state.quests.push({id:Date.now(),name,detail:'나만의 도전',xp:50,done:false});input.value='';render();toast('새 미션을 추가했어!');});
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===btn.dataset.tab));}));
document.getElementById('resetBtn').addEventListener('click',()=>{if(confirm('레벨, 경험치, 미션 기록을 모두 초기화할까?')){state={quests:starter.map(x=>({...x})),totalXp:0,owned:[],equipped:'🧑‍🚀',doneTotal:0};render();toast('진행 상황을 초기화했어.');}});
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
