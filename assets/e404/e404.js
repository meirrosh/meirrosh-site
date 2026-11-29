(function(){
"use strict";
/* ================= background switches ================= */
const L=[...document.querySelectorAll("#e4bg i")],S=[...document.querySelectorAll(".sw")];let cur=-1;
const load=i=>{const e=L[i];if(!e.style.backgroundImage)e.style.backgroundImage="url("+e.dataset.s+")"};
addEventListener("load",()=>setTimeout(()=>L.forEach((_,i)=>load(i)),900));
const at=(e,b)=>{const r=b.getBoundingClientRect();e.style.setProperty("--cx",(r.left+r.width/2)+"px");e.style.setProperty("--cy",(r.top+r.height/2)+"px")};
/* ---- themes: layout + 404 style per switch ---- */
const IN=document.querySelector(".e4in"),DP=[0,1,2].map(i=>[...document.querySelectorAll(`#e4svg use[data-d="${i}"]`)]);
const C=[0,1,2].map(i=>{try{const b=DP[i][0].getBBox();return [b.x+b.width/2,b.y+b.height/2]}catch(_){return [0,0]}});
const BX=document.getElementById("e4svg").dataset.box.split(" ").map(Number);
/* pose per digit: [rotate°, dx, dy, scale] */
const stack=i=>{const s=1;return [0,(BX[0]+BX[2]/2)-C[i][0],(BX[1]+BX[3]/2+(i-1)*BX[3]*1.08)-C[i][1],s]};
const POSE={0:[[0,0,0,1],[0,0,0,1],[0,0,0,1]],1:[0,1,2].map(stack),2:[[-9,0,0,1],[7,0,0,1],[-5,0,0,1]],3:[[-6,0,-70,1],[0,0,0,1],[3,0,-15,1]],4:[[0,0,0,1],[0,0,0,1],[0,0,0,1]]};
let pose=POSE[0].map(r=>r.slice()),tw=0;
function poseTo(t){const from=pose.map(r=>r.slice()),to=POSE[t],t0=performance.now();cancelAnimationFrame(tw);
  const step=now=>{let k=Math.min(1,(now-t0)/800);k=1-Math.pow(1-k,3);
    DP.forEach((us,i)=>{const r=from[i].map((v,j)=>v+(to[i][j]-v)*k);pose[i]=r;const [cx,cy]=C[i];
      const tf=`translate(${cx+r[1]} ${cy+r[2]}) rotate(${r[0]}) scale(${r[3]}) translate(${-cx} ${-cy})`;us.forEach(u=>u.setAttribute("transform",tf))});
    if(k<1)tw=requestAnimationFrame(step)};tw=requestAnimationFrame(step)}
let th=0;
function theme(t){if(t===th)return;th=t;IN.classList.add("swap");
  setTimeout(()=>{document.body.classList.remove("t1","t2","t3","t4");if(t)document.body.classList.add("t"+t);IN.classList.remove("swap");poseTo(t)},320)}
function set(i,on){
  S.forEach((b,j)=>b.setAttribute("aria-checked",on&&j===i));
  const prev=cur;cur=on?i:-1;theme(on?i+1:0);
  {const h=document.querySelector(".e4h"),w=document.getElementById("e4way"),hb=document.querySelector(".e4home");if(h&&h.classList.contains("open")){h.classList.remove("open");w.hidden=true;hb.setAttribute("aria-expanded","false")}}
  if(on){const e=L[i];load(i);at(e,S[i]);e.style.zIndex=3;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("on")))}
  if(prev>=0&&prev!==cur){const e=L[prev];if(on){e.style.zIndex=1;setTimeout(()=>{if(cur!==prev){e.style.transition="none";e.classList.remove("on");e.offsetWidth;e.style.transition=""}},1350)}else{at(e,S[prev]);e.classList.remove("on")}}
}
S.forEach((b,i)=>{
  let sy=null,moved=false;const k=b.querySelector(".k");
  b.addEventListener("pointerdown",e=>{sy=e.clientY;moved=false;try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener("pointermove",e=>{if(sy===null)return;const d=e.clientY-sy;if(Math.abs(d)>3){moved=true;b.classList.add("drag");const base=b.getAttribute("aria-checked")==="true"?3:23;k.style.top=Math.min(23,Math.max(3,base+d))+"px"}});
  const end=()=>{if(sy===null)return;b.classList.remove("drag");if(moved){const y=parseFloat(k.style.top);k.style.top="";set(i,(isNaN(y)?23:y)<13)}sy=null};
  b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);
  b.addEventListener("click",()=>{if(moved){moved=false;return}set(i,b.getAttribute("aria-checked")!=="true")});
});

/* take me home → two ways */
(function(){const b=document.querySelector(".e4home"),w=document.getElementById("e4way");if(!b)return;
  b.addEventListener("click",()=>{w.hidden=false;b.setAttribute("aria-expanded","true");requestAnimationFrame(()=>b.parentNode.classList.add("open"));setTimeout(()=>w.querySelector("a").focus({preventScroll:true}),60)})})();
/* ================= spotlight on the gold digits ================= */
(function(){const svg=document.getElementById("e4svg"),g=document.getElementById("e4spot");if(!svg||!g)return;
  const [bx,by,bw,bh]=svg.dataset.box.split(" ").map(Number);let tx=bx+bw/2,ty=by+bh/2,x=tx,y=ty,last=-1e9,t0=performance.now();
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const m=svg.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());tx=p.x;ty=p.y;last=performance.now()},{passive:true});
  function tick(now){
    if(now-last>2600){const t=(now-t0)/1000;tx=bx+bw*(.5+.42*Math.sin(t*.23));ty=by+bh*(.5+.38*Math.sin(t*.31+1.2))}
    const k=now-last>2600?.025:.09;x+=(tx-x)*k;y+=(ty-y)*k;g.setAttribute("cx",x.toFixed(1));g.setAttribute("cy",y.toFixed(1));
    if(!still)requestAnimationFrame(tick)}
  requestAnimationFrame(tick)})();

