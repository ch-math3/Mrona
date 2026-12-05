(function(){
"use strict";
var B=window.BANK,Q=B.questions,SEC=B.sections,LV=["","سهل","متوسط","صعب"],LET="أبجد";
var app=document.getElementById("app"),st={};
var cfg={sec:"all",lvl:0,count:20,shuffle:true};
function $(h){var d=document.createElement("div");d.innerHTML=h;return d.firstElementChild}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
// theme
var T=document.documentElement;try{T.dataset.theme=localStorage.getItem("th")||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")}catch(e){}
document.getElementById("themeBtn").onclick=function(){T.dataset.theme=T.dataset.theme=="dark"?"light":"dark";try{localStorage.setItem("th",T.dataset.theme)}catch(e){}};
document.getElementById("homeBtn").onclick=home;
function counts(){var c=[0,0,0,0];Q.forEach(function(q){c[q.l]++});return c}
function home(){
  var c=counts();
  var h='<section class="hero"><h1>بنك أسئلة الباب الأول<br>تحليل الإجهاد</h1><p>Analysis of Stress — اختيار من متعدد مع التصحيح الفوري والتفسير ورقم الصفحة</p><div class="stats"><div class="stat"><b>'+Q.length+'</b>سؤال</div><div class="stat"><b>'+c[1]+'</b>سهل</div><div class="stat"><b>'+c[2]+'</b>متوسط</div><div class="stat"><b>'+c[3]+'</b>صعب</div></div></section>';
  h+='<section class="card"><h2>إعداد الامتحان</h2><label class="f" for="secSel">القسم</label><select id="secSel"><option value="all">كل الباب الأول ('+Q.length+')</option>';
  SEC.forEach(function(n,i){var k=Q.filter(function(q){return q.s==i}).length;h+='<option value="'+i+'">'+esc(n)+' ('+k+')</option>'});
  h+='</select><label class="f">المستوى</label><div class="chips" id="lvC">'+["الكل","سهل","متوسط","صعب"].map(function(t,i){return '<button class="chip" data-v="'+i+'">'+t+'</button>'}).join("")+'</div>';
  h+='<label class="f">عدد الأسئلة</label><div class="chips" id="cnC">'+[10,20,40,0].map(function(n){return '<button class="chip" data-v="'+n+'">'+(n||"الكل")+'</button>'}).join("")+'</div>';
  h+='<label class="sw"><input type="checkbox" id="shuf"><span>ترتيب عشوائي للأسئلة</span></label><button class="btn big" id="go">ابدأ الامتحان</button><p id="avail" class="pill" style="margin-top:10px;display:inline-block"></p></section>';
  h+='<section class="card"><h2>تغطية الباب</h2><div class="list">';
  SEC.forEach(function(n,i){var a=[0,0,0,0];Q.forEach(function(q){if(q.s==i)a[q.l]++});var t=a[1]+a[2]+a[3];h+='<div class="sec"><span><b>'+esc(n)+'</b></span><small>'+t+' سؤال — '+a[1]+' / '+a[2]+' / '+a[3]+'</small><button class="btn alt" data-s="'+i+'">تدريب</button></div>'});
  h+='</div></section><section class="card"><h2>مواضع للمراجعة في الكتاب</h2><details><summary>عرض الملاحظات ('+B.notes.length+')</summary><ul>'+B.notes.map(function(n){return '<li>'+esc(n)+'</li>'}).join("")+'</ul></details></section>';
  app.innerHTML=h;scrollTo(0,0);
  var sel=document.getElementById("secSel");sel.value=cfg.sec;
  function pool(){return Q.map(function(q,i){return i}).filter(function(i){return (cfg.sec=="all"||Q[i].s==cfg.sec)&&(!cfg.lvl||Q[i].l==cfg.lvl)})}
  function refresh(){document.querySelectorAll("#lvC .chip").forEach(function(b){b.classList.toggle("on",+b.dataset.v==cfg.lvl)});document.querySelectorAll("#cnC .chip").forEach(function(b){b.classList.toggle("on",+b.dataset.v==cfg.count)});var n=pool().length;document.getElementById("avail").textContent="المتاح: "+n+" سؤال";document.getElementById("go").disabled=!n;document.getElementById("shuf").checked=cfg.shuffle}
  sel.onchange=function(){cfg.sec=sel.value;refresh()};
  document.getElementById("lvC").onclick=function(e){if(e.target.dataset.v!==undefined){cfg.lvl=+e.target.dataset.v;refresh()}};
  document.getElementById("cnC").onclick=function(e){if(e.target.dataset.v!==undefined){cfg.count=+e.target.dataset.v;refresh()}};
  document.getElementById("shuf").onchange=function(e){cfg.shuffle=e.target.checked};
  document.getElementById("go").onclick=function(){var p=pool();if(cfg.shuffle)p=shuf(p);if(cfg.count&&cfg.count<p.length)p=p.slice(0,cfg.count);start(p)};
  app.querySelectorAll("[data-s]").forEach(function(b){b.onclick=function(){cfg.sec=b.dataset.s;cfg.lvl=0;var p=pool();start(cfg.shuffle?shuf(p):p)}});
  refresh();
}
function start(p){st={pool:p,i:0,sc:0,res:[],sel:-1,done:false};quiz()}
function quiz(){
  var q=Q[st.pool[st.i]],n=st.pool.length;st.sel=-1;st.done=false;
  var h='<div class="qbar"><div class="prog"><i id="pb" style="width:'+(st.i/n*100)+'%"></i></div><span class="pill">'+(st.i+1)+' / '+n+'</span><span class="pill" id="sc">الدرجة: '+st.sc+'</span><button class="btn alt" id="quit" style="padding:4px 14px;min-height:36px">إنهاء</button></div>';
  h+='<section class="card"><div class="tags"><span class="tag">'+esc(SEC[q.s])+'</span><span class="tag l'+q.l+'">'+LV[q.l]+'</span><span class="tag g">صفحة '+q.p+'</span></div><div class="q" dir="auto">'+esc(q.q)+'</div><div id="opts">';
  q.o.forEach(function(t,k){h+='<button class="opt" data-k="'+k+'"><b>'+LET[k]+'</b><span dir="auto">'+esc(t)+'</span></button>'});
  h+='</div><div id="why"></div><div class="row"><button class="btn" id="ok" disabled>تأكيد الإجابة</button><button class="btn alt hide" id="nx">'+(st.i==n-1?"عرض النتيجة":"السؤال التالي")+'</button></div></section>';
  app.innerHTML=h;scrollTo(0,0);
  var ops=app.querySelectorAll(".opt");
  ops.forEach(function(b){b.onclick=function(){if(st.done)return;st.sel=+b.dataset.k;ops.forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");document.getElementById("ok").disabled=false}});
  document.getElementById("ok").onclick=confirm_;
  document.getElementById("nx").onclick=next;
  document.getElementById("quit").onclick=function(){if(st.res.length&&window.confirm("إنهاء الامتحان وعرض النتيجة؟")){st.pool=st.pool.slice(0,st.res.length);result()}else if(!st.res.length)home()};
}
function confirm_(){
  if(st.sel<0||st.done)return;st.done=true;
  var q=Q[st.pool[st.i]],ops=app.querySelectorAll(".opt"),right=st.sel==q.a;
  st.res.push({i:st.pool[st.i],sel:st.sel,ok:right});if(right)st.sc++;
  ops.forEach(function(b){b.disabled=true});ops[q.a].classList.add("ok");if(!right)ops[st.sel].classList.add("no");
  document.getElementById("why").innerHTML='<div class="why'+(right?"":" bad")+'"><b>'+(right?"إجابة صحيحة ✔":"إجابة خاطئة ✘")+'</b><br>الصحيحة: ('+LET[q.a]+') <span dir="auto">'+esc(q.o[q.a])+'</span><br>'+esc(q.w)+' <small>(صفحة '+q.p+')</small></div>';
  document.getElementById("ok").classList.add("hide");document.getElementById("nx").classList.remove("hide");document.getElementById("nx").focus();
  document.getElementById("sc").textContent="الدرجة: "+st.sc;document.getElementById("pb").style.width=((st.i+1)/st.pool.length*100)+"%";
}
function next(){st.i++;st.i<st.pool.length?quiz():result()}
document.addEventListener("keydown",function(e){
  if(!document.getElementById("opts"))return;
  var k="1234".indexOf(e.key);if(k>-1&&!st.done){var b=app.querySelectorAll(".opt")[k];if(b)b.click()}
  else if(e.key=="Enter"){var ok=document.getElementById("ok"),nx=document.getElementById("nx");if(!st.done&&ok&&!ok.disabled)confirm_();else if(st.done&&nx)next()}
});
function result(){
  var n=st.res.length||1,pc=Math.round(st.sc/n*100),msg=pc>=85?"ممتاز! مستواك رائع 🌟":pc>=65?"جيد جداً، استمر":pc>=50?"جيد، راجع الأخطاء":"تحتاج مراجعة أكثر";
  var by={};st.res.forEach(function(r){var s=Q[r.i].s;(by[s]=by[s]||[0,0]);by[s][1]++;if(r.ok)by[s][0]++});
  var h='<section class="card res"><h2 style="justify-content:center">النتيجة النهائية</h2><div class="ring" style="--v:'+pc+'"><div>'+st.sc+' / '+st.res.length+'<small>'+pc+'%</small></div></div><div class="msg">'+msg+'</div><div class="row" style="justify-content:center"><button class="btn" id="again">إعادة الامتحان</button><button class="btn alt" id="wr">أخطائي فقط</button><button class="btn alt" id="hm">الرئيسية</button></div></section>';
  h+='<section class="card"><h2>النتيجة حسب القسم</h2>';
  Object.keys(by).forEach(function(s){var a=by[s],p=Math.round(a[0]/a[1]*100);h+='<div class="bar"><span>'+esc(SEC[s])+'</span><div class="tr"><i style="width:'+p+'%"></i></div><b>'+a[0]+'/'+a[1]+'</b></div>'});
  h+='</section><section class="card"><h2>نموذج الإجابة</h2><button class="btn alt" id="tk">إظهار نموذج الإجابة</button><div class="key hide" id="key">';
  st.res.forEach(function(r,k){var q=Q[r.i];h+='<div class="k"><b>'+(k+1)+') ('+LET[q.a]+')</b> <span dir="auto">'+esc(q.o[q.a])+'</span><br><small>'+esc(q.w)+' — صفحة '+q.p+(r.ok?"":" — إجابتك: ("+LET[r.sel]+")")+'</small></div>'});
  h+='</div></section>';
  app.innerHTML=h;scrollTo(0,0);
  var pool=st.pool.slice(),wrong=st.res.filter(function(r){return !r.ok}).map(function(r){return r.i});
  document.getElementById("again").onclick=function(){start(cfg.shuffle?shuf(pool):pool)};
  var wb=document.getElementById("wr");wb.disabled=!wrong.length;wb.onclick=function(){start(shuf(wrong))};
  document.getElementById("hm").onclick=home;
  document.getElementById("tk").onclick=function(){var k=document.getElementById("key");k.classList.toggle("hide");this.textContent=k.classList.contains("hide")?"إظهار نموذج الإجابة":"إخفاء نموذج الإجابة"};
}
home();
})();
