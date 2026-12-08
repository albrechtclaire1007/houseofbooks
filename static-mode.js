/* Optional GitHub Pages mode: browser-side host, peer-to-peer public display.
   No relay or account. Pairing codes must be exchanged once per connection. */
(() => {
 const params=new URLSearchParams(location.search);
 if(!params.has('mode')) {
  if(location.protocol==='https:' && !['/host','/display'].includes(location.pathname)) location.replace('?mode=display');
  return;
 }
 const host=params.get('mode')==='host', KEY='hob-v2-session', PUB='hob-v2-public';
 const fresh=()=>({stage:'welcome',r:0,q:0,reveal:false,low:false,players:[{"name":"TETIANA","score":0},{"name":"ANJALI","score":0},{"name":"FATINAZ","score":0},{"name":"VICTORIA","score":0},{"name":"CONSTANCE","score":0},{"name":"LOLA","score":0}],history:[],version:0});
 let S=fresh(), PACK, publicState, pc, dc, status='Not paired', channel;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 if(host) {S=get(KEY)||fresh();if(S.stage==='welcome'&&!S.players.length)S=fresh();}
 publicState=get(PUB)||{...fresh(),title:'We Chase Shadows',roundName:'Highbrow Lowbrow',roundCount:5,questionCount:5,kind:'highlow'};
 const ready=host?fetch('game.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Question pack unavailable');return r.json()}).then(p=>{PACK=p;if(!PACK.rounds[S.r]||!PACK.rounds[S.r].questions[S.q])S=fresh();publish()}):Promise.resolve();
 function current(){const r=PACK.rounds[S.r];return [r,S.stage==='example'?r.example:S.stage==='question'?r.questions[S.q]:null]}
 function snapshot(privateView){const [r,q]=current(), {history,...rest}=S;const data={...clone(rest),title:PACK.title,roundName:r.name,kind:r.kind,rules:r.rules,roundCount:PACK.rounds.length,questionCount:r.questions.length,roundNames:PACK.rounds.map(x=>x.name),canUndo:!!history.length};data.players=data.players.map((p,i)=>({...p,roundPoints:PACK.rounds.map((_,j)=>history.reduce((sum,h)=>sum+(h[0]===i&&h[2]===j?h[1]:0),0))}));if(q){const {a,parts,note,low,...safe}=q;data.item={...safe};if(privateView||S.low)data.item.low=low||'';if(privateView||S.reveal)Object.assign(data.item,{a,parts:parts||[]});if(privateView)data.item.note=note||''}return data}
 function publish(){if(!PACK)return;store(KEY,S);publicState=snapshot(false);store(PUB,publicState);channel?.postMessage(publicState);if(dc?.readyState==='open')dc.send(JSON.stringify(publicState));}
 try{channel=new BroadcastChannel('hob-v2');channel.onmessage=ev=>{if(!host)publicState=ev.data}}catch{}
 window.addEventListener('storage',ev=>{if(!host&&ev.key===PUB)publicState=get(PUB)||publicState});
 async function act(d){await ready;if(!host)throw Error('Host only');const [r,q]=current(),a=d.action,stage=S.stage,change=st=>Object.assign(S,{stage:st,reveal:false,low:false});
  if(a==='setup'){const names=d.names.map(n=>String(n).trim().toUpperCase().slice(0,40)).filter(Boolean);if(names.length<1||names.length>16)throw Error('Enter 1–16 player names.');S=fresh();S.players=names.map(name=>({name,score:0}));}
  else if(a==='next'){if(stage==='welcome'){if(!S.players.length)throw Error('Set up players first');change('intro')}else if(stage==='intro')change('example');else if(stage==='example'){S.q=0;change('question')}else if(stage==='question'){if(S.q+1<r.questions.length){S.q++;change('question')}else change('leaderboard')}else if(stage==='leaderboard'){if(S.r+1<PACK.rounds.length){S.r++;S.q=0;change('intro')}else change('final')}}
  else if(a==='reveal'&&q)S.reveal=!S.reveal;
  else if(a==='low'&&q&&r.kind==='highlow')S.low=true;
  else if(a==='score'){if(stage==='example'||stage==='welcome'||stage==='intro'||(stage==='question'&&r.kind==='discussion'))throw Error('This screen is unscored');if(!S.players[d.i]||![-2,-1,1,2].includes(d.delta))throw Error('Invalid score');S.players[d.i].score+=d.delta;S.history.push([d.i,d.delta,S.r]);}
  else if(a==='undo'){if(S.history.length){const [i,n]=S.history.pop();S.players[i].score-=n;}}
  else if(a==='jump'){if(!PACK.rounds[d.r]||!PACK.rounds[d.r].questions[d.q||0]||!['intro','example','question','leaderboard'].includes(d.stage))throw Error('Invalid jump');S.r=d.r;S.q=d.q||0;change(d.stage);}
  else if(a==='reset')S=fresh();else throw Error('Action not available');S.version++;publish();return snapshot(true);
 }
 window.hobStatic={read:async h=>{await ready;return h?snapshot(true):publicState},act};
 function setStatus(s){status=s;const el=document.getElementById('pair-status');if(el)el.textContent=s;}
 function attach(c){dc=c;c.onopen=()=>{setStatus('Paired · live');if(host)publish();else{const el=document.getElementById('pair-panel');if(el)el.open=false}};c.onclose=()=>setStatus('Disconnected · pair again');c.onerror=()=>setStatus('Connection error');c.onmessage=ev=>{if(!host){try{const v=JSON.parse(ev.data);if(v&&Array.isArray(v.players)&&v.stage){publicState=v;store(PUB,v)}}catch{}}};}
 function newPeer(){if(pc)pc.close();pc=new RTCPeerConnection({iceServers:[]});pc.onconnectionstatechange=()=>{if(['failed','disconnected','closed'].includes(pc.connectionState))setStatus('Disconnected · check Wi-Fi and pair again')};if(host)attach(pc.createDataChannel('house-of-books'));else pc.ondatachannel=ev=>attach(ev.channel);return pc}
 async function gather(p){if(p.iceGatheringState==='complete')return;await new Promise(resolve=>{let timer;const f=()=>{if(p.iceGatheringState==='complete'){clearTimeout(timer);p.removeEventListener('icegatheringstatechange',f);resolve()}};p.addEventListener('icegatheringstatechange',f);timer=setTimeout(()=>{p.removeEventListener('icegatheringstatechange',f);resolve()},10000)})}
 function code(desc){return btoa(JSON.stringify(desc))}function decode(s,type){const v=JSON.parse(atob(s.trim()));if(v.type!==type||typeof v.sdp!=='string')throw Error('Incorrect pairing code');return v;}
 function panel(){const el=document.createElement('details');el.id='pair-panel';el.className='pair-panel';el.open=host;el.innerHTML=`<summary>Device pairing · <span id="pair-status">${status}</span></summary><div class="pair-body"><p><a href="?mode=host" target="_blank" rel="noopener">Host / iPad</a> · <a href="?mode=display" target="_blank" rel="noopener">TV / display</a></p><p>${host?'1. Create a host code. Send it to the Mac. 2. Paste the Mac’s reply here and connect.':'1. Paste the iPad’s host code. 2. Create a reply and send it back to the iPad.'} Same Wi-Fi required. For a test on one device, open both links in tabs; they sync automatically.</p><textarea id="pair-in" placeholder="${host?'Paste reply from Mac':'Paste host code from iPad'}"></textarea><div class="btnrow">${host?'<button id="pair-new">Create host code</button><button id="pair-accept">Connect reply</button>':'<button id="pair-new">Create reply</button>'}</div><textarea id="pair-out" readonly placeholder="Your pairing code appears here"></textarea><button id="pair-copy">Copy code</button><p class="hint">On iPad, paste codes via Notes, Messages or another private method. Close this panel on the TV after pairing. If pairing fails, use the included Mac local server.</p></div>`;document.body.appendChild(el);
 const input=el.querySelector('#pair-in'),output=el.querySelector('#pair-out');const run=async fn=>{try{setStatus('Working…');await fn()}catch(err){setStatus(err.message||'Pairing failed')}};
 el.querySelector('#pair-new').onclick=()=>run(async()=>{const p=newPeer();if(host){await p.setLocalDescription(await p.createOffer());}else{await p.setRemoteDescription(decode(input.value,'offer'));await p.setLocalDescription(await p.createAnswer());}await gather(p);output.value=code(p.localDescription);setStatus(host?'Host code ready':'Reply ready');});
 if(host)el.querySelector('#pair-accept').onclick=()=>run(async()=>{if(!pc)throw Error('Create host code first');await pc.setRemoteDescription(decode(input.value,'answer'));setStatus('Connecting…')});
 el.querySelector('#pair-copy').onclick=async()=>{try{await navigator.clipboard.writeText(output.value);setStatus('Code copied')}catch{output.select();setStatus('Select and copy the code manually')}};
 }
 window.addEventListener('DOMContentLoaded',panel);
})();