/* ================= drawing toolkit ================= */
const IC={
 brush:'<path d="M14.5 4.5l5 5L10 19l-5.5 1 1-5.5z"/><path d="M12.5 6.5l5 5"/><path d="M5.5 14.5c1.5.3 3.7 2.5 4 4"/>',
 pen:'<path d="M12 3l4.5 7.5-4.5 10.5-4.5-10.5z"/><path d="M12 13.2v7.8"/><circle cx="12" cy="11.4" r="1.4"/>',
 pencil:'<path d="M16.8 3.8l3.4 3.4L8.6 18.8l-4.4 1 1-4.4z"/><path d="M14.6 6l3.4 3.4"/><path d="M5.2 15.4l3.4 3.4"/>',
 marker:'<path d="M14 3.5l6.5 6.5-7 7-6.5-6.5z"/><path d="M7 10.5l-2.6 5.8 3.3 3.3 5.8-2.6"/><path d="M4.4 16.3L3 21l4.7-1.4"/>',
 eraser:'<path d="M9 20h11"/><path d="M4.4 14.6l9.2-9.2a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L11 20H8.8l-4.4-4.4a.7.7 0 010-1z"/><path d="M8.6 10.4l5 5"/>',
 undo:'<path d="M8 8.5H15a5 5 0 010 10h-4"/><path d="M11 5L7.5 8.5 11 12"/>',
 redo:'<path d="M16 8.5H9a5 5 0 000 10h4"/><path d="M13 5l3.5 3.5L13 12"/>',
 clear:'<path d="M5 7h14"/><path d="M9.5 7V5h5v2"/><path d="M7 7l1 12.5h8L17 7"/><path d="M10.5 10.5v6M13.5 10.5v6"/>',
 close:'<path d="M7 7l10 10M17 7L7 17"/>'
};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const TOOLS=[["pen","עט קליגרפי"],["pencil","עיפרון"],["marker","מרקר"],["eraser","מחק"]];
const SIZES={pen:[6,11,18],pencil:[1.6,3,5],marker:[14,24,38],eraser:[14,28,48]};
const COLORS=[["#f2d68a","זהב"],["#ffffff","לבן"],["#9db8ec","תכלת"],["#f0a6a6","ורוד"],["#9fe0c4","מנטה"],["#c9a4f0","סגול"]];

