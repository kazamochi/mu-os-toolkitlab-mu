'use strict';
const $=(s,r=document)=>r.querySelector(s);
const tools=[
 {id:'image',name:'画像変換',glyph:'🖼',desc:'PNG/JPEG/WebP変換・リサイズ'},
 {id:'audio',name:'音声WAV化',glyph:'🎵',desc:'音声をWAVに変換して保存'},
 {id:'utility',name:'テキスト整形',glyph:'📝',desc:'文字数・バイト数・表変換'},
 {id:'contrast',name:'コントラスト判定',glyph:'◐',desc:'文字色と背景色の読みやすさ'},
 {id:'net',name:'速度チェッカー',glyph:'◎',desc:'遅延・下り・上りを測定'},
 {id:'warp',name:'ワープシェア',glyph:'⇄',desc:'P2Pでファイル1つを送受信'},
];
const unported=['GIF Converter','動画変換','背景消し（eraser）','画質補正（enhancer）','ベクター化','アズールレーン','カードゲーム','認知ラボ','異常モニター','Japan Pulse','ミニゲーム','クリエイター'];
$('#unportedList').textContent=unported.join(' / ');
let z=10; const openWins=new Map();
function clock(){ $('#clock').textContent=new Date().toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}); }
clock(); setInterval(clock,30000);
const icons=$('#icons');
for(const t of tools){
 const b=document.createElement('button'); b.className='icon';
 b.innerHTML=`<span class="glyph">${t.glyph}</span>${t.name}<br><small>${t.desc}</small>`;
 b.onclick=()=>openTool(t); icons.appendChild(b);
}
$('#startBtn').onclick=()=>{ icons.scrollIntoView(); };
function bring(win){ win.style.zIndex=++z; document.querySelectorAll('.task').forEach(x=>x.classList.toggle('active',x.dataset.id===win.dataset.id)); }
function openTool(t){
 if(openWins.has(t.id)){ const w=openWins.get(t.id); w.style.display='flex'; bring(w); return; }
 const win=document.createElement('section'); win.className='window'; win.dataset.id=t.id;
 const n=openWins.size; win.style.left=(window.innerWidth>640? 180+n*36:8)+'px'; win.style.top=(56+n*28)+'px';
 win.innerHTML=`<div class="titlebar"><strong>${t.name}</strong><button data-a="min" aria-label="最小化">−</button><button data-a="close" aria-label="閉じる">×</button></div><div class="content"></div>`;
 $('#windows').appendChild(win); openWins.set(t.id,win); bring(win);
 const task=document.createElement('button'); task.className='task active'; task.dataset.id=t.id; task.textContent=t.name;
 task.onclick=()=>{ win.style.display=win.style.display==='none'?'flex':'none'; if(win.style.display!=='none')bring(win); };
 $('#tasks').appendChild(task);
 win.addEventListener('pointerdown',()=>bring(win));
 win.querySelector('[data-a=min]').onclick=e=>{e.stopPropagation();win.style.display='none';task.classList.remove('active');};
 win.querySelector('[data-a=close]').onclick=e=>{e.stopPropagation();win.remove();task.remove();openWins.delete(t.id);};
 drag(win);
 builders[t.id](win.querySelector('.content'));
}
function drag(win){
 const bar=win.querySelector('.titlebar'); let sx,sy,ox,oy,on=false;
 bar.addEventListener('pointerdown',e=>{ if(e.target.tagName==='BUTTON')return; on=true;sx=e.clientX;sy=e.clientY;ox=win.offsetLeft;oy=win.offsetTop;bar.setPointerCapture(e.pointerId);});
 bar.addEventListener('pointermove',e=>{ if(!on)return; win.style.left=Math.max(0,Math.min(innerWidth-80,ox+e.clientX-sx))+'px'; win.style.top=Math.max(40,Math.min(innerHeight-110,oy+e.clientY-sy))+'px';});
 bar.addEventListener('pointerup',()=>on=false);
}
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
const builders={
 image(c){
  c.innerHTML=`<p>画像を選んで、形式と横幅を指定して保存します。処理はブラウザ内だけです。</p>
  <label>画像ファイル<input type="file" accept="image/*"></label>
  <div class="row"><div><label>形式<select><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select></label></div>
  <div><label>横幅（空欄=元のまま）<input type="number" min="1" placeholder="例: 800"></label></div></div>
  <img class="preview" alt="" hidden><div class="out">未選択</div><button class="btn">変換して保存</button>`;
  const [file,sel,width]=[c.querySelector('input[type=file]'),c.querySelector('select'),c.querySelector('input[type=number]')];
  const img=c.querySelector('img'),out=c.querySelector('.out'); let bmp=null,name='image';
  file.onchange=async()=>{ const f=file.files[0]; if(!f)return; name=f.name.replace(/\.[^.]+$/,'');
    try{ bmp=await createImageBitmap(f); img.src=URL.createObjectURL(f); img.hidden=false; out.textContent=`${f.name} / ${bmp.width}×${bmp.height}px`; }
    catch(e){ out.textContent='読み込めませんでした: '+e.message; } };
  c.querySelector('.btn').onclick=()=>{ if(!bmp){out.textContent='先に画像を選んでください';return;}
    const w=width.value?Math.max(1,+width.value):bmp.width, h=Math.round(bmp.height*w/bmp.width);
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const ctx=cv.getContext('2d'); if(sel.value==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}
    ctx.drawImage(bmp,0,0,w,h);
    cv.toBlob(b=>{ if(!b){out.textContent='このブラウザではその形式に変換できませんでした';return;}
      download(b,`${name}-mu.${sel.value.split('/')[1].replace('jpeg','jpg')}`); out.textContent=`保存しました: ${w}×${h}px`; },sel.value,0.92); };
 },
 audio(c){
  c.innerHTML=`<p>音声ファイル（mp3/m4a/wav等、ブラウザが読めるもの）をWAVに変換します。</p>
  <label>音声ファイル<input type="file" accept="audio/*"></label><div class="out">未選択</div><button class="btn">WAVにして保存</button>`;
  const file=c.querySelector('input'),out=c.querySelector('.out');
  c.querySelector('.btn').onclick=async()=>{ const f=file.files[0]; if(!f){out.textContent='先に音声を選んでください';return;}
   out.textContent='変換中…';
   try{ const ac=new (window.AudioContext||window.webkitAudioContext)();
    const buf=await ac.decodeAudioData(await f.arrayBuffer());
    download(encodeWav(buf),f.name.replace(/\.[^.]+$/,'')+'-mu.wav');
    out.textContent=`保存しました: ${buf.duration.toFixed(1)}秒 / ${buf.sampleRate}Hz / ${buf.numberOfChannels}ch`;
   }catch(e){ out.textContent='変換できませんでした（形式が読めない可能性）: '+e.message; } };
 },
 utility(c){
  c.innerHTML=`<label>テキスト<textarea placeholder="ここに貼る"></textarea></label>
  <button class="btn secondary" data-a="count">文字数・バイト数</button>
  <button class="btn secondary" data-a="md">表をMarkdownに変換</button>
  <div class="out">結果がここに出ます</div>`;
  const ta=c.querySelector('textarea'),out=c.querySelector('.out');
  c.querySelector('[data-a=count]').onclick=()=>{ const s=ta.value;
   out.textContent=`文字数（見た目）: ${[...new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(s)].length}\nコードポイント: ${[...s].length}\nUTF-8バイト: ${new TextEncoder().encode(s).length}\n行数: ${s?s.split(/\n/).length:0}`; };
  c.querySelector('[data-a=md]').onclick=()=>{ const rows=ta.value.trim().split(/\n/).map(r=>r.split('\t'));
   if(rows.length<1||rows[0].length<2){out.textContent='タブ区切りの表（Excelからコピーしたもの）を貼ってください';return;}
   const esc=x=>x.replace(/\|/g,'\\|');
   out.textContent=['| '+rows[0].map(esc).join(' | ')+' |','| '+rows[0].map(()=>'---').join(' | ')+' |',
    ...rows.slice(1).map(r=>'| '+rows[0].map((_,i)=>esc(r[i]||'')).join(' | ')+' |')].join('\n'); };
 },
 contrast(c){
  c.innerHTML=`<div class="row"><div><label>文字色<input type="color" value="#333333"></label></div>
  <div><label>背景色<input type="color" value="#ffffff"></label></div></div>
  <div class="out" id="pv">見本テキスト Sample 123</div><div class="out" id="res"></div>`;
  const [fg,bg]=c.querySelectorAll('input[type=color]'),pv=c.querySelector('#pv'),res=c.querySelector('#res');
  const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4));return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];};
  const upd=()=>{ pv.style.color=fg.value; pv.style.background=bg.value;
   const r=(Math.max(lum(fg.value),lum(bg.value))+0.05)/(Math.min(lum(fg.value),lum(bg.value))+0.05);
   res.textContent=`コントラスト比 ${r.toFixed(2)}:1 / 通常文字 AA ${r>=4.5?'合格':'不合格'}・AAA ${r>=7?'合格':'不合格'} / 大きい文字 AA ${r>=3?'合格':'不合格'}`; };
  fg.oninput=bg.oninput=upd; upd();
 },
 net(c){
  c.innerHTML=`<p>Cloudflare（speed.cloudflare.com）と実際に通信して測ります。開始すると最大で約12MBのデータを使います。</p>
  <button class="btn" data-a="start">測定開始</button> <button class="btn secondary" data-a="cancel" disabled>中止</button>
  <div class="out">未測定</div>`;
  const out=c.querySelector('.out'),start=c.querySelector('[data-a=start]'),cancel=c.querySelector('[data-a=cancel]');
  let ac=null;
  const mbps=(bytes,sec)=>bytes*8/sec/1e6;
  cancel.onclick=()=>{ if(ac)ac.abort(); };
  start.onclick=async()=>{
   ac=new AbortController(); start.disabled=true; cancel.disabled=false;
   const lines=[]; const show=t=>{out.textContent=[...lines,t].filter(Boolean).join('\n');};
   try{
    show('遅延を測定中…');
    const lats=[]; let colo='',city='';
    for(let i=0;i<10;i++){
     const t0=performance.now();
     const r=await fetch('https://speed.cloudflare.com/__down?bytes=100',{cache:'no-store',signal:ac.signal});
     colo=r.headers.get('cf-meta-colo')||colo; city=r.headers.get('cf-meta-city')||city;
     await r.arrayBuffer(); lats.push(performance.now()-t0);
    }
    lats.sort((a,b)=>a-b);
    const med=lats[Math.floor(lats.length/2)];
    const jit=lats.slice(1).reduce((a,v,i)=>a+Math.abs(v-lats[i]),0)/(lats.length-1);
    lines.push(`遅延（中央値）: ${med.toFixed(0)} ms / ジッタ: ${jit.toFixed(0)} ms`);
    if(colo)lines.push(`サーバー: ${colo}${city?'（'+city+'）':''}`);
    let down=null;
    for(const size of [100000,500000,2000000,8000000]){
     show(`下りを測定中…（${(size/1e6).toFixed(1)}MB）`);
     const t0=performance.now();
     const r=await fetch('https://speed.cloudflare.com/__down?bytes='+size,{cache:'no-store',signal:ac.signal});
     if(!r.ok)throw new Error('下り測定でHTTP '+r.status);
     let got=0; const rd=r.body.getReader();
     for(;;){ const {done,value}=await rd.read(); if(done)break; got+=value.length;
       show(`下りを測定中… ${(got/1e6).toFixed(1)} / ${(size/1e6).toFixed(1)} MB`); }
     const sec=(performance.now()-t0)/1000; down=mbps(got,sec);
     if(sec>4)break;
    }
    lines.push(`下り: ${down.toFixed(1)} Mbps`);
    let up=null;
    for(const size of [50000,200000,1000000]){
     show(`上りを測定中…（${(size/1e6).toFixed(2)}MB送信）`);
     const body=new Blob([new Uint8Array(size)]);
     const t0=performance.now();
     const r=await fetch('https://speed.cloudflare.com/__up',{method:'POST',body,cache:'no-store',signal:ac.signal});
     if(!r.ok)throw new Error('上り測定でHTTP '+r.status);
     await r.text();
     const sec=(performance.now()-t0)/1000; up=mbps(size,sec);
     if(sec>4)break;
    }
    lines.push(`上り: ${up.toFixed(1)} Mbps`);
    show('測定完了（回線・時間帯・サーバー距離で変わります）');
   }catch(e){
    show(e.name==='AbortError'?'中止しました':'測定できませんでした: '+e.message);
   }finally{ start.disabled=false; cancel.disabled=true; ac=null; }
  };
 },
 warp(c){
  c.innerHTML=`<p>ファイル1つを相手と直接やり取りします。接続の仲介にはPeerJSのクラウドを使い、ファイル自体はP2Pで流れます（環境により中継される場合があります）。</p>
  <div class="row"><div><button class="btn" data-a="sendMode">送る側になる</button></div>
  <div><button class="btn secondary" data-a="recvMode">受ける側になる</button></div></div>
  <div data-a="area"></div><div class="out">どちらかを選んでください</div>`;
  const out=c.querySelector('.out'),area=c.querySelector('[data-a=area]');
  const loadPeer=()=>new Promise((res,rej)=>{
   if(window.Peer)return res();
   const sc=document.createElement('script');
   sc.src='https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js';
   sc.onload=()=>window.Peer?res():rej(new Error('PeerJSが読み込めませんでした'));
   sc.onerror=()=>rej(new Error('PeerJSのCDNに接続できませんでした（ネット接続を確認）'));
   document.head.appendChild(sc);
  });
  const CHUNK=65536;
  c.querySelector('[data-a=sendMode]').onclick=async()=>{
   area.innerHTML=''; out.textContent='PeerJSを読み込み中…';
   try{ await loadPeer(); }catch(e){ out.textContent=e.message; return; }
   const code='mu-'+Math.random().toString(36).slice(2,8);
   const peer=new Peer(code); let conn=null;
   out.textContent='コード発行中…';
   peer.on('open',id=>{ out.textContent=`あなたのコード: ${id}
受ける側にこのコードを伝えて、接続を待ってください`; });
   peer.on('error',e=>{ out.textContent='接続エラー: '+e.type+' '+e.message; });
   peer.on('connection',cn=>{
    conn=cn;
    conn.on('open',()=>{
     out.textContent='相手と接続しました。送るファイルを選んでください（1ファイル）';
     area.innerHTML=`<label>送るファイル<input type="file"></label><button class="btn">送信</button>`;
     const file=area.querySelector('input');
     area.querySelector('.btn').onclick=async()=>{
      const f=file.files[0]; if(!f){out.textContent='先にファイルを選んでください';return;}
      try{
       conn.send({type:'meta',name:f.name,size:f.size,mime:f.type});
       let sent=0;
       while(sent<f.size){
        const buf=await f.slice(sent,sent+CHUNK).arrayBuffer();
        conn.send(buf); sent+=buf.byteLength;
        while(conn.dataChannel && conn.dataChannel.bufferedAmount>1048576)
         await new Promise(r=>setTimeout(r,50));
        out.textContent=`送信中… ${Math.round(sent/f.size*100)}%（${(sent/1e6).toFixed(1)} / ${(f.size/1e6).toFixed(1)} MB）`;
       }
       conn.send({type:'done'});
       out.textContent=`送信完了: ${f.name}（${(f.size/1e6).toFixed(2)} MB）`;
      }catch(e){ out.textContent='送信に失敗しました: '+e.message; }
     };
    });
    conn.on('close',()=>{ out.textContent='相手との接続が切れました'; });
    conn.on('error',e=>{ out.textContent='接続エラー: '+e.message; });
   });
  };
  c.querySelector('[data-a=recvMode]').onclick=async()=>{
   out.textContent='PeerJSを読み込み中…';
   try{ await loadPeer(); }catch(e){ out.textContent=e.message; return; }
   area.innerHTML=`<label>相手のコード<input placeholder="mu-xxxxxx"></label><button class="btn">接続</button>`;
   const input=area.querySelector('input');
   area.querySelector('.btn').onclick=()=>{
    const code=input.value.trim(); if(!code){out.textContent='コードを入力してください';return;}
    const peer=new Peer(); let meta=null,chunks=[],got=0;
    out.textContent='接続中…';
    peer.on('error',e=>{ out.textContent='接続エラー: '+e.type+'（コードが違うか、相手が待っていない可能性があります）'; });
    peer.on('open',()=>{
     const conn=peer.connect(code,{reliable:true});
     conn.on('open',()=>{ out.textContent='接続しました。相手がファイルを選ぶのを待っています'; });
     conn.on('data',d=>{
      if(d && d.type==='meta'){ meta=d; chunks=[]; got=0;
       out.textContent=`受信開始: ${meta.name}（${(meta.size/1e6).toFixed(2)} MB）`; return; }
      if(d && d.type==='done'){
       const blob=new Blob(chunks,{type:meta?meta.mime:''});
       out.textContent=`受信完了: ${meta?meta.name:''}`;
       const b=document.createElement('button'); b.className='btn'; b.textContent='保存する';
       b.onclick=()=>download(blob,meta?meta.name:'warp-share-mu');
       area.appendChild(b); return; }
      const buf=d instanceof ArrayBuffer?d:(d&&d.buffer?d.buffer:null);
      if(buf){ chunks.push(buf); got+=buf.byteLength;
       if(meta)out.textContent=`受信中… ${Math.round(got/meta.size*100)}%（${(got/1e6).toFixed(1)} / ${(meta.size/1e6).toFixed(1)} MB）`; }
     });
     conn.on('close',()=>{ if(!meta||got<meta.size)out.textContent='接続が切れました（受信は完了していません）'; });
     conn.on('error',e=>{ out.textContent='接続エラー: '+e.message; });
    });
   };
  };
 }

};
function encodeWav(buf){
 const ch=Math.min(2,buf.numberOfChannels),sr=buf.sampleRate,len=buf.length;
 const bytes=44+len*ch*2,ab=new ArrayBuffer(bytes),v=new DataView(ab);
 const ws=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 ws(0,'RIFF');v.setUint32(4,bytes-8,true);ws(8,'WAVEfmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);
 v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);
 ws(36,'data');v.setUint32(40,len*ch*2,true);
 const chans=[...Array(ch)].map((_,i)=>buf.getChannelData(i)); let o=44;
 for(let i=0;i<len;i++)for(let k=0;k<ch;k++){const s=Math.max(-1,Math.min(1,chans[k][i]));v.setInt16(o,s<0?s*0x8000:s*0x7fff,true);o+=2;}
 return new Blob([ab],{type:'audio/wav'});
}
