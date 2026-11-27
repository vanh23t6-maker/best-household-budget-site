var CATS=[["Food",800,"#2F54EB"],["Housing & bills",1500,"#0E9F6E"],["Transport",300,"#8B5CF6"],["Kids & education",400,"#D9930D"],["Health",200,"#E5484D"],["Shopping",300,"#0EA5C6"],["Fun",200,"#E0579B"],["Other",100,"#7B8794"]];
var INC=["Salary","Side income","Other"];
var MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
var S;try{S=JSON.parse(localStorage.getItem("hb2"))}catch(e){}
S=S||{};S.tx=S.tx||[];S.bud=S.bud||{};S.goals=S.goals||[];
var now=new Date(),TD=now.toISOString().slice(0,10),M=TD.slice(0,7),type="out";
var $=function(i){return document.getElementById(i)};
var save=function(){try{localStorage.setItem("hb2",JSON.stringify(S))}catch(e){}};
var NF=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
var usd=function(n){return NF.format(Math.round(n)).replace("-$","−$")};
var sh=function(n){return n>=1e6?"$"+(n/1e6).toFixed(1)+"M":n>=1e3?"$"+(n/1e3).toFixed(1).replace(".0","")+"k":"$"+Math.round(n)};
var pl=function(n,w,p){return n+" "+(n===1?w:(p||w+"s"))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var lim=function(c){return S.bud[c[0]]!=null?S.bud[c[0]]:c[1]};
var shift=function(m,d){var y=+m.slice(0,4),n=+m.slice(5)-1+d;y+=Math.floor(n/12);n=((n%12)+12)%12;return y+"-"+("0"+(n+1)).slice(-2)};
var inM=function(m){return S.tx.filter(function(t){return t.date.slice(0,7)===m})};
var sum=function(a,ty){return a.filter(function(t){return t.type===ty}).reduce(function(s,t){return s+t.amt},0)};
var dim=function(m){return new Date(+m.slice(0,4),+m.slice(5),0).getDate()};
var fd=function(s){var p=s.split("-");return p[1]+"/"+p[2]+"/"+p[0]};

function fillCats(){$("cat").innerHTML=(type==="out"?CATS.map(function(c){return c[0]}):INC).map(function(n){return "<option>"+esc(n)+"</option>"}).join("")}
function setType(t){type=t;$("tOut").setAttribute("aria-pressed",t==="out");$("tIn").setAttribute("aria-pressed",t==="in");fillCats()}
function tab(v){["1","2","3"].forEach(function(k){$("v"+k).hidden=k!==v});Array.prototype.forEach.call($("tabs").children,function(b){b.setAttribute("aria-selected",b.dataset.v===v)})}

$("tabs").onclick=function(e){if(e.target.dataset.v)tab(e.target.dataset.v)};
$("tOut").onclick=function(){setType("out")};$("tIn").onclick=function(){setType("in")};
$("date").value=TD;$("q").oninput=render;
$("f").onsubmit=function(e){e.preventDefault();var a=parseFloat($("amt").value);if(!(a>0))return;
  S.tx.push({id:Date.now()+Math.random(),type:type,cat:$("cat").value,amt:a,note:$("note").value.trim(),date:$("date").value,rec:$("rec").checked});
  M=$("date").value.slice(0,7);$("amt").value="";$("note").value="";$("rec").checked=false;save();render()};
$("gf").onsubmit=function(e){e.preventDefault();S.goals.push({id:Date.now(),name:$("gn").value.trim(),target:+$("gt").value,saved:0});$("gn").value="";$("gt").value="";save();render()};
document.addEventListener("change",function(e){var i=e.target.dataset.bi;if(i!=null){S.bud[CATS[i][0]]=Math.max(0,+e.target.value||0);save();render()}});
document.addEventListener("click",function(e){var el=e.target.closest("[data-a]");if(!el)return;var a=el.dataset.a,id=el.dataset.id;
  if(a==="prev")M=shift(M,-1);
  else if(a==="next")M=shift(M,1);
  else if(a==="theme"){var r=document.documentElement,d=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark";return}
  else if(a==="del")S.tx=S.tx.filter(function(t){return String(t.id)!==id});
  else if(a==="gdel")S.goals=S.goals.filter(function(g){return String(g.id)!==id});
  else if(a==="fund"){var v=parseFloat(prompt("Amount to add to this goal ($):"));if(v>0)S.goals.forEach(function(g){if(String(g.id)===id)g.saved+=v})}
  else if(a==="pay"){var b=el.dataset;S.tx.push({id:Date.now(),type:"out",cat:b.cat,amt:+b.amt,note:b.note,date:M+"-"+("0"+Math.min(+b.day,dim(M))).slice(-2),rec:true})}
  else if(a==="clear"){if(!confirm("Delete all saved data?"))return;S={tx:[],bud:{},goals:[],seeded:1}}
  else if(a==="demo"){[0,1].forEach(function(k){var m=shift(M,-k),d=function(n){return m+"-"+("0"+n).slice(-2)},f=k?0.93:1;
    [["in","Salary",4200,"Salary, Alex",1],["in","Salary",2800,"Salary, Sam",1],["in","Side income",300*f,"Online shop sales",12],["out","Housing & bills",1350,"Rent",2,1],["out","Housing & bills",210*f,"Electric, water, internet",5,1],["out","Food",640*f,"Groceries",8],["out","Food",170,"Weekend dining out",15],["out","Transport",260,"Fuel",10],["out","Kids & education",380,"School fees",3,1],["out","Health",120,"Pharmacy and checkup",14],["out","Shopping",330*f,"Clothes",18],["out","Fun",150,"Movies and coffee",20]].forEach(function(r,i){S.tx.push({id:Date.now()+i+k*99,type:r[0],cat:r[1],amt:r[2],note:r[3],date:d(r[4]),rec:!!r[5]})})});
    if(!S.goals.length)S.goals.push({id:1,name:"6-month emergency fund",target:15000,saved:4800})}
  save();render()});

function render(){
  var tx=inM(M),inc=sum(tx,"in"),out=sum(tx,"out"),n=dim(M),by={};
  tx.forEach(function(t){if(t.type==="out")by[t.cat]=(by[t.cat]||0)+t.amt});
  var bt=CATS.reduce(function(s,c){return s+lim(c)},0),bl=bt-out,left=inc-out;
  $("ml").textContent=MN[+M.slice(5)-1]+" "+M.slice(0,4);
  var cur=M===TD.slice(0,7),past=M<TD.slice(0,7),dl=cur?n-now.getDate()+1:past?0:n;
  $("hl").textContent=dl>0?"Safe to spend per day":"Average spending per day";
  $("hb").textContent=usd(dl>0?Math.max(bl,0)/dl:out/n);
  $("hs").textContent=dl>0?(bl>=0?pl(dl,"day")+" and "+usd(bl)+" of budget left.":"You’re "+usd(-bl)+" over budget."):usd(out)+" spent over "+pl(n,"day")+".";
  $("hr").innerHTML="<p class='l'>Cash flow this month</p><p><b>"+usd(Math.abs(left))+"</b> "+(left>=0?"left":"short")+" after expenses.</p><p class='l'>"+Math.round(bt?out/bt*100:0)+"% of budget used"+(dl>0&&cur?", with "+Math.round((n-dl)/n*100)+"% of the month gone":"")+".</p>";
  var rate=inc>0?Math.round(left/inc*100):0,over=CATS.filter(function(c){return (by[c[0]]||0)>lim(c)});
  var ni=tx.filter(function(t){return t.type==="in"}).length,no=tx.length-ni;
  $("g4").innerHTML=[["Income",usd(inc),"in",pl(ni,"income item")],["Spending",usd(out),"out",pl(no,"expense")],["Saved",usd(left),left<0?"out":"in",rate+"% of income kept"],["Budget left",usd(bl),bl<0?"out":"",pl(over.length,"category","categories")+" over budget"]].map(function(s){return "<div class='c s'><p>"+s[0]+"</p><strong class='"+s[2]+"'>"+s[1]+"</strong><small>"+s[3]+"</small></div>"}).join("");

  var C=251.33,off=0,seg="",lg="";
  CATS.forEach(function(c){var v=by[c[0]]||0;if(v>0){var l=v/out*C;seg+="<circle cx='50' cy='50' r='40' fill='none' stroke='"+c[2]+"' stroke-width='14' stroke-dasharray='"+l+" "+(C-l)+"' stroke-dashoffset='"+(-off)+"' transform='rotate(-90 50 50)'/>";off+=l;lg+="<li><b style='background:"+c[2]+"'></b>"+esc(c[0])+"<span>"+usd(v)+" · "+Math.round(v/out*100)+"%</span></li>"}});
  $("dn").innerHTML=out?"<svg viewBox='0 0 100 100' role='img' aria-label='Spending by category'>"+seg+"<text x='50' y='50' text-anchor='middle' font-size='11' font-weight='700' fill='currentColor'>"+sh(out)+"</text><text x='50' y='62' text-anchor='middle' font-size='7' fill='var(--mute)'>spent</text></svg><ul class='lg'>"+lg+"</ul>":"<p class='em'>No spending yet. Add a transaction in the Transactions tab to get started.</p>";

  $("bud").innerHTML=CATS.map(function(c,i){var v=by[c[0]]||0,l=lim(c),p=l?v/l:0,col=p>1?"var(--out)":p>.8?"var(--warn)":"var(--in)";
    return "<div class='b'><div class='bt'><span>"+esc(c[0])+"</span><input type='number' min='0' step='50' value='"+l+"' data-bi='"+i+"' aria-label='Budget for "+esc(c[0])+"'></div><div class='tr'><i style='width:"+Math.min(p*100,100)+"%;background:"+col+"'></i></div><small>"+usd(v)+" spent · "+(p>1?usd(v-l)+" over":usd(l-v)+" left")+"</small></div>"}).join("");

  var day={},mx=1,hm=["Mo","Tu","We","Th","Fr","Sa","Su"].map(function(d){return "<div class='h'>"+d+"</div>"}).join("");
  tx.forEach(function(t){if(t.type==="out"){var d=+t.date.slice(8);day[d]=(day[d]||0)+t.amt}});
  for(var k in day)mx=Math.max(mx,day[k]);
  var fw=(new Date(+M.slice(0,4),+M.slice(5)-1,1).getDay()+6)%7;
  for(var z=0;z<fw;z++)hm+="<div style='background:none'></div>";
  for(var d=1;d<=n;d++){var v=day[d]||0;hm+="<div"+(cur&&d===now.getDate()?" class='t'":"")+" title='"+(+M.slice(5))+"/"+d+": "+usd(v)+"'"+(v?" style='background:color-mix(in srgb,var(--out) "+Math.round(18+v/mx*70)+"%,var(--soft))'":"")+">"+d+"</div>"}
  $("hm").innerHTML=hm;

  var ms=[0,1,2,3,4,5].map(function(i){return shift(M,i-5)}).map(function(m){var a=inM(m);return[m,sum(a,"in"),sum(a,"out")]}),top=1;
  ms.forEach(function(r){top=Math.max(top,r[1],r[2])});
  $("ch").innerHTML="<svg viewBox='0 0 300 140' width='100%' role='img' aria-label='Income and spending, last 6 months'>"+ms.map(function(r,i){var x=i*50+8,h1=r[1]/top*100,h2=r[2]/top*100;return "<rect x='"+x+"' y='"+(110-h1)+"' width='16' height='"+h1+"' rx='3' fill='var(--in)'/><rect x='"+(x+19)+"' y='"+(110-h2)+"' width='16' height='"+h2+"' rx='3' fill='var(--out)'/><text x='"+(x+17)+"' y='128' text-anchor='middle' font-size='10' fill='var(--mute)'>"+MN[+r[0].slice(5)-1].slice(0,3)+"</text>"}).join("")+"</svg><small><span class='in'>■</span> Income &nbsp;<span class='out'>■</span> Spending</small>";

  var seen={},bl2=[];
  S.tx.filter(function(t){return t.rec&&t.type==="out"&&t.date.slice(0,7)<M}).sort(function(a,b){return a.date<b.date?1:-1}).forEach(function(t){var k=t.cat+"|"+t.note;if(seen[k])return;seen[k]=1;
    if(!tx.some(function(x){return x.cat===t.cat&&x.note===t.note}))bl2.push(t)});
  bl2.sort(function(a,b){return +a.date.slice(8)-+b.date.slice(8)});
  $("bills").innerHTML=bl2.length?bl2.map(function(t){return "<li><div class='m'><strong>"+esc(t.note||t.cat)+"</strong><span>Due on day "+(+t.date.slice(8))+" of each month</span></div><span class='a'>"+usd(t.amt)+"</span><button class='pill' data-a='pay' data-cat='"+esc(t.cat)+"' data-amt='"+t.amt+"' data-note='"+esc(t.note)+"' data-day='"+(+t.date.slice(8))+"'>Mark paid</button></li>"}).join(""):"<li class='em'>No recurring bills waiting. Tick “Repeat every month” when you add rent, utilities or school fees.</li>";

  var pv=sum(inM(shift(M,-1)),"out"),tc=CATS.slice().sort(function(a,b){return (by[b[0]]||0)-(by[a[0]]||0)})[0],ins=[];
  if(out){ins.push("<p><b>"+esc(tc[0])+"</b> is "+Math.round(by[tc[0]]/out*100)+"% of this month’s spending, or "+usd(by[tc[0]])+".</p>");
    if(pv)ins.push("<p>Spending is "+(out>=pv?"up ":"down ")+Math.abs(Math.round((out-pv)/pv*100))+"% from last month ("+usd(pv)+").</p>");
    if(over.length)ins.push("<p>Over budget: "+over.map(function(c){return esc(c[0])}).join(", ")+". Consider raising the limit or cutting back there.</p>");
    if(inc)ins.push("<p>"+(rate>=20?"You kept "+rate+"% of your income, in line with the common 20% target.":"You kept "+rate+"% of your income. Reaching 20% means keeping "+usd(inc*.2)+".")+"</p>")}
  $("ins").innerHTML=ins.join("")||"<p class='em'>Add a few transactions to see insights.</p>";

  var q=$("q").value.trim().toLowerCase(),L=tx.slice().sort(function(a,b){return a.date<b.date?1:-1}).filter(function(t){return !q||(t.cat+" "+t.note).toLowerCase().indexOf(q)>=0});
  $("list").innerHTML=L.length?L.map(function(t){return "<li><div class='m'><strong>"+esc(t.cat)+(t.rec?" ↻":"")+"</strong><span>"+fd(t.date)+(t.note?" · "+esc(t.note):"")+"</span></div><span class='a "+(t.type==="in"?"in":"out")+"'>"+(t.type==="in"?"+":"−")+usd(t.amt)+"</span><button class='x' data-a='del' data-id='"+t.id+"' aria-label='Delete this transaction'>×</button></li>"}).join(""):"<li class='em'>No transactions found.</li>";

  $("goals").innerHTML=S.goals.length?S.goals.map(function(g){var p=Math.min(g.saved/g.target,1);return "<div class='b'><div class='bt'><strong>"+esc(g.name)+"</strong><span><button class='pill' data-a='fund' data-id='"+g.id+"'>Add funds</button> <button class='x' data-a='gdel' data-id='"+g.id+"' aria-label='Delete goal'>×</button></span></div><div class='tr'><i style='width:"+p*100+"%;background:var(--ac)'></i></div><small>"+usd(g.saved)+" of "+usd(g.target)+" · "+Math.round(p*100)+"%</small></div>"}).join(""):"<p class='em'>No goals yet. Create one for an emergency fund, a car or a family trip.</p>";
}
fillCats();render();
if(!S.tx.length&&!S.seeded){S.seeded=1;document.querySelector("[data-a='demo']").click()}