const tk=document.createElement("div");tk.className="tk";tk.innerHTML=
 `<button class="tk-fab" aria-label="כלי ציור – פתיחה" aria-expanded="false">${svg("brush")}</button>
  <div class="tk-pan" role="toolbar" aria-label="כלי ציור">
   <div class="tk-grip" title="גרירה" aria-hidden="true"><i></i></div>
   ${TOOLS.map(([t,n])=>`<button class="tk-b" data-t="${t}" aria-pressed="false" aria-label="${n}">${svg(t)}<span class="tk-tip">${n}</span></button>`).join("")}
   <span class="tk-sep"></span>
   <div class="tk-sz">${[0,1,2].map(i=>`<button class="tk-z${i===1?" on":""}" data-z="${i}" aria-label="עובי ${["דק","בינוני","עבה"][i]}"><i style="width:${[5,9,14][i]}px;height:${[5,9,14][i]}px"></i></button>`).join("")}</div>
   <span class="tk-sep"></span>
   <div class="tk-cl">${COLORS.map(([c,n],i)=>`<button class="tk-c${i===0?" on":""}" data-c="${c}" style="background:${c}" aria-label="צבע ${n}"></button>`).join("")}<button class="tk-c tk-more" aria-label="בחירת צבע מגלגל הצבעים"></button></div>
   <span class="tk-sep"></span>
   <button class="tk-b" data-a="undo" aria-label="ביטול פעולה" disabled>${svg("undo")}<span class="tk-tip">ביטול</span></button>
   <button class="tk-b" data-a="redo" aria-label="חזרה על פעולה" disabled>${svg("redo")}<span class="tk-tip">חזרה</span></button>
   <button class="tk-b" data-a="clear" aria-label="ניקוי הכול" disabled>${svg("clear")}<span class="tk-tip">ניקוי</span></button>
   <span class="tk-sep"></span>
   <button class="tk-b" data-a="close" aria-label="סגירת כלי הציור">${svg("close")}<span class="tk-tip">סגירה</span></button>
  </div>`;
document.body.appendChild(tk);
const cv=document.createElement("canvas");cv.id="e4cv";const lv=document.createElement("canvas");lv.id="e4live";
document.body.append(cv,lv);
const cx=cv.getContext("2d"),lx=lv.getContext("2d");
let DPR=1,W=0,H=0;
function fit(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;[cv,lv].forEach(c=>{c.width=W*DPR;c.height=H*DPR});redraw()}
const st={tool:null,size:1,color:"#f2d68a"},strokes=[],undone=[];let live=null;

/* stroke rendering (normalized coords so it survives resize) + smoothing */
function rdp(P,eps){if(P.length<3)return P;let dmax=0,idx=0;const [ax,ay]=P[0],[bx,by]=P[P.length-1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;
  for(let i=1;i<P.length-1;i++){const d=Math.abs(dy*P[i][0]-dx*P[i][1]+bx*ay-by*ax)/L;if(d>dmax){dmax=d;idx=i}}
  if(dmax>eps){const l=rdp(P.slice(0,idx+1),eps),r=rdp(P.slice(idx),eps);return l.slice(0,-1).concat(r)}return [P[0],P[P.length-1]]}
function chaikin(P,n){for(let k=0;k<n;k++){if(P.length<3)return P;const Q=[P[0]];for(let i=0;i<P.length-1;i++){const [x0,y0]=P[i],[x1,y1]=P[i+1];Q.push([x0*.75+x1*.25,y0*.75+y1*.25],[x0*.25+x1*.75,y0*.25+y1*.75])}Q.push(P[P.length-1]);P=Q}return P}
function smooth(pts,eps){let P=pts.map(p=>[p[0]*W,p[1]*H]);const D=[P[0]];for(const q of P){const l=D[D.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>=1.5)D.push(q)}
  if(D.length>1&&D[D.length-1]!==P[P.length-1])D.push(P[P.length-1]);
  /* moving average to calm hand jitter (ends stay put) */
  const k=4,A=D.map((p,i)=>{if(i<1||i>D.length-2)return p;let sx=0,sy=0,n=0;for(let j=Math.max(0,i-k);j<=Math.min(D.length-1,i+k);j++){sx+=D[j][0];sy+=D[j][1];n++}return [sx/n,sy/n]});
  return chaikin(rdp(A,eps),3)}
function line(ctx,P){ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);if(P.length===1)ctx.lineTo(P[0][0]+.1,P[0][1]);for(let i=1;i<P.length;i++)ctx.lineTo(P[i][0],P[i][1])}
const NIB=[Math.cos(-Math.PI/4),Math.sin(-Math.PI/4)];
function render(ctx,s){
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.lineCap="round";ctx.lineJoin="round";
  const w=SIZES[s.tool][s.size];
  if(s.tool==="eraser"){const P=smooth(s.pts,1.5);ctx.globalCompositeOperation="destination-out";ctx.strokeStyle="#000";ctx.lineWidth=w;line(ctx,P);ctx.stroke()}
  else if(s.tool==="marker"){const P=smooth(s.pts,3.2);ctx.globalAlpha=.4;ctx.strokeStyle=s.color;ctx.lineWidth=w;ctx.shadowColor=s.color;ctx.shadowBlur=5;line(ctx,P);ctx.stroke()}
  else if(s.tool==="pencil"){const P=smooth(s.pts,2.4);ctx.strokeStyle=s.color;ctx.globalAlpha=.75;ctx.lineWidth=w;line(ctx,P);ctx.stroke();ctx.globalAlpha=.22;ctx.lineWidth=w*2.1;line(ctx,P);ctx.stroke()}
  else{ /* calligraphy pen: broad nib at 45° */
    const P=smooth(s.pts,1.6),hx=NIB[0]*w/2,hy=NIB[1]*w/2;ctx.fillStyle=s.color;ctx.strokeStyle=s.color;ctx.shadowColor=s.color;ctx.shadowBlur=3;
    ctx.beginPath();if(P.length===1){const [x,y]=P[0];ctx.moveTo(x+hx,y+hy);ctx.lineTo(x-hx,y-hy);ctx.lineWidth=1.4;ctx.stroke()}
    for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],[bx,by]=P[i];ctx.moveTo(ax+hx,ay+hy);ctx.lineTo(bx+hx,by+hy);ctx.lineTo(bx-hx,by-hy);ctx.lineTo(ax-hx,ay-hy);ctx.closePath()}
    ctx.fill("nonzero");ctx.shadowBlur=0;ctx.lineWidth=.9;line(ctx,P);ctx.stroke()}
  ctx.restore();
}
function redraw(){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);strokes.forEach(s=>render(cx,s));btns()}
function liveDraw(){lx.setTransform(1,0,0,1,0,0);lx.clearRect(0,0,lv.width,lv.height);if(!live)return;
  if(live.tool==="eraser"){redraw();const tmp={...live};render(cx,tmp)}else render(lx,live)}
lv.addEventListener("pointerdown",e=>{if(!st.tool)return;e.preventDefault();try{lv.setPointerCapture(e.pointerId)}catch(_){}
  live={tool:st.tool,size:st.size,color:st.color,pts:[[e.clientX/W,e.clientY/H]]};liveDraw()});
lv.addEventListener("pointermove",e=>{if(!live)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];evs.forEach(v=>live.pts.push([v.clientX/W,v.clientY/H]));liveDraw()});
const fin=()=>{if(!live)return;strokes.push(live);undone.length=0;live=null;lx.clearRect(0,0,lv.width,lv.height);redraw()};
lv.addEventListener("pointerup",fin);lv.addEventListener("pointercancel",fin);

/* toolbar behaviour */
const $$=q=>[...tk.querySelectorAll(q)],btn=a=>tk.querySelector(`[data-a="${a}"]`);
function btns(){btn("undo").disabled=!strokes.length;btn("redo").disabled=!undone.length;btn("clear").disabled=!strokes.length}
function pick(t){st.tool=st.tool===t?null:t;$$("[data-t]").forEach(b=>{const on=b.dataset.t===st.tool;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});document.body.classList.toggle("drawing",!!st.tool)}
$$("[data-t]").forEach(b=>b.addEventListener("click",()=>pick(b.dataset.t)));
$$(".tk-z").forEach(b=>b.addEventListener("click",()=>{st.size=+b.dataset.z;$$(".tk-z").forEach(x=>x.classList.toggle("on",x===b));if(!st.tool)pick("pen")}));
const more=tk.querySelector(".tk-more");
/* custom colour picker in the site's style */
const cp=document.createElement("div");cp.className="cp";cp.setAttribute("role","dialog");cp.setAttribute("aria-label","בחירת צבע");
cp.innerHTML='<div class="cp-sv" tabindex="0" aria-label="רוויה ובהירות"><i class="cp-dot"></i></div><div class="cp-hue" tabindex="0" aria-label="גוון"><i class="cp-hk"></i></div><div class="cp-row"><span class="cp-prev"></span><span class="cp-hex" dir="ltr"></span><button class="cp-ed" aria-label="דגימת צבע מהמסך"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.6 5.4l4 4"/><path d="M16.6 3.4a2.1 2.1 0 013 3l-2.4 2.4-3-3z"/><path d="M14.2 6.6L5.6 15.2 5 19l3.8-.6 8.6-8.6"/></svg></button></div>';
document.body.appendChild(cp);
let cH=42,cS=.55,cV=.95;
const hsv2hex=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return "#"+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("")};
const sv=cp.querySelector(".cp-sv"),hue=cp.querySelector(".cp-hue"),dot=cp.querySelector(".cp-dot"),hk=cp.querySelector(".cp-hk"),pv=cp.querySelector(".cp-prev"),hx=cp.querySelector(".cp-hex");
function paint(apply){const c=hsv2hex(cH,cS,cV);sv.style.background=`linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${cH},100%,50%))`;
  dot.style.left=(cS*100)+"%";dot.style.top=((1-cV)*100)+"%";dot.style.background=c;hk.style.left=(cH/360*100)+"%";hk.style.background=`hsl(${cH},100%,50%)`;pv.style.background=c;hx.textContent=c.toUpperCase();
  if(apply){st.color=c;more.style.background=c;more.dataset.c=c;$$(".tk-c").forEach(x=>x.classList.toggle("on",x===more));if(!st.tool||st.tool==="eraser")pick("pen")}}
function drag(el,fn){el.addEventListener("pointerdown",e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}const mv=ev=>{const r=el.getBoundingClientRect();fn(Math.min(1,Math.max(0,(ev.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(ev.clientY-r.top)/r.height)));paint(true)};mv(e);
  const up=()=>{el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up)};el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up)})}
drag(sv,(x,y)=>{cS=x;cV=1-y});drag(hue,x=>{cH=x*360});
sv.addEventListener("keydown",e=>{const d=e.shiftKey?.1:.02;if(e.key==="ArrowRight")cS=Math.min(1,cS+d);else if(e.key==="ArrowLeft")cS=Math.max(0,cS-d);else if(e.key==="ArrowUp")cV=Math.min(1,cV+d);else if(e.key==="ArrowDown")cV=Math.max(0,cV-d);else return;e.preventDefault();paint(true)});
hue.addEventListener("keydown",e=>{const d=e.shiftKey?20:4;if(e.key==="ArrowRight")cH=(cH+d)%360;else if(e.key==="ArrowLeft")cH=(cH-d+360)%360;else return;e.preventDefault();paint(true)});
/* eyedropper: native where available, otherwise sample what the page shows (background art + drawing) */
const ed=cp.querySelector(".cp-ed");
function hex2hsv(hx){const n=parseInt(hx.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
  if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return [h,mx?d/mx:0,mx]}
function useHex(hx){[cH,cS,cV]=hex2hsv(hx);paint(true)}
let svgImg=null;function prepSvg(){const sv=document.getElementById("e4svg");if(!sv)return;const c=sv.cloneNode(true);c.querySelectorAll(".hl,.g,.gr,.gb,.bp").forEach(n=>n.remove());
  c.setAttribute("xmlns","http://www.w3.org/2000/svg");const st=document.createElementNS("http://www.w3.org/2000/svg","style");
  st.textContent=".L{fill:none;stroke-linejoin:round}.b{stroke:#cfa553;stroke-width:6;--zf:url(#e4gold);fill:#0a0b18}";c.insertBefore(st,c.firstChild);
  const r=sv.getBoundingClientRect();c.setAttribute("width",r.width);c.setAttribute("height",r.height);
  const im=new Image();im.onload=()=>{svgImg=im};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c))}
function sampleAt(x,y){
  /* text under the finger → its colour */
  const el=document.elementsFromPoint(x,y).find(n=>n!==cv&&n!==lv&&!n.closest(".cp"));
  if(el&&/^(EM|H2|A|P|SPAN|B)$/.test(el.tagName)&&el.textContent.trim()){if(el.tagName==="EM")return "#e3c272";const m=getComputedStyle(el).color.match(/\d+/g);if(m)return "#"+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,"0")).join("")}
  const c=document.createElement("canvas");c.width=c.height=1;const g=c.getContext("2d");g.fillStyle="#080913";g.fillRect(0,0,1,1);
  const bg=cur>=0?L[cur]:null;
  if(bg&&bg._img&&bg._img.complete){const im=bg._img,s=Math.max(innerWidth/im.naturalWidth,innerHeight/im.naturalHeight)*1.02,w=im.naturalWidth*s,h=im.naturalHeight*s;
    g.filter="brightness(.62)";g.drawImage(im,(innerWidth-w)/2-x,(innerHeight-h)/2-y,w,h);g.filter="none"}
  const sv=document.getElementById("e4svg");if(svgImg&&sv){const r=sv.getBoundingClientRect();g.drawImage(svgImg,r.left-x,r.top-y,r.width,r.height)}
  g.globalCompositeOperation="screen";g.drawImage(cv,x*DPR,y*DPR,DPR,DPR,0,0,1,1);
  const d=g.getImageData(0,0,1,1).data;return "#"+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,"0")).join("")}
L.forEach(e=>{const im=new Image();im.src=e.dataset.s;e._img=im});
ed.addEventListener("click",async e=>{e.stopPropagation();
  if(window.EyeDropper&&matchMedia("(pointer:fine)").matches){try{const r=await new EyeDropper().open();if(r&&r.sRGBHex){useHex(r.sRGBHex);return}}catch(err){if(err&&err.name==="AbortError")return}}
  prepSvg();ed.classList.add("on");document.body.classList.add("sampling");cp.style.visibility="hidden";
  const once=ev=>{ev.preventDefault();ev.stopPropagation();document.removeEventListener("pointerdown",once,true);document.body.classList.remove("sampling");ed.classList.remove("on");cp.style.visibility="";useHex(sampleAt(ev.clientX,ev.clientY))};
  setTimeout(()=>document.addEventListener("pointerdown",once,true),50)});
function cpPlace(){const r=more.getBoundingClientRect(),w=236,h=cp.offsetHeight||236;if(innerWidth<=760){const t=tk.getBoundingClientRect();cp.style.left=Math.max(8,(innerWidth-w)/2)+"px";cp.style.top=Math.max(8,t.top-h-10)+"px";return}let x=r.right+14,y=r.top+r.height/2-h/2;
  if(x+w>innerWidth-8)x=r.left-w-14;if(x<8){x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8);y=r.top-h-12}
  y=Math.min(Math.max(8,y),innerHeight-h-8);cp.style.left=x+"px";cp.style.top=y+"px"}
function cpOpen(){cp.classList.add("on");paint(false);cpPlace();sv.focus({preventScroll:true})}
function cpClose(){cp.classList.remove("on")}
more.addEventListener("click",e=>{e.stopPropagation();cp.classList.contains("on")?cpClose():cpOpen()});
document.addEventListener("pointerdown",e=>{if(cp.classList.contains("on")&&!cp.contains(e.target)&&e.target!==more)cpClose()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&cp.classList.contains("on")){cpClose();more.focus({preventScroll:true})}});
$$(".tk-c:not(.tk-more)").forEach(b=>b.addEventListener("click",()=>{st.color=b.dataset.c;$$(".tk-c").forEach(x=>x.classList.toggle("on",x===b));if(!st.tool||st.tool==="eraser")pick("pen")}));
btn("undo").onclick=()=>{if(strokes.length){undone.push(strokes.pop());redraw()}};
btn("redo").onclick=()=>{if(undone.length){strokes.push(undone.pop());redraw()}};
btn("clear").onclick=()=>{if(!strokes.length)return;undone.push(...strokes.splice(0).reverse());redraw()};
const fab=tk.querySelector(".tk-fab");
fab.onclick=()=>{tk.classList.add("open");fab.setAttribute("aria-expanded","true");if(!cv.width)fit();if(!st.tool)pick("pen");tk.querySelector('[data-t="pen"]').focus({preventScroll:true})};
btn("close").onclick=()=>{cpClose();if(st.tool)pick(st.tool);tk.classList.remove("open");fab.setAttribute("aria-expanded","false");fab.focus({preventScroll:true})};
addEventListener("keydown",e=>{if(!tk.classList.contains("open"))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();(e.shiftKey?btn("redo"):btn("undo")).click()}if(e.key==="Escape"&&st.tool)pick(st.tool)});

/* drag the toolbar by its grip */
const grip=tk.querySelector(".tk-grip");let gd=null;
grip.addEventListener("pointerdown",e=>{const r=tk.getBoundingClientRect();gd={dx:e.clientX-r.left,dy:e.clientY-r.top};try{grip.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
grip.addEventListener("pointermove",e=>{if(!gd)return;const r=tk.getBoundingClientRect();const x=Math.min(Math.max(e.clientX-gd.dx,6),innerWidth-r.width-6),y=Math.min(Math.max(e.clientY-gd.dy,6),innerHeight-r.height-6);
  Object.assign(tk.style,{left:x+"px",top:y+"px",bottom:"auto",translate:"none"});tk.classList.toggle("r",x>innerWidth/2)});
const gEnd=()=>gd=null;grip.addEventListener("pointerup",gEnd);grip.addEventListener("pointercancel",gEnd);
addEventListener("resize",()=>{if(cv.width)fit()});
fit();
})();
