import{a as ko,b as io,e as To,i as So,k as Ve}from"./chunk-VPDABU2K.js";import{d as oe,e as j,f as M,g as le,h as Mo}from"./chunk-BK5L6QP5.js";function jt(e){let{arrival:a=0,peak:o=0,clearing:t=0,drip:n=0}=e.weatherStory??{},f=e.rain??0,s=e.dream?.kind==="rift"?1-e.dream.strength:1,c=Math.max(a,o,M(0,.06,f),t*n*.38)*s;if(c<.001)return[0,0,0,0];let l=M(.23,.69,e.coverage??0)*M(.53,.73,e.humidity??0),u=M(.001,.105,f),i=(.55*l+.45*u)*(1-.24*t),r=(e.climate?.[1]??.5)-.5,h=r*(1-M(.22,.92,i)),d=.075*Math.cos(e.gust?.[0]??0)-r*1.1,p=Math.max(t,(1-a)*o*.22),g=h+(d-h)*p;return[c,i,g,le(e,.5+g,.8)]}var ro=.34,Re=e=>{let a=Math.sin(e*79.13+8.7)*12791.389;return a-Math.floor(a)};function qo(e,a){let o=M(1e-4,.009,a);if(o<.01||Re(e)>o*(.42+.52*M(0,.28,a)))return null;let t=.06+.86*Re(e+47);return{time:(e+.15+.7*Re(e+113))*ro,slope:(.1+.78*Re(e+19))*(1-.87*t),distance:t,strength:o*(.62+.38*Re(e+61))}}var te=[29,-11],U=(e,a)=>[e[0]+a[0],e[1]+a[1]],Le=e=>U(e,[0,2]),Ye=[-44,-38],be=[17,-38],we=[-14,-66],V=U(we,[0,-2]),We=U(V,te),Me=[-48,Ye[1]+112/30-2],Q=[21,be[1]+112/31-2],Ao=U(Me,te),ze=U(Q,te);function he(e,a){return[V[0]+(Q[0]-V[0])*e+te[0]*a,V[1]+(Q[1]-V[1])*e+te[1]*a]}var fe=.58,Y=.55,eo=6/35,pe=.12,Je=he(fe,Y),Ee=he(fe+eo,Y),Ke=he(fe+eo,Y+pe),Po=he(fe,Y+pe),lo=[Je[0],-80],Qe=[Ee[0],-80],oo=[Ke[0],-80+te[1]*pe],pt=[Po[0],oo[1]],Ze=U(lo,[-1.2,-1.8]),xe=U(Qe,[1.2,-1.8]),Ro=U(oo,[1.2,-1.8]),Lo=U(pt,[-1.2,-1.8]),z={foundation:[[-47,-1],[18,-1],[-16,-12.76],[49,-12.76],[49,-6.76],[18,5],[-47,5]],foundationTop:[[-47,-1],[18,-1],[49,-12.76],[-16,-12.76]],foundationFront:[[-47,-1],[18,-1],[18,5],[-47,5]],foundationSide:[[18,-1],[49,-12.76],[49,-6.76],[18,5]],bodySilhouette:[[-44,0],[17,0],[46,-11],U(be,te),U(we,te),we,Ye],facade:[Ye,be,[17,0],[-44,0]],side:[be,U(be,te),[46,-11],[17,0]],gable:[Ye,we,be],roofLeft:[Me,V,We,Ao],roofRight:[V,We,ze,Q],roofSilhouette:[Me,V,We,ze,Q],roofFrontEdge:[Me,V,Q,Le(Q),Le(V),Le(Me)],roofSideEdge:[Q,ze,Le(ze),Le(Q)],ridge:[V,We],flashing:[he(fe-.04,Y-.04),he(fe+eo+.04,Y-.04),he(fe+eo+.04,Y+pe+.04),he(fe-.04,Y+pe+.04)],chimneyFoot:[Je,Ee,Ke,Po],chimneySilhouette:[lo,Qe,oo,Ke,Ee,Je],chimneyFront:[lo,Qe,Ee,Je],chimneySide:[Qe,oo,Ke,Ee],chimneyCap:[Ze,xe,Ro,Lo],chimneyCapEdge:[Ze,xe,U(xe,[0,2]),U(Ze,[0,2])]},Wo=[[-47,5,0],[18,5,0],[49,-6.76,0],[-16,-6.76,0],...[[Me,0],[V,0],[Q,0],[Ao,-11],[We,-11],[ze,-11],[Ze,-11*Y],[xe,-11*Y],[Lo,-11*(Y+pe)],[Ro,-11*(Y+pe)]].map(([e,a])=>[e[0],a,a-e[1]])];function Co(e,a,o,t,n){let f=[e-t,a-n+t*11/29],s=[f[0]+o,f[1]],c=[e,a-n],l=[e+o,a-n],u=U(f,[0,n]),i=U(s,[0,n]);return{top:[c,l,s,f],front:[f,s,i,u],side:[l,s,i,U(l,[0,n])],contact:[u,i]}}var $e={upper:Co(-8,5,20,4,5),lower:Co(-12,5+44/29,20,5,1.3)};function ut(){let t=[[0,.82],[.035,.808],[.07,.818],[.11,.812],[.155,.821],[.2,.815],[.245,.824],[.285,.836],[.325,.856],[.355,.886],[.39,.914],[.425,.936],[.465,.96],[.505,.983],[.535,1]].map(([l,u])=>[l*1440,u*1e3]),n=l=>{let u=Math.max(0,l);for(let i=1;i<t.length;i+=1){if(u>t[i][0])continue;let[r,h]=t[i-1],[d,p]=t[i];return h+(p-h)*(u-r)/(d-r)}return 1e3},f={x:1440*.245,y:1e3*.934,size:Math.max(14,Math.min(29,1440*.045,1e3*.033))},c=[[-.016,.235,.42,2.9,!0],[.018,.27,.46,4.4,!0],[.045,.205,.37,5.7,!0],[.073,.228,.36,1.4,!0],[.099,.178,.3,3.3,!0],[.126,.16,.27,6.8,!0],[.153,.136,.23,2.2,!0],[.179,.113,.19,5.1,!0],[-.008,.39,.7,.7,!1],[.027,.33,.59,2.6,!1],[.063,.275,.48,4.1,!1],[.096,.215,.37,6.3,!1],[.127,.168,.29,1.9,!1],[.152,.127,.22,3.8,!1]].map(([l,u,i,r,h],d)=>{let p=l*1440,g=Math.min(1e3*u,1440*i);return{x:p,base:n(p)+1e3*(h?.013:.034)+d%3*2,height:g,phase:r,distant:h}}).sort((l,u)=>l.base-u.base);return{width:1440,height:1e3,points:t,groundAt:n,fire:f,trees:c}}var w=ut();function ke(e,a){let o=Math.max(0,Math.min(e/1440,a/1e3));return{x:0,y:a-1e3*o,scale:o}}var Ie;function zo(e,a){if(Ie?.width===e&&Ie?.height===a)return Ie;let o=ke(e,a),t=(s,c)=>[o.x+s*o.scale,o.y+c*o.scale],[n,f]=t(w.fire.x,w.fire.y);return Ie={width:e,height:a,frame:o,points:w.points.map(([s,c])=>t(s,c)),groundAt:s=>o.scale>0?o.y+w.groundAt((s-o.x)/o.scale)*o.scale:a,fire:{x:n,y:f,size:w.fire.size*o.scale},trees:w.trees.map(s=>({...s,x:o.x+s.x*o.scale,base:o.y+s.base*o.scale,height:s.height*o.scale}))},Ie}var Te=(e,a=0,o=1)=>Math.max(a,Math.min(o,e)),dt=(e,a,o)=>{let t=Te((o-e)/(a-e));return t*t*(3-2*t)};function Eo(e,a,o=1){let t=(1-Te(e.coverage??0)*.88)*(1-Te(e.fog??0)*.85),n=[];function f(l,u,i,r){if(!Number.isFinite(i)||i<=0||r<.001)return;let h=Te((u-.5)*1.8,-.95,.95),d=1/Math.max(.18,Math.tan(i)),p=l==="sun"?e.solarView:null,g=p?Math.max(.001,Math.hypot(p[0],p[1])):1;n.push({kind:l,position:u,length:d,directional:!!p,dx:p?-p[0]/g*d:-h*d,dy:p?p[1]/g*.23*d:Math.sqrt(1-h*h)*.23*d,alpha:r*t*dt(.01,.16,i)})}let s=1-Te(e.eclipse?.obscuration??0);f("sun",e.sun?.[0],e.sun?.[2],.2*(e.daylight??0)*s*(e.sunThrough??1));let c=.5-.5*Math.cos(e.moon?.[2]??0);if(f("moon",e.moon?.[0],e.moon?.[3],.065*(e.night??0)*c*(e.moonThrough??1)),e.anomaly?.kind==="roche"){let{position:l,stress:u,light:i,gaze:r}=e.anomaly;f("roche",l,.59,.31*i*u+.22*r[1])}if(e.anomaly?.kind==="perihelion"){let{position:l,pose:u,size:i,light:r}=e.anomaly;f("stellar",l,Math.max(0,u[1]-.17),.37*r*i)}return(e.fire??0)>.001&&n.push({kind:"fire",x:a.x,y:a.y,height:a.size*1.35*o,radius:a.size*7.5,alpha:.2*e.fire,maxLength:a.size*7}),n}function $o(e,a,o){if(e.kind==="fire"||e.directional)return e;let t=Te((a/o-e.position)*1.8,-.95,.95);return{...e,dx:t*e.length,dy:Math.sqrt(1-t*t)*.23*e.length}}function Io([e,a,o],t){if(t.kind!=="fire")return[e+o*t.dx,a+o*t.dy];let n=Math.min(o,t.height*.93)/t.height,f=n/(1-n),s=(e-t.x)*f,c=(a-t.y)*f,l=Math.min(1,t.maxLength/Math.max(1,Math.hypot(s,c)));return[e+s*l,a+c*l]}function Go(e){let a=e.slice().sort((n,f)=>n[0]-f[0]||n[1]-f[1]),o=(n,f,s)=>(f[0]-n[0])*(s[1]-n[1])-(f[1]-n[1])*(s[0]-n[0]),t=n=>{let f=[];for(let s of n){for(;f.length>=2&&o(f.at(-2),f.at(-1),s)<=0;)f.pop();f.push(s)}return f.slice(0,-1)};return[...t(a),...t(a.slice().reverse())]}var to=Math.PI*2,ho=e=>Math.max(0,Math.min(1,e)),Z=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o);function gt(e,a,o){let t=Z(e,a,o.daylight).map((f,s)=>f+[9,15,19][s]*o.moonlight*(1-o.daylight)),n=o.fog*.25;return`rgb(${Z(t,o.skyTint,n).map(Math.round).join(",")})`}function ao(e,a,o){e.beginPath(),a.forEach(([t,n],f)=>f?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),o&&(e.fillStyle=o,e.fill())}function Oo(e,a,o,t){let n=o.wetness??0,f=(o.dew??0)*(1-n*.75);if(n<.015&&f<.015)return;let{width:s,height:c}=a;e.save(),ao(e,[...a.points,[0,c]]),e.clip(),e.fillStyle=`rgba(7, 23, 26, ${n*.12})`,e.fillRect(0,c*.8,s*.54,c*.2);let l=n**1.45;for(let[u,i,r,h]of[[.193,.975,24,.4],[.308,.977,16,2.1],[.405,.989,22,4.7]]){let d=s*u,p=c*i,g=1.6+r*.065;e.globalAlpha=l,e.fillStyle=gt([10,27,34],[91,117,116],o),e.beginPath(),e.ellipse(d,p,r,g,-.025,0,to),e.fill(),e.save(),e.clip(),e.strokeStyle=`rgba(195, 220, 218, ${.045+o.daylight*.16+o.moonlight*.22})`,e.lineWidth=.7;for(let m=0;m<3;m+=1){let b=Math.sin(t*(.47+m*.08)+h+m*1.2)*2;e.beginPath(),e.moveTo(d-r*(.6-m*.12)+b,p-g*.4+m*g*.4),e.lineTo(d+r*(.35+m*.13)+b,p-g*.4+m*g*.4),e.stroke()}let v=a.fire,y=o.fire*ho(1-Math.hypot(d-v.x,p-v.y)/(v.size*6))**2;if(y>.01&&(e.strokeStyle=`rgba(244, 164, 88, ${y*.4})`,e.beginPath(),e.moveTo(d-r*.25,p+Math.sin(t*3.1+h)*.35),e.lineTo(d+r*.35,p+.2),e.stroke()),o.rain>.04){let m=((t*.54+h)%1+1)%1;e.strokeStyle=`rgba(184, 212, 211, ${(1-m)*o.rain*.27})`,e.beginPath(),e.ellipse(d+Math.sin(h)*r*.35,p,1+m*r*.65,.3+m*g,0,0,to),e.stroke()}e.restore()}if(f>.015){let u=f*(.025+o.daylight*.19+o.moonlight*.05);e.globalAlpha=1,e.fillStyle=`rgba(188, 218, 207, ${u})`;for(let i=0;i<28;i+=1){let r=s*(.022+i*.61803398875%1*.4),h=a.groundAt(r)+13,d=h+i*.41421356237%1*Math.max(0,c-h-5);e.beginPath(),e.ellipse(r,d,.65+i%3*.16,.35,-.3,0,to),e.fill()}}e.restore()}function Do(e,a,o,t){let n=o.wetness??0,f=(o.dew??0)*(1-n*.6),s=o.frost??0,c=ho(o.weatherStory?.drip??0);if(n<.025&&f<.025&&s<.025&&c<.025)return;e.save(),e.globalAlpha=n,ao(e,a.roofSilhouette,"rgba(5, 22, 29, .15)");for(let[i,r]of[[a.roofLeft,-1],[a.roofRight,1]]){e.save(),ao(e,i),e.clip(),e.strokeStyle=`rgba(180, 210, 207, ${.035+o.daylight*.1+o.moonlight*.12})`,e.lineWidth=.42;for(let h=0;h<5;h+=1){let d=.12+h*.17,p=Z(a.ridge[0],a.ridge[1],d),g=Z(i[r<0?0:3],i[r<0?3:2],d);e.beginPath(),e.moveTo(...Z(p,g,.22)),e.lineTo(...Z(p,g,.71)),e.stroke()}e.restore()}let l=Math.max(ho((n-.2)*1.25)*(.35+o.rain*.65),c*(.25+n*.75));if(e.globalAlpha=1,l>.015)for(let i=0;i<3;i+=1){let r=i===0?a.roofLeft[0]:i===1?a.roofRight[2]:Z(a.roofRight[3],a.roofRight[2],.58),h=9.3+i*4.7,d=((t+i*4.1)%h+h)%h;if(d>.7)continue;let p=d/.7,g=i?5-(r[0]-18)*11.76/31:5,v=r[1]+1+p*p*Math.max(8,g-r[1]-1);e.strokeStyle=`rgba(182, 216, 214, ${l*(.15+o.daylight*.34+o.moonlight*.25)*(1-p)})`,e.lineWidth=.48,e.beginPath(),e.moveTo(r[0]+Math.min(i,1)*.7,v),e.lineTo(r[0]+Math.min(i,1)*.7,Math.min(g,v+.9+p*1.3)),e.stroke()}e.globalAlpha=1;let u=.035+o.daylight*.34+o.moonlight*.13;for(let[i,r]of[[a.roofLeft,-1],[a.roofRight,1]]){e.save(),ao(e,i),e.clip();for(let h=0;h<18;h+=1){let d=.05+h*.61803398875%1*.9,p=.21+h*.41421356237%1*.73,g=Z(a.ridge[0],a.ridge[1],d),v=Z(i[r<0?0:3],i[r<0?3:2],d),y=Z(g,v,p);if(s>.025){e.strokeStyle=`rgba(203, 222, 216, ${s*u*(.5+h%3*.15)})`,e.lineWidth=.48+h%3*.13;let m=.65+h%4*.43;e.beginPath(),e.moveTo(y[0]-m,y[1]+m*.38),e.lineTo(y[0]+m,y[1]-m*.38),e.moveTo(y[0]-.3,y[1]-m*.46),e.lineTo(y[0]+.3,y[1]+m*.46),e.stroke()}f>.025&&h%3===0&&(e.fillStyle=`rgba(189, 217, 208, ${f*u*.53})`,e.beginPath(),e.ellipse(y[0],y[1],.48,.22,-.35,0,to),e.fill())}e.restore()}e.restore()}var _o=Math.PI*2,Oe=e=>Math.max(0,Math.min(1,e)),fo=(e,a,o)=>{let t=Oe((o-e)/(a-e));return t*t*(3-2*t)},ue=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o),Se=e=>`rgb(${e.map(a=>Math.round(Math.max(0,Math.min(255,a)))).join(",")})`;function Ge(e,a){let o=Math.imul(e^a,73244475);return o=Math.imul(o^o>>>16,73244475),((o^o>>>16)>>>0)/4294967296}function Uo(e){let a=e.seconds??0,o=a/320,t=Math.floor(o+.5),n=o-t,f=-.035+Ge(t,42119)*.115,s=f+.045+Ge(t,93713)*.065,c=e.dream?.kind==="afternoon"?fo(.805,.91,e.dream.progress):1,l=Oe(e.houseLight??0)*Oe(e.night??0)*c,u=e.dream?.kind==="ocean"?e.dream.strength:0,i=l*Math.max(u,1-fo(f,f+.035,n)),r=l*(1-fo(s,s+.045,n))*(.28+Ge(t,38213)*.22),h=Math.sin(a*.051+Ge(t,75133)*_o)*(.2+Oe(e.wind??0)*.33),d=Math.sin(a*.029+Ge(t,19139)*_o);return{front:i,side:r,entry:Math.max(i*.8,r*.22),glow:Math.max(i,r*.48),curtain:h,lamp:d,nightIndex:t}}function Fo(e,a,o){e.beginPath(),a.forEach(([t,n],f)=>f?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.fillStyle=o,e.fill()}function Xo(e,a,o,t){let n=Oe(a.daylight??0),f=ue([9,21,26],[44,67,69],n);e.save(),e.beginPath(),e.rect(-34.5,-29.5,21,19),e.clip(),e.fillStyle=Se(f),e.fillRect(-34.5,-29.5,21,19);for(let i=0;i<4;i+=1){let r=i%2?-24:-34.5,h=i>1?-20:-29.5,d=.73+(i%2?o.lamp:-o.lamp)*.11+(i>1?.06:0),p=o.front*d,g=e.createLinearGradient(r,h,r+10.5,h+9.5);g.addColorStop(0,Se(ue(f,[249,206,134],p))),g.addColorStop(1,Se(ue(f,[225,155,70],p*.88))),e.fillStyle=g,e.fillRect(r,h,10.5,9.5)}e.fillStyle=Se(ue([13,25,27],[92,101,86],n)),e.globalAlpha=.72;for(let i of[-1,1]){let r=i<0?-34.5:-13.5,h=-i;e.beginPath(),e.moveTo(r,-29.5),e.lineTo(r+h*3.1,-29.5),e.bezierCurveTo(r+h*(2.7+o.curtain),-24,r+h*(1.8+o.curtain*.8),-18,r+h*2.7,-10.5),e.lineTo(r,-10.5),e.closePath(),e.fill()}e.globalAlpha=1,e.strokeStyle=`rgba(177,204,195,${n*.25*(1-o.front)})`,e.lineWidth=2.3,e.beginPath(),e.moveTo(-34,-25),e.lineTo(-17,-30),e.moveTo(-33,-14),e.lineTo(-14,-22),e.stroke(),e.restore();let s=[[27,-32],[40,-36.93],[40,-19.93],[27,-15]],c=[[28.5,-31.1],[38.5,-34.89],[38.5,-21.69],[28.5,-17.9]];Fo(e,s,t);let l=ue([7,18,23],[34,56,59],n),u=e.createLinearGradient(29,-30,38,-21);u.addColorStop(0,Se(ue(l,[228,176,96],o.side))),u.addColorStop(1,Se(ue(l,[203,132,62],o.side*.8))),Fo(e,c,u),e.strokeStyle=t,e.lineWidth=1,e.beginPath(),e.moveTo(33.5,-33),e.lineTo(33.5,-19.8),e.stroke()}var de=Math.PI*2,Ce=e=>Math.max(0,Math.min(1,e)),ge=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o);function qe(e,a,o){let t=ge(e,a,o.daylight);t=t.map((f,s)=>f+[5,9,11][s]*o.moonlight*(1-o.daylight));let n=o.fog*.25;return`rgb(${ge(t,o.skyTint,n).map(Math.round).join(",")})`}function no(e,a,o){e.beginPath(),a.forEach(([t,n],f)=>f?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.fillStyle=o,e.fill()}var mt=[{at:.315,radius:20,height:15,setback:13,phase:1.4,section:[[-1,0],[-.89,.38],[-.48,.96],[-.16,1],[.57,.74],[.86,.47],[1,0]]},{at:.349,radius:15,height:11.5,setback:14,phase:3.1,section:[[-1,0],[-.81,.49],[-.26,.82],[.32,1],[.68,.9],[.91,.42],[1,0]]},{at:.373,radius:11,height:8.5,setback:56,phase:5.2,section:[[-1,0],[-.9,.63],[-.55,1],[.04,.92],[.46,.6],[.85,.41],[1,0]]}];function co(e,a){return mt.map(o=>{let t=e.width*o.at,n=o.radius*1.5,f=Math.min(e.groundAt(t-n),e.groundAt(t+n));for(let[u,i]of e.points)Math.abs(t-u)<n&&(f=Math.min(f,i));let s=f-o.setback,c=s-.9-Ce(a??.5)*54,l=1+(c-s)/o.height;return{...o,x:t,base:s,water:c,freeboard:l,exposure:M(-.13,.34,l)}})}function vt(e,a,o,t,n,f,s){let c=(a+o)/2,l=(o-a)/2,u=e.globalAlpha,i=.12+.84*f.daylight+.23*f.moonlight;e.save(),e.fillStyle="#031b23";for(let r=0;r<6;r++){let h=r/6,d=Math.sin(s+7.8*h),p=l*(1-h*.63+.1*d),g=t+h*n*.61;e.globalAlpha=u*.49*(1-h)**1.6,e.beginPath(),e.ellipse(c+h*d*l*.48,g,p,.64+n*.04,.016*d,0,de),e.fill()}e.strokeStyle="#c1e5df";for(let r=0;r<3;r++){let h=((s/de+r/3)%1+1)%1,d=t+h*l*.29;e.globalAlpha=u*i*Math.sin(h*Math.PI)*(.48-h*.31),e.lineWidth=.54+.3*(1-h);let p=r===1?-1:1;e.beginPath(),e.moveTo(c-p*l*(1+.46*h),d-.9),e.quadraticCurveTo(c-p*l,d+.4,c-p*l*(.26+.24*h),d+.6),e.stroke()}e.restore()}function jo(e,a,o,t={}){if(o.tide>.32)return;let{width:n=a.width,height:f=a.height,frame:s,coast:c,motion:l=1}=t,u=c?.scale??1,i=(s?.scale??1)*u,r=(c?.x??0)+(s?.x??0)*u,h=(c?.y??0)+(s?.y??0)*u;for(let d of co(a,o.tide)){let{x:p,base:g,height:v,freeboard:y,exposure:m}=d,b=Ve(o,r+p*i,h+d.water*i,n,f,l),k=b.height*v*.38,S=Math.min(g-.7,d.water-k*(k>0?1:M(-.18,.22,y))),T=S-(g-v);if(T<=0&&m<=0)continue;let q=o.seconds,W=T>0?bt(e,d,S,T,o,q*l+b.height):null;m>0&&yt(e,d,b,S,W,o,l)}}function yt(e,a,o,t,n,f,s){let{x:c,base:l,radius:u,height:i,phase:r,exposure:h}=a,{energy:d,crest:p,surge:g}=o,v=((o.phase-.82)%de+de)%de,y=Math.sin(o.cross-v*1.64),m=M(.18,.79,d)*(1-M(.56,1.38,v))*M(0,.13,v)*(.77+.23*y)*s,b=.68*p+.52*g+m*.28;if(b<.004)return;let k=f.daylight*(1-.24*(f.coverage??0)),S=f.moonlight,T=f.seaGlow||0,q=.1+.8*k+.24*S+.21*T,W=ge([178,216,222],[245,246,227],k*.77+.23*(f.twilight||0)),R="rgb("+ge(W,[81,234,250],T).map(Math.round).join(",")+")",P=e.globalAlpha*h*q*(1-.53*f.fog),A=Math.max(t,l-i),G=o.wind*Math.cos(f.gust?.[0]??0),I=c+u*a.section.find(([,$])=>$===1)[0],[E,O]=n||[I,I],D=O-(O-E)*.14,H=f.seconds*s;e.save(),e.strokeStyle=e.fillStyle=R,e.lineCap="round";for(let $=0;$<14;$++){let K=($+.5)/14,F=Math.sin($*3.74+H*2.65+r),X=E+(O-E)*K,B=A+g*(2.3+1.6*Math.sin(K*Math.PI))+F*.68;e.globalAlpha=P*Ce(b)*(.31+.25*F),e.beginPath(),e.ellipse(X,B,u*(.08+.044*F),.48+.49*g,F*.15,0,de),e.fill()}for(let $=0;$<21;$++){let K=$*4.39+r,F=$%2?-1:1,X=.5+.5*Math.sin(K*2.4),re=(F<0?E:O)+F*u*(X*.29+g*.28-.12)+1.36*Math.sin(K+H*2.4),ee=A+X*(1.5+g*u*.28)+.73*Math.cos(K*5+H*2.64),N=u*(.04+.23*(.5+.5*Math.cos(K)));e.globalAlpha=P*Ce(b)*(.85-X*.54),e.lineWidth=.46+(1-X)*.82,e.beginPath(),e.moveTo(re,ee),e.quadraticCurveTo(re-F*N*.46,ee+1,re-F*N,ee+.6),e.stroke()}if(m>.001){let $=Math.sin(Math.PI*Ce(v/1.12))*i*d*.72*s,K=$*(.45*G+.29*Math.sin(o.cross));e.globalAlpha=P*m*.66,e.beginPath(),e.moveTo(D-u*.51,A+.4),e.quadraticCurveTo(D,A-.12*$,D-.24*u,A-$*.76),e.quadraticCurveTo(D,A-$*.4,D+K,A-$),e.bezierCurveTo(D+.15*u,A-$*.34,O+1,A-.9,O+u*.32,A+.7),e.quadraticCurveTo(D,A+1.7,D-u*.51,A+.4),e.fill();for(let F=0;F<58;F++){let X=2.39996*F+r+y*1.71,B=.5+.5*Math.sin(X),re=Math.sin(X*5.34),ee=(.5+.5*Math.cos(X*3.31))*(.72-.48*B),N=(v-ee)/(.42+.57*B);if(N<=0||N>=1)continue;let Pe=4*N*(1-N),He=i*d*(.19+B**2.7*.81)*s,Be=u*(.65*re+.39*G)*N,yo=D+u*.28*Math.cos(X)+Be,bo=A-He*Pe+re*.68,ct=(.67+.83*(.5+.5*Math.sin(X*9)))*(1-N*.49);e.globalAlpha=P*m*Math.min(1,Pe*3)*(.61+.38*B),e.lineWidth=ct*1.22,e.beginPath(),e.moveTo(yo,bo),e.lineTo(yo-.11*Be,bo+(1-N*2)*He*(.09+.24*(1-B))),e.stroke()}}e.restore()}function bt(e,a,o,t,n,f){let{x:s,base:c,radius:l,height:u,phase:i,section:r}=a,h=r.map(([S,T])=>[s+l*S,c-u*T]),d=[];for(let S=1;S<h.length;S++){let[T,q]=h[S-1],[W,R]=h[S];q>o!=R>o&&d.push(T+(W-T)*(o-q)/(R-q))}if(d.length!==2)return;let[p,g]=d;e.save(),e.globalAlpha*=Ce(t/1.55),vt(e,p,g,o,t,n,i+f*1.31),e.beginPath(),e.rect(s-l,c-u,l*2,t),e.clip();let v=n.solarView?.[0]??0,y=[s+l*.11*Math.cos(i),c-u*.57],m=[s-l*.34,c];no(e,h,qe([6,16,21],[43,60,63],n)),e.clip(),no(e,[h[0],h[1],h[2],y,m],qe([9,22,28],ge([90,98,93],[50,70,74],.5+v*.5),n)),no(e,[y,h[4],h[5],h[6],m],qe([10,21,28],ge([48,65,67],[94,102,95],.5+v*.5),n)),no(e,[h[1],h[2],h[3],h[4],y],qe([14,29,37],ge([105,118,114],n.skyLight?.color??n.skyTint,(n.skyLight?.amount??0)*.65),n));let b=e.createLinearGradient(s,o-u*.42,s,o);b.addColorStop(0,"#07212a00"),b.addColorStop(.8,"#04171f98"),b.addColorStop(1,"#03141adb"),e.fillStyle=b,e.fillRect(s-l,o-u*.42,l*2,u*.42);let k=Ce((t/u-.5)/.28);if(k>.01){let S=[[-.37,-.64],[-.12,-.77],[.08,-.53],[.36,-.65],[.5,-.45]];e.globalAlpha*=k*(.32+n.daylight*.28+n.moonlight*.1),e.strokeStyle=qe([38,53,53],[162,164,135],n),e.lineWidth=.55,e.beginPath();for(let[T,q]of S)e.lineTo(s+T*l,c+q*u);e.stroke(),e.fillStyle=qe([45,60,58],[180,178,146],n);for(let[T,q]of S)e.beginPath(),e.ellipse(s+T*l,c+q*u,.62,.32,-.24,0,de),e.fill()}return e.restore(),d}var _e=Math.PI*2,De=(e,a,o)=>e+(a-e)*o;function ae(e,a,o){let t=Math.max(0,Math.min(1,(o-e)/(a-e)));return t*t*(3-2*t)}function No(e,a){let o=ae(.48,.8,a.progress),t=e.x-19*e.scale,n=e.y-15*e.scale;return{paneX:t,paneY:n,fold:o,x:De(e.x+67+a.seed*16,t,o),y:e.y+45-o*12,radius:125-114*o}}function Fe(e,a,o,t,n,f=1){e.save(),e.translate(a,o),e.scale(1,f),e.globalAlpha*=n;let s=e.createRadialGradient(0,0,0,0,0,t);s.addColorStop(0,"#ffed92"),s.addColorStop(.38,"rgba(255,191,65,.66)"),s.addColorStop(1,"rgba(237,115,19,0)"),e.fillStyle=s,e.fillRect(-t,-t,t*2,t*2),e.restore()}function Ho(e,a,o){let{x:t,y:n,radius:f,fold:s}=No(a,o),c=o.strength*(1-ae(.7,.8,o.progress));if(!(c<.001)){e.save(),e.globalAlpha*=c,e.globalCompositeOperation="screen",Fe(e,t,n,f*1.25,.36,.31);for(let l=0;l<9;l++){let u=Math.sin(l*2.4+.3)*f*.59,i=Math.cos(l*1.7)*f*.075-u*.04,r=Math.sin(o.age*.4+l)*3;Fe(e,t+u+r,n+i,f*(.22+l%4*.06),.28,.23)}e.globalCompositeOperation="source-over";for(let l=0;l<87;l++){let u=a.x-45+l*2.65+6*Math.sin(l*2.6),i=a.y+20+l*.618034%1*50+Math.cos(l*3.71)*4,r=Math.hypot(u-t,(i-n)*3.6)/f;if(r>=1)continue;let h=Math.sin(o.age*1.5-u*.03)*1.8,d=3+(l*.73205%1)**2*11,p=u+h+Math.cos(l*4.2)*4;e.globalAlpha=c*(1-ae(.21,1,r))*(1-s),e.fillStyle=l%4?"#575b2d":"#848849",e.beginPath(),e.moveTo(u-1,i),e.quadraticCurveTo(u-1,i-d*.6,p,i-d),e.quadraticCurveTo(u+1,i-d*.45,u+1,i),e.quadraticCurveTo(u+2,i-d*.5,u+h+5,i-d*.54),e.lineTo(u+2,i),e.fill(),e.lineWidth=.85,e.strokeStyle=l%3?"#eee98d":"#c4c76a",e.beginPath(),e.moveTo(u,i-d*.28),e.quadraticCurveTo(u,i-d*.65,p,i-d),e.stroke(),d>9&&l%2===0&&(e.fillStyle="#fff0af",e.beginPath(),e.ellipse(p,i-d,1,2.45,(p-u)*.13,0,_e),e.fill())}e.restore()}}function Mt(e,a,o,t,n){e.save(),e.translate(a,o),e.rotate(Math.sin(t*.72)*.39),Fe(e,0,0,19,.52-n*.28);let f=.61+Math.sin(t*15.2+Math.sin(t*2))*.39;if(n>.01){e.save(),e.globalAlpha*=n;for(let s of[-1,1])e.save(),e.scale(s*(.18+.82*f),1),e.fillStyle="#fff9d7",e.beginPath(),e.moveTo(0,1),e.bezierCurveTo(1,-6,11,-12,10,-6),e.quadraticCurveTo(9.5,-.5,5,0),e.bezierCurveTo(10,3,4,8,0,2),e.fill(),e.restore();e.restore()}e.fillStyle="#fff8bd",e.beginPath(),e.ellipse(0,0,2-1.3*n,2.1+n,0,0,_e),e.fill(),e.restore()}function Bo(e,a,o){if(o.strength<.001||o.progress>=.91)return;let{x:t,y:n,radius:f,fold:s,paneX:c,paneY:l}=No(a,o),{progress:u,age:i,seed:r,strength:h}=o;e.save(),e.globalCompositeOperation="screen",e.globalAlpha*=h,Fe(e,t,n-27,f*.88,.16*(1-s),.67);for(let m=0;m<36;m++){let b=m*2.4+r*_e,k=(i*(.031+m%3*.012)+m*.618034)%1,S=ae(.58+m%6*.02,.85,u),T=t+f*.73*Math.cos(b)+Math.sin(i*.45+b)*8,q=n-k*(43+m%8*6),W=Math.sin(k*Math.PI)*(.59+.35*Math.sin(i*1.2+m));e.globalAlpha=W*h*(1-ae(.78,.86,u)),e.fillStyle="#ffe794",e.beginPath(),e.arc(De(T,c,S),De(q,l,S)-Math.sin(S*Math.PI)*15,.55+m%4*.25,0,_e),e.fill()}let d=i*.6+r*_e,p=ae(.62,.84,u),g=Math.sin(d)*f*.83,v=38+20*Math.sin(d*1.65)+5*Math.cos(i*1.8),y=(1-ae(.45,.77,Math.abs(g)/f))*(1-p);e.globalAlpha=h*(1-ae(.84,.91,u)),Mt(e,De(t+g,c,p),De(n-v,l,p)-Math.sin(p*Math.PI)*31,i,y),Fe(e,c,l,31,ae(.74,.84,u)*.65),e.restore()}var Yo=[],Vo=935773,me=()=>(Vo=Math.imul(Vo,1664525)+1013904223>>>0)/4294967296;for(let e=0;e<ko;e++)for(let a=0;a<io;a++)for(let o=0;o<5;o++){let t=298+(e+me())*13.9,n=11+a*12+me()*10,f=1.3*Math.sin(t*.231)+n;Math.abs(t-435)<18||Yo.push({x:t,y:f,height:5+10*me(),phase:me()*6.28,cell:e*io+a,threshold:.0013+.114*me()**2,lean:me()-.5,tone:Math.floor(4*me())})}function wo(e,a,o,t){if(!o.coast)return;let{a:n,b:f,t:s}=o.coast,c=le(o,.38,.89)*t,l=o.seconds,u=o.daylight+.35*o.moonlight,i=e.globalAlpha*(.18+.82*u)*(1-.61*o.fog),r=["#a6b6e2","#e4ddae","#fff5db","#f3ae88"];e.save(),e.lineCap="round";for(let{x:h,y:d,height:p,phase:g,cell:v,threshold:y,lean:m,tone:b}of Yo){let k=To(n.flowers[v],f.flowers[v],s);if(k<y)continue;let S=a.groundAt(h)+d;if(S>a.height-2)continue;let T=M(y,y+.026,k),q=Math.min(d-3,p)*(.36+.64*T),W=Math.sin(1.22*l-h*.056)+.33*Math.sin(l*3.07+g),R=q*(.51*m+c*(.38+.36*W)),P=h+R,A=S-q;e.globalAlpha=i*T*.56,e.strokeStyle="#182a24",e.lineWidth=1.24,e.beginPath(),e.moveTo(h,S),e.lineTo(h+R*.53-o.solarView[0]*q*.46,S+1.6),e.stroke(),e.globalAlpha=i*T*.89,e.strokeStyle="#899851",e.lineWidth=.81,e.beginPath(),e.moveTo(h,S),e.quadraticCurveTo(h+R*.15,S-q*.68,P,A),e.stroke(),e.fillStyle="#8caa68",e.beginPath(),e.ellipse(h+R*.26+m*2,S-.43*q,q*.25,.71,-.68-m*1.9,0,6.29),e.fill();let G=T*(.76+p*.11)*(.65+.35*o.daylight);e.fillStyle=r[b],e.beginPath();for(let I=0;I<5;I++){let E=g+I*1.257+.18*c*W;e.moveTo(P,A),e.ellipse(P+.5*G*Math.cos(E),A+.36*G*Math.sin(E),.58*G,.36*G,E,0,6.29)}e.fill(),e.fillStyle="#dc933e",e.fillRect(P-.52,A-.58,1.04,.95)}e.restore()}var kt=2*Math.PI;function ne(e){let a=Math.sin(e*71.313+8.21)*31554.51;return a-Math.floor(a)}function Jo(e,a,o,t){let n=o.anomaly,f=o.memory.flotsam;if(e.save(),f){e.globalAlpha*=f;for(let s=0;s<27;s++){let c=277+ne(s+5)*333,l=a.groundAt(c)+14+25*ne(s+11);e.save(),e.translate(c,l),e.rotate(.3+.46*Math.sin(s*5.4));let u=4+ne(s+1)**6*36;e.lineWidth=1.15+u*.092;for(let[i,r]of[["#0a1819ab",2.1],["#866f50",0],["#b8a580",-1]])e.strokeStyle=i,r===-1&&(e.lineWidth*=.32),e.beginPath(),e.moveTo(-u*.43,r),e.lineTo(0,r-1),e.lineTo(u*.57,r),u>19&&(e.moveTo(0,r-1),e.lineTo(7,r-6),e.lineTo(12,r-7)),e.stroke();e.restore()}}if(n?.kind==="gravity"&&t>.5&&n.t>4&&n.t<56)for(let s=0;s<107;s++){let c=245+ne(s)*397,l=a.groundAt(c)+8+ne(s+1)*38,u=n.t,i=Math.max(0,Math.min(1,(u-4-ne(s+12)*16)/19)),r=Math.max(0,(u-51.3)/(2.9+ne(s+18))),h=i*i*(3-2*i)*Math.max(0,1-r*r);if(h<.001)continue;let d=53+415*ne(s+31),p=.7+ne(s+2)**3*4;e.save(),e.translate(c+(115+Math.sin(u*.3+s)*51)*h,l-d*h),e.rotate(h*(s%5-2)+u*.38),e.globalAlpha=.87*Math.min(1,h*12),e.fillStyle=s%3===0?"#b18a4c":"#374331",e.beginPath(),e.ellipse(0,0,p,p*(.18+.34*Math.abs(Math.sin(u+s))),0,0,kt),e.fill(),e.restore()}e.restore()}var ve=Math.PI*2,_=(e,a=0,o=1)=>Math.max(a,Math.min(o,e));function Tt(e){let{dream:a,daylight:o,moonlight:t,twilight:n,coverage:f,seconds:s}=e,c={rift:[145,178,255],ocean:[135,165,255],turn:[136,211,232],snow:[155,215,255],embers:[255,171,104],mirror:[244,155,112],migration:[138,195,244],departure:[152,184,239]}[a?.kind],l=(n||0)*.46+(o||0)*.26+(t||0)*.18,u=(1-(f||0)*.87)*(1-(e.fog||0));if(e.anomaly?.kind==="perihelion"){let{light:h,flare:d,size:p}=e.anomaly;return{color:ce([255,107,26],[255,235,168],d),amount:u*l*(1-h)+h*p*(.83+.31*d)}}if(e.anomaly?.kind==="roche"){let{stress:h,light:d,gaze:p}=e.anomaly,g=h*d;return{color:ce([171,217,242],[255,83,28],g),amount:.75*l*u+.68*g+.27*p[1]}}let i=c?a.strength*(.52+.07*Math.cos(s*.42)):0;return{color:c?ce([255,212,151],c,a.strength):ce([171,217,242],[255,206,135],_((n||0)+(o||0)*.64)),amount:(l*u+i)*.75}}function Qo(e){return`rgb(${e.map(a=>Math.round(_(a,0,255))).join(", ")})`}function ce(e,a,o){return e.map((t,n)=>t+(a[n]-t)*o)}function C(e,a,o,t=1,n=null){let f=ce(e,a,o.daylight),s=(o.moonlight??0)*(1-o.daylight);return f=f.map((c,l)=>c+[9,15,19][l]*s),n&&(f=ce(f,n,o.fire*(1-o.daylight*.72))),Qo(ce(f,o.skyTint,_(o.fog*t*.5+o.daylight*.025)))}function Zo(e){let a=_(e.daylight??0),o=_(e.night??1-a),t=e.skyTint;return!Array.isArray(t)||t.length<3||!t.slice(0,3).every(Number.isFinite)?t=ce([20,39,48],[167,185,178],a*(1-o*.08)):(t=t.slice(0,3),Math.max(...t)<=1&&(t=t.map(n=>n*255))),{daylight:a,night:o,fog:_(e.fog??0),wind:_(e.wind??1,0,3),fire:_(e.fire??1),houseLight:_(e.houseLight??o),wetness:_(e.wetness??0),rain:_(e.rain??0),moonlight:_(e.moonlight??0),seaGlow:_(e.seaGlow??0),twilight:_(e.twilight??0),coverage:_(e.coverage??0),seconds:e.seconds??0,phase:e.phase??0,tide:_(e.tide??.5),waves:e.waves,solarView:e.solarView,weatherStory:e.weatherStory,coast:e.coast,dream:e.dream,skyLight:Tt(e),gust:e.gust,dew:_(e.dew??0),frost:_(e.frost??0),skyTint:t}}function L(e,a,o){e.beginPath(),a.forEach(([t,n],f)=>f?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),o&&(e.fillStyle=o,e.fill())}function se(e,a,o,t,n,f=1){e.save(),e.translate(a,o),e.scale(1,f);let s=e.createRadialGradient(0,0,0,0,0,t);n.forEach(([c,l])=>s.addColorStop(c,l)),e.fillStyle=s,e.fillRect(-t,-t,t*2,t*2),e.restore()}function xo(e,a,o,t,n){let f=Math.sin(o*.67+a)*.62+Math.sin(o*1.13+a*.7)*.23;return e*(.01*n+.009*f)*t}function Xe(e,a){return le(e,a*e.windScale,1)}function je(e){return Math.cos(e.gust?.[0]??0)}function et(e,a,o,t,n,f,s,c=!1){let l=xo(t,n,f,s.wind,je(s)),u=c?C([12,24,29],[65,91,78],s,1.3):C([4,12,17],[33,65,44],s,.6),i=c?C([17,29,32],[81,87,64],s,1.3):C([10,20,24],[78,76,52],s,.6),r=C([36,39,30],[74,105,62],s,.6,[80,68,39]),{color:h,amount:d}=s.skyLight,p=Qo(h),g=d*(c?.35:.74)*(.82+.18*Math.cos(n+f*.23));L(e,[[a-t*.012,o],[a+l,o-t],[a+t*.012,o]],i);for(let v=0;v<11;v+=1){let y=.09+v*.073,m=t*(.025+y*.22),b=o-t*(1-y),k=a+l*(1-y)**2,S=Math.sin(v*12.7+n)*.13,T=Math.sin(f*1.7+v*.9+n)*t*.0018*s.wind,q=k+m*(1.05-S),W=k-m*(1+S),R=b-t*.065,P=b+t*.061-T,A=[[k,R],[k-m*.58,b+T],[k-m*.4,b-t*.007],[W,b+t*.069+T],[k-m*.38,b+t*.049],[k-m*.67,b+t*.088+T],[k,b+t*.045],[k+m*.91,b+t*.084-T],[k+m*.5,b+t*.048],[q,P],[k+m*.48,b-t*.008],[k+m*.62,b-T]];L(e,A,u),g>.006&&(e.save(),e.globalAlpha*=g*(1-y*.66),e.strokeStyle=p,e.lineWidth=.76,e.beginPath(),e.moveTo(...A[9]),e.lineTo(...A[10]),v<4&&(e.moveTo(...A[11]),e.lineTo(...A[0])),e.stroke(),e.globalAlpha*=.23,L(e,[A[9],A[10],[k+m*.48,P-t*.036]],p),e.restore()),!c&&(v>6||s.daylight>.05)&&(e.strokeStyle=r,e.lineWidth=.65,e.globalAlpha*=.35+s.daylight*.27,e.beginPath(),e.moveTo(k+m*.5,b+t*.048),e.lineTo(k+m*.91,b+t*.084-T),e.stroke(),e.globalAlpha/=.35+s.daylight*.27)}}function St(){let{width:e,height:a,groundAt:o}=w,t=Math.min(210,Math.max(98,e*.145),a*.44,e*.31),n=t/100,f=e*.105,s=a*.916;for(let[c,l]of z.foundation)s=Math.max(s,o(f+c*n)-l*n+12);return{width:t,scale:n,x:f,y:s}}var ye=St(),Ue;function ot(e,a){if(Ue?.viewportWidth===e&&Ue?.viewportHeight===a)return Ue;let o=ke(e,a);return Ue={viewportWidth:e,viewportHeight:a,width:ye.width*o.scale,scale:ye.scale*o.scale,x:o.x+ye.x*o.scale,y:o.y+ye.y*o.scale},Ue}var qt=[[275,30,8],[295,9,12],[309,13,7],[326,61,6],[386,34,7],[403,40,10],[415,37,6],[460,81,9],[479,22,8],[492,10,15],[510,12,8],[552,56,12],[573,46,7],[619,17,14],[633,14,10],[681,12,6]];function Ct(e,a,o,t){let n=C([11,24,24],[74,96,60],o,.5),f=C([24,34,32],[168,158,102],o,.65),s=C([5,14,17],[38,54,43],o,.4),c=e.globalAlpha;for(let[l,u,i]of qt){let r=a.groundAt(l)+u,h=Xe(o,l)*je(o),d=t*1.63-l*.027;e.globalAlpha=c*.53;for(let p=0;p<2;p++){e.fillStyle=p?n:s,e.beginPath();for(let g=0;g<10;g++){let v=Math.sin(g*5.16+l+p*1.3),y=i*(.68+Math.cos(l+g*1.85+p)*.29),m=h*(.38+.24*Math.sin(d+v)),b=(v*.73+m)*y,k=l+v*i*.78,S=r+p+v*1.65;e.moveTo(k-.85,S),e.quadraticCurveTo(k+b*.26-1,S-y*.72,k+b,S-y),e.quadraticCurveTo(k+b*.26+.35,S-y*.7,k+.6,S)}e.fill()}if(!(i<12)){e.globalAlpha=c*.59,e.strokeStyle=f,e.fillStyle=f,e.lineWidth=.54;for(let p=0;p<3;p++){let g=(p-1)*.52+h*(.25+.27*Math.sin(d-.57+p*.31)),v=i*(1.15+.21*Math.cos(l+p*4.1)),y=l+4*(p-1),m=y+g*v,b=r-v;e.beginPath(),e.moveTo(y,r),e.quadraticCurveTo(y+(m-y)*.14,r-v*.68,m,b),e.stroke(),e.beginPath(),e.ellipse(m,b,.77,2.34,Math.atan(g*2.5),0,ve),e.fill()}}}e.globalAlpha=c}function At(e,a,o,t,n,f,s,c){let{width:l,height:u,points:i,groundAt:r}=a,h=e.createLinearGradient(0,u*.8,0,u);h.addColorStop(0,C([11,21,25],[83,99,73],s,.5)),h.addColorStop(.55,C([7,15,20],[59,71,59],s,.35)),h.addColorStop(1,C([4,11,16],[41,55,48],s,.25)),L(e,[...i,[0,u]],h),e.save(),e.clip();let d=s.skyLight;if(d.amount>.006){e.save(),e.globalAlpha*=d.amount*(.48+.32*s.wetness);let p=d.color.map(Math.round).join(",");se(e,o+148+22*Math.sin(c*.18),t-71,304,[[0,`rgba(${p},.37)`],[.46,`rgba(${p},.17)`],[1,`rgba(${p},0)`]],.38),e.restore()}e.save(),e.globalAlpha*=s.fire,se(e,o,t+n*.2,n*5.5,[[0,`rgba(214, 130, 58, ${.18*f})`],[.45,"rgba(161, 98, 45, .045)"],[1,"rgba(161, 98, 45, 0)"]],.38),e.restore(),Oo(e,a,s,c),s.dream?.kind==="afternoon"&&Ho(e,ye,s.dream),e.strokeStyle=C([17,28,27],[88,105,69],s,.35),e.lineWidth=.7,e.globalAlpha*=.32,e.beginPath();for(let p=0;p<147;p+=1){let g=p*.61803398875%1*l*.52,v=r(g)+9,y=v+p*.41421356237%1*Math.max(0,u-v-3),m=Xe(s,g)*je(s)*(1.3+Math.sin(c*1.24-g*.018));e.moveTo(g-2,y),e.lineTo(g+m,y-2.5),e.moveTo(g,y),e.lineTo(g+3+m,y-1.5)}e.stroke(),e.restore(),Ct(e,a,s,c)}function Pt(e,a,o,t,n,f,s){let c=a.trees.map(i=>{let r=xo(i.height,i.phase,n,Xe(f,i.x),je(f));return{x:i.x,y:i.base,vertices:[[0,0],[-.18,.17],[-.11,.45],[-.055,.73],[0,1],[.055,.73],[.11,.45],[.18,.17]].map(([h,d])=>[i.x+h*i.height+r*d*d,i.base,d*i.height])}});c.push({x:o.x,y:o.y,vertices:Wo.map(([i,r,h])=>[o.x+i*o.scale,o.y+r*o.scale,h*o.scale])});let l=a.fire;c.push({x:l.x,y:l.y,fire:!0,vertices:[[-1.2,.25,0],[1.2,.25,0],[.7,-.1,.3],[-.7,-.1,.3]].map(([i,r,h])=>[l.x+i*l.size,l.y+r*l.size,h*l.size])}),e.save(),L(e,[...a.points,[0,a.height]]),e.clip();let u=e.globalAlpha;for(let i of c)for(let r of t){if(i.fire&&r.kind==="fire")continue;let h=r.kind==="fire"?_(1-Math.hypot(i.x-r.x,i.y-r.y)/r.radius)**2:1;if(r.alpha*h<.002)continue;let d=$o(r,i.x,s),p=Go(i.vertices.map(y=>Io(y,d))),g=p.reduce((y,m)=>Math.hypot(m[0]-i.x,m[1]-i.y)>Math.hypot(y[0]-i.x,y[1]-i.y)?m:y,[i.x,i.y+1]),v=e.createLinearGradient(i.x,i.y,...g);v.addColorStop(0,"rgba(2, 11, 16, .85)"),v.addColorStop(.78,"rgba(2, 11, 16, .40)"),v.addColorStop(1,"rgba(2, 11, 16, 0)"),e.globalAlpha=u*r.alpha*h,L(e,p,v)}e.restore()}function Ko(e,a,o){L(e,a.front,C([24,36,34],[112,122,103],o,.3)),L(e,a.side,C([17,30,30],[78,94,83],o,.3)),L(e,a.top,C([29,39,35],[124,132,113],o,.3))}function tt(e,{scale:a,x:o,y:t},n,f){let s=Uo(n);if(e.save(),e.translate(o,t),e.scale(a,a),s.front>.01){e.save(),e.globalAlpha*=s.front*.29;let p=e.createLinearGradient(0,4,0,22);p.addColorStop(0,"#ffb44c"),p.addColorStop(.46,"#f9ab497a"),p.addColorStop(1,"#bd6f2100");let g=s.lamp*1.7;for(let v of[-37,-24])L(e,[[v,4],[v+11,4],[v+8+g,22],[v-5+g,22]],p);e.restore()}L(e,[[-49,3],[18,3],[51,-9],[51,-4],[19,8],[-49,8]],C([5,13,16],[46,59,43],n,.3)),Ko(e,$e.lower,n),e.strokeStyle="rgba(2, 9, 12, .26)",e.lineWidth=.65,e.beginPath(),e.moveTo(...$e.lower.contact[0]),e.lineTo(...$e.lower.contact[1]),e.stroke(),se(e,-3,5,48,[[0,`rgba(244, 180, 91, ${.14*s.entry})`],[.45,`rgba(216, 143, 62, ${.055*s.entry})`],[1,"rgba(216, 143, 62, 0)"]],.23),L(e,z.foundationTop,C([29,39,35],[123,131,112],n,.4)),L(e,z.foundationFront,C([21,32,31],[112,122,103],n,.4)),L(e,z.foundationSide,C([15,28,28],[78,94,83],n,.4)),e.strokeStyle="rgba(2, 9, 12, .34)",e.lineWidth=1.7,e.beginPath(),e.moveTo(-47,5),e.lineTo(18,5),e.lineTo(49,-6.76),e.stroke(),e.strokeStyle=C([13,24,25],[63,79,69],n,.4),e.lineWidth=.65,e.beginPath();for(let p of[-33,-19,14])e.moveTo(p,0),e.lineTo(p,5);for(let p of[31,43]){let g=-1-(p-18)*11.76/31;e.moveTo(p,g),e.lineTo(p,g+6)}e.stroke(),L(e,z.bodySilhouette,C([18,29,28],[88,91,69],n,.4)),L(e,z.facade,C([23,32,30],[108,101,75],n,.4)),L(e,z.side,C([15,27,27],[72,83,68],n,.4)),L(e,z.gable,C([27,35,31],[123,111,78],n,.4));let c=e.createLinearGradient(0,-42,0,-8);c.addColorStop(0,"rgba(4,10,18,.32)"),c.addColorStop(1,"rgba(4,10,18,0)"),L(e,z.facade,c),L(e,z.side,c),e.strokeStyle=C([11,24,25],[71,79,61],n,.4),e.lineWidth=.7;for(let p=0;p<5;p+=1){let g=-34+p*7;e.beginPath(),e.moveTo(-43,g),e.lineTo(17,g),e.lineTo(46,g-11),e.stroke()}e.strokeStyle=C([31,42,35],[151,137,94],n,.4),e.lineWidth=1.5,e.beginPath(),e.moveTo(-43,-37),e.lineTo(-43,0),e.moveTo(17,-37),e.lineTo(17,-.5),e.stroke(),L(e,z.roofSilhouette,C([13,26,30],[58,77,75],n,.4)),L(e,z.roofLeft,C([18,30,33],[87,102,96],n,.4)),L(e,z.roofRight,C([13,26,30],[58,77,75],n,.4)),e.save(),e.clip();let{color:l,amount:u}=n.skyLight,i=l.map(Math.round).join(","),r=e.createLinearGradient(0,-79,0,-35);r.addColorStop(0,`rgba(${i},${u*.71})`),r.addColorStop(.81,`rgba(${i},${u*.1})`),r.addColorStop(1,"rgba(0,10,16,.18)"),e.fillStyle=r,e.fillRect(-16,-80,70,50),e.lineWidth=.38;for(let p=1;p<9;p++){let g=p/9,v=-14+35*g,y=-68+31*g;e.strokeStyle="rgba(2,8,16,.34)",e.beginPath(),e.moveTo(v,y),e.lineTo(v+29,y-11),e.stroke(),e.strokeStyle=`rgba(${i},${.055+u*.23})`,e.beginPath(),e.moveTo(v,y+.4),e.lineTo(v+29,y-10.6),e.stroke()}e.restore(),L(e,z.roofFrontEdge,C([20,33,34],[99,114,102],n,.4)),L(e,z.roofSideEdge,C([7,22,26],[39,60,58],n,.4)),e.strokeStyle=C([35,48,47],[137,154,137],n,.4),e.lineWidth=.8,e.beginPath(),e.moveTo(...z.ridge[0]),e.lineTo(...z.ridge[1]),e.stroke(),Do(e,z,n,f),L(e,z.flashing,C([11,25,29],[56,76,74],n,.4)),L(e,z.chimneySilhouette,C([22,34,32],[105,119,102],n,.4)),L(e,z.chimneyFront,C([27,38,36],[119,127,108],n,.4)),L(e,z.chimneySide,C([17,31,31],[76,96,88],n,.4)),L(e,z.chimneyCapEdge,C([24,36,34],[101,116,99],n,.4)),L(e,z.chimneyCap,C([35,46,41],[152,156,132],n,.4));let h=C([24,35,31],[96,85,57],n,.35);L(e,[[-37,-32],[-11,-32],[-11,-8],[-37,-8]],h),Xo(e,n,s,h),e.strokeStyle=h,e.lineWidth=1.5,e.beginPath(),e.moveTo(-24,-30),e.lineTo(-24,-10),e.moveTo(-35,-20),e.lineTo(-13,-20),e.stroke(),se(e,-24,-20,29,[[0,`rgba(246, 184, 86, ${.1*s.front})`],[.35,`rgba(238, 156, 62, ${.035*s.front})`],[1,"rgba(238, 156, 62, 0)"]]),L(e,[[-6,-30],[10,-30],[10,0],[-6,0]],C([12,25,26],[72,77,56],n,.35)),e.strokeStyle=C([27,37,30],[111,107,73],n,.35),e.lineWidth=.9,e.beginPath(),e.moveTo(-2,-28),e.lineTo(-2,-.5),e.moveTo(6,-28),e.lineTo(6,-.5),e.stroke(),e.fillStyle=C([42,48,36],[166,152,101],n,.35),e.beginPath(),e.arc(6.2,-13,.9,0,ve),e.fill(),Ko(e,$e.upper,n),e.fillStyle=`rgba(251, 192, 104, ${.48*s.entry})`,e.fillRect(-5.5,-.3,15,.9);let d=e.createLinearGradient(0,0,0,21);d.addColorStop(0,`rgba(242, 179, 88, ${.15*s.entry})`),d.addColorStop(1,"rgba(226, 146, 60, 0)"),L(e,[[-5,1],[9,1],[20,21],[-14,21]],d),e.strokeStyle=C([12,24,23],[65,86,47],n,.3),e.lineWidth=.8;for(let[p,g]of[[-45,7],[-36,7],[24,4],[37,-.6],[48,-4]])e.beginPath(),e.moveTo(p-2,g),e.lineTo(p-2.5,g-3),e.moveTo(p,g+.3),e.lineTo(p+.4,g-4),e.moveTo(p+1.3,g),e.lineTo(p+2.6,g-2.5),e.stroke();e.restore()}function at(e,a,o,t,n,f,s){e.save(),e.translate(a,o),e.scale(t,t),e.fillStyle="rgba(2, 6, 8, .32)",e.beginPath(),e.ellipse(.04,.25,1.22,.39,.04,0,ve),e.fill(),e.fillStyle=C([11,17,17],[61,65,49],s,.3),e.beginPath(),e.ellipse(0,.1,1.05,.3,.04,0,ve),e.fill();let c=je(s),l=(c*.18+Math.sin(n*.63)*.07+Math.sin(n*1.07+.7)*.025)*s.wind;for(let i=0;i<5;i+=1){let r=n*.062+i/5,h=r-Math.floor(r),d=h*(.4*c*s.wind+l*4)+Math.sin(h*5.5+n*.31)*h*.28*s.wind,p=-1.08-h*3.2,g=Math.sin(h*Math.PI)*.035*s.fire;se(e,d,p,.28+h*.63,[[0,`rgba(163, 164, 145, ${g})`],[1,"rgba(163, 164, 145, 0)"]],.65+h*.6)}function u(i,r,h,d,p){let g=s.dream?.kind==="gravity"&&i>.51;if(g){let y=s.dream.age,m=i>.9,b=M(m?2:8,m?15:27,y),k=Math.min(1,Math.max(0,(y-51.4)/(m?2.53:2.17))),S=b*(1-k*k),T=(m?4.9:2.7)+.39*Math.sin(y*.68+i*8);e.save(),e.translate(i+S*(i+.36*Math.sin(y*.57)),r-T*S),e.rotate(S*(.42*Math.sin(y*.7)+(m?.9:-1.1))),e.translate(-i,-r)}let v=e.createLinearGradient(i,r-d,i,r+d);v.addColorStop(0,p?C([35,45,40],[137,139,119],s,.4,[113,96,70]):C([28,41,37],[115,125,104],s,.4,[77,78,62])),v.addColorStop(1,C([16,29,27],[65,80,66],s,.3,[25,39,32])),L(e,[[i-h,r],[i-h*.55,r-d],[i+h*.38,r-d*.9],[i+h,r+d*.1],[i+h*.5,r+d],[i-h*.55,r+d*.8]],v),g&&e.restore()}[[-.76,-.05,.29,.14],[-.35,-.24,.29,.14],[.18,-.26,.27,.13],[.7,-.12,.29,.17],[.92,.17,.25,.15]].forEach(([i,r,h,d])=>u(i,r,h,d,!1)),se(e,0,.08,.9,[[0,`rgba(255, 142, 43, ${.28*s.fire})`],[.6,`rgba(220, 82, 24, ${.08*s.fire})`],[1,"rgba(220, 82, 24, 0)"]],.32),e.lineCap="round",e.strokeStyle=C([25,31,27],[93,77,54],s,.3,[100,66,41]),e.lineWidth=.2,e.beginPath(),e.moveTo(-.58,.02),e.lineTo(.47,.32),e.stroke(),e.strokeStyle=C([36,37,28],[124,100,64],s,.3,[144,91,51]),e.lineWidth=.17,e.beginPath(),e.moveTo(-.54,.27),e.lineTo(.53,-.08),e.stroke(),e.strokeStyle=`rgba(232, 133, 52, ${.65*s.fire})`,e.lineWidth=.035,e.beginPath(),e.moveTo(-.41,.02),e.lineTo(.39,.25),e.moveTo(-.39,.21),e.lineTo(.43,-.03),e.stroke();for(let i=0;i<6;i+=1)e.fillStyle=`rgba(255, ${138+i*10}, 59, ${(.5+Math.sin(n*3+i)*.15)*s.fire})`,e.beginPath(),e.arc(Math.sin(i*12.3)*.35,.06+Math.cos(i*7.4)*.1,.035+i%2*.013,0,ve),e.fill();if(s.fire>.002){e.save(),e.globalAlpha*=s.fire,e.scale(1,.23+.77*Math.sqrt(s.fire));let i=.18*Math.sin(n*2.1)+.095*Math.sin(n*3.8),r=l*1.45+i*(.38+s.wind);se(e,r*.62,-.47,1.72,[[0,"rgba(255,169,59,.46)"],[.38,"rgba(255,99,31,.21)"],[1,"rgba(255,102,27,0)"]],.88);let h=e.createLinearGradient(0,.08,0,-1.6);h.addColorStop(0,"#ff942e"),h.addColorStop(.26,"#ffbc51"),h.addColorStop(.59,"#ff7823"),h.addColorStop(1,"rgba(255,121,42,.16)");let d=e.createLinearGradient(0,.11,0,-.91);d.addColorStop(0,"#fff9d5"),d.addColorStop(.38,"#ffe188"),d.addColorStop(1,"rgba(255,193,63,.03)");for(let p=0;p<7;p++){let g=n*(4.5+.41*p)+p*2.41,v=[.3,-.32,-.13,.09,-.19,.16,-.03][p],y=[.82,.69,1.37,1.06,.61,.48,.9][p]*f*(1+.19*Math.sin(g)+.11*Math.cos(g*1.47)),m=.13*Math.sin(g-.68)+r*.46,b=(r+.19*Math.sin(g-1.94))*y,k=p<4?.23:.14;e.fillStyle=p<4?h:d,e.beginPath(),e.moveTo(v-k*.7,.1),e.bezierCurveTo(v-k*1.6,-.24*y,v+m-.04,-.48*y,v+b,-y),e.bezierCurveTo(v+m+k*.43,-.6*y,v+k*1.43,-.17*y,v+k*.58,.11),e.fill()}se(e,0,.04,1.12,[[0,"#fffdd1de"],[.31,"#ffb63394"],[1,"#f4721300"]],.33),e.restore()}[[-.65,.37,.29,.15],[-.08,.47,.34,.18],[.52,.39,.29,.17]].forEach(([i,r,h,d])=>u(i,r,h,d,!0));for(let i=0;i<12;i+=1){let r=n*(.105+i*.003)+i*.273,h=r-Math.floor(r),d=Math.sin(h*6+i*2.9)*(.16+h*.43)+h*(.7*c+l*3),p=-.55-h*(2.5+i%4*.3),g=Math.sin(h*Math.PI)*.6*s.fire;e.fillStyle=`rgba(246, ${151+i%4*17}, 78, ${g})`,e.beginPath(),e.ellipse(d,p,.022+i%3*.005,.033+i%2*.01,-.3,0,ve),e.fill()}e.restore()}function ua(e,{width:a,height:o,time:t=0,world:n={},motion:f=1,coast:s}){if(!e||a<=0||o<=0)return;let c=e,l=ke(a,o),u=w,{x:i,y:r,size:h}=u.fire,d=ye,p=.94+Math.sin(t*5.4)*.055+Math.sin(t*8.7)*.035,g=Zo(n);g.windScale=l.scale/a,c.save(),c.translate(l.x,l.y),c.scale(l.scale,l.scale),c.lineJoin="round",c.lineCap="round",c.save(),c.globalAlpha*=g.fire,se(c,i,r-h*.4,h*6.8,[[0,`rgba(231, 133, 54, ${.13*p})`],[.35,"rgba(186, 101, 37, .028)"],[1,"rgba(186, 101, 37, 0)"]]),c.restore(),c.save(),c.globalAlpha*=1-(n.anomaly?.ebb??n.anomaly?.tide??0),c.globalAlpha>.001&&jo(c,u,g,{width:a,height:o,frame:l,coast:s,motion:f}),c.restore(),At(c,u,i,r,h,p,g,t),wo(c,u,n,f),Pt(c,u,d,Eo({...n,fire:g.fire},u.fire,p),t,g,a/l.scale);for(let v of u.trees)c.fillStyle=`rgba(2, 11, 14, ${v.distant?.12:.2})`,c.beginPath(),c.ellipse(v.x,v.base+.7,v.height*.035,v.height*.009,0,0,ve),c.fill(),et(c,v.x,v.base,v.height,v.phase,t,{...g,wind:Xe(g,v.x)},v.distant);tt(c,d,g,t),g.dream?.kind==="afternoon"&&Bo(c,d,g.dream),at(c,i,r,h,t,p,{...g,wind:Xe(g,i)}),(n.memory?.flotsam||n.anomaly?.kind==="gravity")&&Jo(c,u,n,f),c.restore()}function da(e){let a=Zo({daylight:.033,fog:.06,night:1,houseLight:1,wind:.29,fire:1,rain:0,seconds:0,twilight:.34,coverage:.23});e.save(),e.translate(560,495),L(e,[[-560,4],[-480,-27],[-428,-47],[-322,-78],[-215,-94],[-104,-90],[-40,-77],[114,-73],[224,-74],[319,-56],[411,-30],[522,4]],"#081215");for(let t of w.trees){let n=t.x*1.38-358;et(e,n,-43-19*Math.cos(n*.007),t.height,t.phase,0,a,t.distant)}tt(e,{...ye,x:38,y:-62},a,0),at(e,243,-59,32,0,1,a),e.restore()}var Ma=`
vec3 auroralLight(vec2 p) {
  // A night's identity is shared by every visitor and only changes in daylight.
  vec2 seed = uBandDetail.xy;
  float identity = hash(floor(seed * 3.0) + vec2(23.0, 71.0));
  float form = floor(identity * 4.0);
  float palette = hash(floor(seed * 5.0) + vec2(89.0, 13.0));
  float aspect = uResolution.x / uResolution.y;
  float x = p.x / aspect;
  // Sine/cosine clock components remain continuous across their wraparound.
  vec2 flow = uSkyFlow.zw;
  float drift = flow.x * 0.70 + flow.y * 0.45;
  float breathing = 0.78 + 0.22 * sin(seed.y + flow.x * 1.4 + flow.y);
  float expansion = smoothstep(0.025, 0.65, uPhenomena.x);
  vec3 oxygen = mix(vec3(0.075, 0.55, 0.24), vec3(0.055, 0.43, 0.47), palette);
  vec3 nitrogen = mix(vec3(0.22, 0.055, 0.42), vec3(0.40, 0.045, 0.22), palette);
  vec3 upperRed = vec3(0.40, 0.045, 0.070);
  float redStrength = mix(0.10, 0.76, smoothstep(0.38, 0.96, palette));
  vec3 light = vec3(0.0);

  for (int layer = 0; layer < 2; layer++) {
    float depth = float(layer);
    float phase = seed.x * 0.071 + depth * 2.3;
    float center = (hash(seed + depth + 41.0) - 0.5) * 0.48;
    float sx = x - center + depth * 0.12 + flow.y * 0.018;
    float slope = (hash(seed + depth + 9.0) - 0.5) * 0.20;
    float base = 0.43 + depth * 0.095 + sx * slope;
    float span = exp(-square(sx * (1.65 + depth * 0.55)));
    float strength = mix(0.78, 0.34, depth) * breathing;
    float height = (0.16 + hash(seed + depth + 57.0) * 0.15) * (0.58 + expansion * 0.42);

    if (form < 0.5) {
      // Quiet, long parallel arcs: curved bright edges and a faint upper veil.
      base += square(sx) * (0.24 + identity * 0.70);
      base += sin(sx * 5.0 + phase + drift) * 0.022;
    } else if (form < 1.5) {
      // Active folded curtains; large folds and fine rays move independently.
      base += sin(sx * 7.0 + phase + drift) * (0.025 + expansion * 0.039);
      base += sin(sx * 18.0 - phase + flow.y * 0.9) * (0.009 + expansion * 0.013);
    } else if (form < 2.5) {
      // An overhead view makes field-aligned rays converge toward a zenith.
      base += square(sx) * 0.18 + sin(sx * 4.0 + phase) * 0.018;
      height *= 1.5;
    } else {
      // Detached, slowly pulsating patches have no hard horizon-wide stripe.
      vec2 q = vec2(sx * 3.2, (p.y - 0.64 - depth * 0.07) * 6.0);
      float patches = noise(q * 1.6 + seed + flow * 0.17);
      patches += noise(q * 3.3 - seed + flow.yx * 0.23) * 0.32;
      float veil = smoothstep(0.40, 0.86, patches);
      veil *= exp(-square(sx * 2.7) - square((p.y - 0.64 - depth * 0.07) * 5.4));
      float pulse = 0.62 + 0.38 * sin(phase + flow.x * 2.4 + flow.y * 1.1);
      vec3 glow = mix(oxygen, nitrogen * 0.85, smoothstep(0.60, 0.88, p.y) * 0.75);
      glow += upperRed * smoothstep(0.63, 0.88, p.y) * redStrength;
      light += glow * veil * pulse * strength * 0.86;
      continue;
    }

    float y = p.y - base;
    float rayX = sx;
    float rayFrequency = 78.0 + identity * 37.0;
    float warpFrequency = 12.0;
    if (form > 1.5) {
      // Rounded positive depths keep both perspective and its slope continuous.
      // Unequal, softly grouped rays suggest a corona rather than a rigid grille.
      float perspective = sqrt(square(1.10 - p.y) + 0.034);
      float spread = sqrt(square(1.06 - p.y) + 0.018);
      rayX = sx / perspective;
      span *= exp(-square(sx / spread) * 0.65);
      rayFrequency = 38.0 + identity * 18.0;
      warpFrequency = 4.5 + depth * 0.8;
    }
    float warp = noise(vec2(rayX * warpFrequency + seed.x, seed.y + flow.x * 0.85));
    float rays = square(0.5 + 0.5 * sin(rayX * rayFrequency + warp * 7.0 + drift * 2.0));
    rays = mix(0.62 + rays * 0.38, 0.14 + rays * 0.86, smoothstep(0.2, 1.1, form));
    if (form > 1.5) rays *= 0.18 + smoothstep(0.12, 0.80, warp) * 0.82;
    float veil = smoothstep(-0.010, 0.023, y) * exp(-max(y, 0.0) / height);
    veil *= 1.0 - smoothstep(0.90, 1.05, p.y);
    float edge = exp(-square((y - 0.010) / 0.014));
    float lowerFringe = exp(-square((y + 0.003) / 0.009));
    float upperGlow = exp(-square((y - height * 0.85) / (height * 0.72)));
    vec3 glow = oxygen * (veil * rays * 0.76 + edge * 0.26);
    glow += nitrogen * lowerFringe * rays * (0.30 + palette * 0.35);
    glow += upperRed * upperGlow * rays * redStrength * 0.38;
    light += glow * span * strength;
  }
  return light * uPhenomena.x;
}

vec3 atmosphericLight(vec2 p) {
  vec3 color = vec3(0.0);
  if (uPhenomena.x > 0.001) {
    color += auroralLight(p);
  }
  if (uPhenomena.y > 0.001) {
    // High ice catches the last sunlight in broken, wind-sheared folds.
    vec2 q = vec2(p.x * 3.8, p.y * 11.0 + p.x * 1.75) + uCloudOffset;
    float body = noise(q + uSkyFlow.zw * 0.33);
    q.y += body * 0.81 + 0.19 * noise(q * 3.0);
    float lace = noise(q * vec2(2.0, 6.0)) * 0.68 + noise(q * vec2(4.0, 17.0)) * 0.32;
    float veil = exp(-square((p.y - 0.39 - sin(p.x * 2.0) * 0.055) * 8.4));
    float glow = smoothstep(0.35, 0.90, body) * (0.18 + smoothstep(0.22, 0.85, lace));
    color += mix(vec3(0.08, 0.25, 0.47), vec3(0.62, 0.81, 0.94), lace)
      * glow * veil * uPhenomena.y * 0.53;
  }
  return color;
}

`,Rt=Array.from({length:192},(e,a)=>({x:a*.61803398875%1,y:a*.41421356237%1,speed:.8+a*.754877666%1*.42})),nt=(e,a)=>(e%a+a)%a;function Lt(e,a,o,t,n,f){let{x:s,y:c,scale:l}=ot(a,o),[u,i,,r]=z.roofRight,h=Math.floor(t.seconds/ro);for(let d=h-1;d<=h+1;d++){let p=qo(d,t.rain);if(!p)continue;let g=t.seconds-p.time;if(g<-.12||g>.25)continue;let v=u[0]+(i[0]-u[0])*p.distance+(r[0]-u[0])*p.slope,y=u[1]+(i[1]-u[1])*p.distance+(r[1]-u[1])*p.slope,m=s+v*l,b=c+y*l,k=.5+t.daylight*.34+(t.moonlight??0)*.13;if(e.globalAlpha=k*p.strength*n*(1-M(.08,.25,g)),e.beginPath(),g<0){let S=g*o*.65;e.moveTo(m+f*S,b+S),e.lineTo(m+f*(S-6),b+S-6)}else{let S=g/.25,T=Math.max(2,3.6*l)*S,q=T*2.5*(1-S);e.moveTo(m-T,b-q),e.lineTo(m-T*.57,b-q*.53),e.moveTo(m+T,b-q*1.55),e.lineTo(m+T*.62,b-q*.74),e.moveTo(m-1.4,b+.5),e.lineTo(m+1.4,b-.5)}e.stroke()}}function ka(e,a,o,t,n=1){if(t.rain<1e-4)return;let s=.05+le(t,.5)*Math.cos(t.gust?.[0]??0)*.54,c=M(.009,.11,t.rain),l=.22+.78*Math.sqrt(t.rain),u=Math.max(.25,n),i=.12+t.daylight*.19+(t.moonlight??0)*.07+(t.lightning??0)*.11;e.save(),e.strokeStyle="rgb(196, 220, 229)",e.lineWidth=.95,t.dream?.offshore||Lt(e,a,o,t,n,s);for(let r=0;r<3&&c>.001;r++){let h=.41+.31*r,d=Math.round((96-r*32)*l*(.38+.62*(t.detail??1)));e.lineWidth=.43+.24*r,e.globalAlpha=i*c*(.44+.56*l)*(.54+.38*h)*(.4+.6*u),e.beginPath();for(let p=0;p<d;p++){let g=Rt[p+(r===0?0:r===1?96:160)],v=g.y+t.seconds*u*h*g.speed,y=(nt(v,1)*1.12-.06)*o,m=s*(.9+g.y*.2),b=nt((g.x+Math.floor(v)*.381966)*(a+32)+y*m,a+32)-16,k=Math.max(3,o*.018*u*h*g.speed);e.moveTo(b,y),e.lineTo(b-m*k,y-k)}e.stroke()}e.restore()}var Sa=`
float wonderScale(float aspect) {
  return uWonderPose.z * min(1.0, aspect / 0.85);
}
vec2 wonderCenter(float aspect) {
  vec2 center = vec2((uWonderPose.x - 0.5) * aspect, uWonderPose.y);
  if (uWonder.x > 1.5 && uWonder.x < 2.5) {
    center += vec2(cos(uWonderPose.w), sin(uWonderPose.w)) * wonderScale(aspect) * (uWonder.w - 0.5) * 1.2;
  }
  return center;
}
float wonderOccultation(vec2 p, float aspect) {
  if (uWonder.x < 2.5 || uWonder.y < 0.001) return 0.0;
  float r = length(p - wonderCenter(aspect)) / max(wonderScale(aspect), 0.001);
  float growth = sqrt(uWonder.y);
  return 1.0 - smoothstep(0.43 * growth, 0.50 * growth, r);
}
vec3 deepSkyWonder(vec2 p, float aspect) {
  vec3 background = galacticSky(p, aspect);
  if (uWonder.y < 0.001 || uWonder.x < 1.5) return background;
  float scale = max(wonderScale(aspect), 0.001);
  vec2 center = wonderCenter(aspect);
  vec2 g = (p - center) / scale;
  float r = length(g);
  if (uWonder.x < 2.5) {
    vec2 sun = vec2((uSun.x - 0.5) * aspect, uSun.y);
    vec2 away = normalize(center - sun + vec2(0.0001));
    vec2 side = vec2(-away.y, away.x);
    float along = dot(g, away), across = dot(g, side);
    if (along < -0.3 || along > 3.2 || abs(across) > 1.3) return background;
    float tail = smoothstep(-0.025, 0.10, along) * (1.0 - smoothstep(1.8, 2.9, along));
    float curve = sin(uWonderPose.w + uWonder.z) * along * along * 0.032;
    float dustWidth = 0.036 + max(along, 0.0) * 0.083;
    float dust = exp(-square((across - curve) / dustWidth)) * exp(-max(along, 0.0) * 0.88) * tail;
    float ionWidth = 0.012 + max(along, 0.0) * 0.016;
    float ion = exp(-square(across / ionWidth)) * exp(-max(along, 0.0) * 0.64) * tail;
    float coma = exp(-r * 23.0), nucleus = exp(-square(r / 0.016));
    vec3 comet = vec3(0.36, 0.34, 0.25) * dust * 0.44;
    comet += vec3(0.12, 0.31, 0.43) * ion * 0.34;
    comet += vec3(0.55, 0.70, 0.67) * coma * 0.44 + vec3(0.86, 0.87, 0.76) * nucleus * 0.64;
    return background + comet * uWonder.y;
  }
  // A finite, gently joined lens avoids a visible boundary around the visitor.
  if (r > 3.4) return background;
  float extent = 1.0 - smoothstep(1.7, 3.4, r);
  float bending = 0.2304 / (r * r + 0.02) * extent;
  vec3 lensed = galacticSky(center + (p - center) * (1.0 - bending), aspect);
  background = mix(background, lensed, extent * uWonder.y);
  float growth = sqrt(uWonder.y);
  float shadow = 1.0 - smoothstep(0.43 * growth, 0.50 * growth, r);
  background *= 1.0 - shadow;

  vec2 disk = rotation(-uWonderPose.w) * g;
  float diskRadius = length(disk * vec2(1.0, 4.4));
  float azimuth = atan(disk.y * 4.4, disk.x + 0.00001);
  float flow = uWonder.w * 12.56637 + uWonder.z;
  float filaments = 0.76 + sin(azimuth * 7.0 - log(diskRadius + 0.1) * 9.0 + flow) * 0.16;
  filaments += sin(azimuth * 13.0 + diskRadius * 18.0 - flow * 0.7) * 0.08;
  float diskLight = exp(-square((diskRadius - 1.12) / 0.43)) * filaments;
  // Relativistic beaming is suggested by a brighter approaching side.
  float approaching = 0.34 + smoothstep(-1.1, 1.2, disk.x) * 0.66;
  diskLight *= approaching * smoothstep(0.46, 0.55, r);
  float farArc = exp(-square((r - 0.72) / 0.068)) * smoothstep(0.05, 0.40, disk.y);
  farArc *= 0.38 + smoothstep(-0.65, 0.65, disk.x) * 0.35;
  float photonRing = exp(-square((r - 0.535) / 0.018)) * (0.32 + approaching * 0.28);
  float heat = clamp(1.4 - diskRadius, 0.0, 1.0);
  vec3 outer = mix(vec3(0.48, 0.19, 0.075), vec3(0.26, 0.32, 0.39), fract(uWonder.z * 0.17) * 0.5);
  vec3 diskColor = mix(outer, vec3(0.83, 0.66, 0.39), heat);
  vec3 light = diskColor * diskLight * 0.76;
  light += vec3(0.65, 0.47, 0.25) * farArc * 0.48;
  light += vec3(0.81, 0.70, 0.49) * photonRing * 0.43;
  return background + light * uWonder.y;
}
`,Wt=(e,a,o)=>Math.min(o,Math.max(a,e)),st=(e,a,o)=>{let t=Wt((o-e)/(a-e),0,1);return t*t*(3-2*t)},x=e=>{let a=Math.sin(e*127.1+311.7)*43758.5453;return a-Math.floor(a)};function qa(e,a,o){let t=e.wonder;if(!t||t[0]!==3||t[1]<.001)return null;let[n,f,s]=e.wonderPose||[0,0,0];return s>0?{x:n*a,y:(1-f)*o,radius:s*Math.min(1,a/o/.85)*o,strength:t[1],coreRadius:s*Math.min(1,a/o/.85)*o*.43*Math.sqrt(t[1])}:null}function Ca(e,a,o,t){if(t[0]=e,t[1]=a,t[2]=1,t[3]=1,t[4]=0,!o||!(o.radius>0))return;let n=e-o.x,f=a-o.y,s=Math.hypot(n,f)/o.radius;if(s>3.4)return;let c=1-st(1.7,3.4,s),u=((s+Math.sqrt(s*s+.48*.48*4))*.5-s)*o.radius*o.strength*c,i=Math.atan2(f,n);t[0]+=Math.cos(i)*u,t[1]+=Math.sin(i)*u;let r=s+u/o.radius,h=Math.sqrt(o.strength);t[2]=st(.43*h,.5*h,r),t[3]=1+Math.exp(-(((r-.61)/.24)**2))*o.strength*1.6,t[4]=i}function it(e,a,o,t,n,f,s,c,l,u,i){if(s<0||s>o*.77||f<0||f>a)return;let r=n(f/a,1-s/o,a/o,t),h=u*t.night*(1-r)**2*(1-t.fog*.7);if(h<.003)return;let d=e.createLinearGradient(f,s,f+c,s+l);d.addColorStop(0,`rgba(222, 226, 210, ${h})`),d.addColorStop(.25,`rgba(175, 208, 212, ${h*.52})`),d.addColorStop(1,"rgba(175, 208, 212, 0)"),e.strokeStyle=d,e.lineWidth=i,e.beginPath(),e.moveTo(f,s),e.lineTo(f+c,s+l),e.stroke()}function Aa(e,a,o,t,n,f){if(t.night<.1||n<.5)return;let s=t.wonder||[0,0,0,0];if(s[0]===2||s[0]===3)return;if(s[0]===1&&s[1]>.001){let d=s[2],[p,g]=t.wonderPose||[.5,.72],v=p*a,y=(1-g)*o;for(let m=0;m<6;m+=1){let b=5.5+x(d+m*13.7)*4.5,k=t.seconds+x(d+m*5.1)*b,S=Math.floor(k/b),T=d+m*31.7+S*17.3,q=.62+x(T)*.65,W=(k%b+b)%b;if(W>q||x(T+2)>.86)continue;let R=W/q,P=.24+x(T+4)*(Math.PI-.48),A=o*(.045+x(T+6)*.13+R*(.1+x(T+8)*.15)),G=v+Math.cos(P)*A,I=y+Math.sin(P)*A,E=o*(.035+x(T+10)*.045);it(e,a,o,t,f,G,I,-Math.cos(P)*E,-Math.sin(P)*E,Math.sin(R*Math.PI)**.7*s[1]*.66,.65+x(T+12)*.45)}return}let c=Math.floor(t.seconds/37),l=x(c),u=1.25+l*1.1,i=(t.seconds%37+37)%37-4-l*17;if(l<=.19||i<0||i>=u)return;let r=i/u,h=l>.55?1:-1;it(e,a,o,t,f,a*(.2+l*.6+h*(r-.5)*.22),o*(.09+l*.24+r*.13),-h*a*(.055+l*.045),-o*.062,Math.sin(r*Math.PI)*.6,1)}var po=Math.PI*2;function La(e,a=0){let o=e.seconds/oe,t=M(.57,.96,Math.cos(po*(o-3)/9)),n=(1-M(.44,.88,e.coverage))*(1-M(.13,.6,e.fog)),f=t*n*(1-a)*(1-e.eclipse.obscuration)*(1-(e.dream?.strength??0)),s=e.altitude,c=M(-.61,-.28,s)*(1-M(-.11,.29,s)),l=e.phase>.5,u=Math.sin(po*o/43),i=Math.min(e.phase,1-e.phase),r=(l?-1:1)*Math.max(0,.95+s*1.85)*M(0,.055,i),h=l?(.32-s)/.32:-1;return{uniform:[c*f,u,r,.55+.092*Math.cos(po*o/27)],transit:h,shade:f*M(0,.13,h)*(1-M(.87,1,h))}}function Wa(e,a,o,t,n){let[f,s,,c]=n.uniform;if(f<.001)return 1;let l=(e-o*.5)/Math.min(t,.44*t+.43*o)+.16+.24*s,u=c-l*l*(.42+.13*l*l)-l*s*.14,i=1-a/t-j,r=(i-u)*(1+1.45*l*l)/.185+.5;if(r<0||r>.95)return 1;let h=.34*M(0,.3,r)*(1-M(.3,.34,r))+.85*M(.345,.375,r)*(1-M(.61,.635,r))+.48*M(.68,.7,r)*(1-M(.91,.94,r));return 1-f*M(0,.14,i)*h}function za(e,a,o,t){if(t.shade<.002)return;let n=1.64*t.transit-.1,f=.42*a/o,s=.41*a/(1+f*f),c=Math.round(o*(1-j)),l=(1-n)*a,u=e.createLinearGradient(l,c,l+s,c-s*f);for(let[i,r]of[[0,0],[.11,.09],[.23,.12],[.27,.04],[.33,.28],[.58,.36],[.66,.24],[.7,.055],[.74,.045],[.8,.24],[.92,.15],[1,0]])u.addColorStop(i,"rgba(11,24,52,"+r*t.shade+")");e.save(),e.fillStyle=u,e.fillRect(0,c,a,o-c),e.globalCompositeOperation="source-atop",e.fillRect(0,0,a,c),e.restore()}var Ea=`
uniform vec4 uRings;

// A foreshortened annulus. Radius is constant along each ice lane,
// while the apparent width of the ring plane contracts at the horizon.
vec3 homeRings(vec3 skyColor, vec2 p, float aspect) {
  float x = p.x / min(1.0, 0.44 + 0.43 * aspect) + 0.16 + 0.24 * uRings.y;
  float h = p.y - ${j};
  float spine = uRings.w - square(x) * (0.42 + 0.13 * square(x)) - x * uRings.y * 0.14;
  float width = 0.185 / (1.0 + 1.45 * square(x));
  float r = (h - spine) / width + 0.5;
  if (r < -0.40 || r > 1.4) return skyColor;

  // Several scales of radial structure, softly filtered below a pixel.
  float pixel = (1.0 + abs(x)) / (uResolution.y * width);
  float grain = noise(vec2(13.0 * r, 5.7)) - 0.5;
  float ripple = (noise(vec2(57.0 * r, 39.1)) - 0.5) * (1.0 - smoothstep(0.012, 0.033, pixel));
  float thread = (noise(vec2(147.0 * r, 12.3)) - 0.5) * (1.0 - smoothstep(0.004, 0.012, pixel));
  float dust = 0.48 * smoothstep(-0.16, 0.32, r) * (1.0 - smoothstep(0.31, 0.34, r));
  float ice = smoothstep(0.345, 0.371, r) * (1.0 - smoothstep(0.619, 0.635, r));
  float rim = smoothstep(0.68, 0.70, r) * (1.0 - smoothstep(0.92, 0.935, r));
  float density = dust + ice * (0.72 + 0.28 * smoothstep(0.37, 0.61, r)) + rim * 0.63;
  density *= 0.83 + grain * 0.39 + ripple * 0.44 + thread * 0.48;
  density *= 0.30 + 0.70 * smoothstep(0.002, 0.011 + pixel, abs(r - 0.83));
  density += (0.38 * exp(-square((r - 0.615) / (0.006 + pixel))) +
              0.26 * exp(-square((r - 0.982) / (0.004 + pixel)))) * min(1.0, 0.014 / pixel);

  // The planet eclipses a moving section of the rings. Only a copper
  // penumbra remains between the sunlit ice and the blue night side.
  float limb = length(vec2(x - uRings.z, (r - 0.55) * 0.36 + 0.10)) - 0.42;
  float lit = smoothstep(-0.08, 0.09, limb);
  float grazing = exp(-square(limb / 0.077));
  float warmth = smoothstep(-0.45, 0.86, -x * clamp(uRings.z * 5.0, -1.0, 1.0) + 0.45 - r * 0.38);
  vec3 tint = mix(vec3(0.47, 0.63, 0.89), vec3(1.0, 0.73, 0.46), warmth);
  tint = mix(tint, vec3(1.0, 0.94, 0.85), ice * 0.46 + grain * 0.17);
  vec3 emission = tint * (lit * 0.47 + 0.028) + vec3(0.42, 0.11, 0.044) * grazing;
  float haze = 0.082 * exp(-square((r - 0.55) / 0.41));
  float alpha = uRings.x * smoothstep(0.0, 0.14, h);
  return skyColor * (1.0 - density * alpha * 0.22) + emission * (density + haze) * alpha;
}
`;var rt=2*Math.PI,uo=243,zt=110,Et=20,lt={strength:0,shower:0,veil:0,uniform:[0,0,0,0]};function $t(e){let a=e.seconds/oe,o=a-zt,t=o-Math.round(o/uo)*uo,n=Math.abs(t-Et);if(Math.abs(t)>=10&&n>=2.6)return lt;let{dream:f}=e,c=(f&&f.kind!=="still"?1-f.strength:1)*(1-M(.65,.91,e.coverage))*(1-M(.4,.69,e.fog))*(1-.34*e.moonlight)*(1-e.eclipse.obscuration),l=rt*(a-Math.floor(a));if(n<2.6){let k=(1-M(0,2.6,n))*e.night*c;return{...lt,shower:k,veil:M(.01,.19,k),turn:l}}let u=.78,i=rt*t/uo,r=i/(1-u);for(let k=0;k<5;k++)r-=(r-u*Math.sin(r)-i)/(1-u*Math.cos(r));let h=1-u*Math.cos(r),d=(1-u)/h,p=Math.sqrt(1-u*u)*Math.sin(r)/h,g=.48-.17*p+.14*Math.sin(l),v=.46+.1*Math.cos(l)+.075*p-.19*(1-d),y=d**3*(1-M(7,10,Math.abs(t))),m=e.night+(1-e.night)*(.33*e.twilight+.115*M(.73,.97,y)),b=y*m*c;return{strength:b,shower:0,veil:M(.01,.18,b),uniform:[g,v,d,b]}}var Ga=`
uniform vec4 uComet;
vec3 returningComet(vec2 p, float aspect) {
  vec2 head = vec2((uComet.x - 0.5) * aspect, uComet.y);
  vec2 solar = head - vec2((uSun.x - 0.5) * aspect, uSun.y);
  float separation = length(solar);
  if (separation < 0.02) return vec3(0.0);
  vec2 away = solar / separation;
  float span = min(min(1.08, 0.74 * aspect + 0.09), (1.12 - head.y) / max(0.1, away.y));
  span *= pow(uComet.z, 1.55);
  vec2 q = (p - head) / span;
  float along = dot(q, away);
  float across = dot(q, vec2(away.y, -away.x));
  float s = max(0.0, along);
  float lag = s * (0.10 + 0.33 * s);
  if (along < -0.15 || along > 1.03 || across < -0.15 || across > lag + 0.15 + 0.21 * s)
    return vec3(0.0);

  // A turquoise gas coma, hot unresolved centre and diffuse outer envelope.
  float pixel = 1.0 / (span * uResolution.y);
  float r = length(q);
  float core = max(0.0046, pixel * 1.45);
  vec3 light = vec3(1.55, 1.50, 1.37) * exp(-square(r / core));
  light += vec3(0.98, 0.94, 0.83) * exp(-r * 178.0);
  light += vec3(0.26, 0.74, 0.66) * (exp(-r * 58.0) + 0.14 * exp(-r * 23.0))
    * (1.0 - smoothstep(0.09, 0.15, r));

  float launch = smoothstep(-0.004, 0.026, along);
  if (launch > 0.0) {
    // Charged gas is swept straight out. Wave fronts travel down the spine
    // and pull fine, branching threads away from the brighter axial jet.
    vec2 wind = uWaves.xy * uMotion;
    float ripple = dot(wind, vec2(cos(22.0 * s), -sin(22.0 * s)));
    float gas = across - s * (0.006 * ripple + 0.004 * sin(41.0 * s + wind.y));
    if (abs(gas) < 0.11) {
      float width = 0.005 + s * 0.017;
      float jet = gas / width;
      float knots = noise(vec2(s * 8.2 + ripple * 0.22, jet * 2.7 + s * 1.3));
      float ray = exp(-square(jet)) * (0.47 + 0.56 * knots);
      ray += exp(-square(jet * 0.37)) * (0.16 + 0.09 * knots);
      float thread = max(0.0014 + 0.0025 * s, pixel);
      float split = s * (0.039 + 0.007 * ripple);
      float strands = exp(-square((gas - split) / thread)) * 0.36
        + exp(-square((gas + split * 0.73) / thread)) * 0.24
        + exp(-square((gas + 0.004 * ripple) / thread)) * 0.53;
      float ion = launch * (1.0 - smoothstep(0.32, 1.03, s)) * exp(-1.25 * s);
      light += (vec3(0.10, 0.41, 0.97) * ray + vec3(0.36, 0.71, 1.0) * strands) * ion;
    }

    // Heavier grains retain orbital momentum. Sample in a widening, curved
    // fan so the striae diverge from the nucleus and fray at their far ends.
    float dust = (across - lag) / (0.009 + 0.106 * s);
    if (abs(dust) < 3.0 && s < 0.98) {
      float drift = dot(uSkyFlow.zw, vec2(0.42, 0.27)) * uMotion;
      float sheets = noise(vec2(s * 3.7 - drift, dust * 3.4 + s * 0.7));
      float grains = noise(vec2(s * 6.2 + 11.0, dust * 17.0 + sheets * 0.74));
      float folds = noise(vec2(s * 1.8, dust * 7.5 + s + 4.0));
      float veil = exp(-square(dust * 0.73)) * (0.18 + 0.30 * sheets);
      float plume = exp(-square((dust + 0.29) * 1.39)) * (0.41 + 0.23 * folds);
      float jets = exp(-square((dust + 0.58) * 7.0)) * 0.23
        + exp(-square((dust - 0.39 - s * 0.20) * 5.7)) * 0.14;
      float fade = launch * exp(-1.53 * s) * (1.0 - smoothstep(0.34, 0.98, s));
      light += vec3(1.0, 0.80, 0.54) * veil * fade;
      light += vec3(1.0, 0.92, 0.77) * (plume + jets) * (0.76 + 0.40 * grains) * fade;
    }
  }
  return light * uComet.w * smoothstep(0.02, 0.12, separation)
    * smoothstep(${j}, ${j+.09}, p.y);
}
`;function ie(e){let a=Math.sin(e*127.1+311.7)*43758.5453;return a-Math.floor(a)}function go(e,a,o,t,n){let f=e.createRadialGradient(a,o,0,a,o,t);f.addColorStop(0,"white"),f.addColorStop(.15,`rgba(${n},.55)`),f.addColorStop(1,`rgba(${n},0)`),e.fillStyle=f,e.fillRect(a-t,o-t,t*2,t*2)}function It(e,a,o,t,n,f){let s=t.seconds,c=Math.min(o,a*1.32),l=a*(.48+.14*Math.sin(f.turn)),u=o*(.3-.1*Math.cos(f.turn)),i=.132,r=Math.floor(s/i);for(let h=r-10;h<=r;h++){let d=h*23,p=s-(h+ie(d)*.95)*i,g=.57+ie(d+1)*.72;if(p<0||p>=g||ie(d+2)>f.shower)continue;let v=p/g,y=-.48+ie(d+3)*(Math.PI+.96),m=Math.cos(y),b=Math.sin(y),k=.07+ie(d+4)*.32,S=(.32+k)*(.2+ie(d+5)*.43),T=c*(k+S*v),q=c*S*Math.min(v,.35+ie(d+6)*.27),W=l+m*T,R=u+b*T;if(W<0||W>a||R<0||R>o*(1-j))continue;let P=ie(d+7)**4,G=M(0,.2,v)*(1-M(.58,1,v))*M(j,j+.12,1-R/o)*(1-n(W/a,1-R/o,a/o,t))**2*(.44+.55*P)*Math.sqrt(f.shower);if(G<.005)continue;let I=W-q*m,E=R-q*b,O=e.createLinearGradient(W,R,I,E);O.addColorStop(0,"#fffde7"),O.addColorStop(.14,"#a5e9ff"),O.addColorStop(.48,"rgba(121,172,255,.53)"),O.addColorStop(1,"rgba(255,185,115,0)"),e.strokeStyle=O,e.beginPath(),e.moveTo(W,R),e.lineTo(I,E),e.globalAlpha=G*.13,e.lineWidth=3.4+3*P,e.stroke(),e.globalAlpha=G,e.lineWidth=.75+P,e.stroke(),go(e,W,R,2.4+6*P,"165,224,255")}}function Gt(e,a,o,t,n,f){let[s,c,l,u]=f.uniform,i=a/o,[r,h]=Mo(t,i),d=(s-r)*i,p=c-h,g=Math.hypot(d,p);if(g<.02)return;let v=Math.min(1.08,.74*i+.09,(1.12-c)/Math.max(.1,p/g))*l**1.55,y=v*o,m=u*M(.02,.12,g);e.translate(s*a,(1-c)*o),e.rotate(Math.atan2(-p,d));for(let b of[!0,!1]){let k=e.createLinearGradient(0,0,y,0),S=b?"255,223,178":"83,163,255";for(let T=0;T<=16;T++){let q=T/16,W=b?q*(.1+.33*q):0,R=s+v*(d*q+p*W)/(g*i),P=c+v*(p*q-d*W)/g,A=(1-n(R,P,i,t))**2*(1-M(.28,1,q))*Math.exp(-1.6*q);k.addColorStop(q,`rgba(${S},${A})`)}e.strokeStyle=k;for(let T=-14;T<=14;T++){let q=T/14;e.globalAlpha=m*(b?.058:.043)*Math.exp(-2*q*q),e.lineWidth=Math.max(.8,y*(b?.015:.004)*(.55+ie(T)*.9)),e.beginPath(),e.moveTo(0,0);let W=b?.1+q*.17:q*.047;e.quadraticCurveTo(.5*y,W*.5*y,y,(W+(b?.33:0))*y),e.stroke()}}e.globalAlpha=m*(1-n(s,c,i,t))**2,go(e,0,0,Math.max(6,y*.048),"103,226,209"),go(e,0,0,Math.max(3,y*.014),"255,241,204")}function Oa(e,a,o,t,n,f,s=!1){let c=t.comet??$t(t),l=c.shower>.001&&n>.5;!l&&(s||c.strength<.001)||(e.save(),e.beginPath(),e.rect(0,0,a,o*(1-j)),e.clip(),e.globalCompositeOperation="lighter",l?It(e,a,o,t,f,c):Gt(e,a,o,t,f,c),e.restore())}var ht=2*Math.PI,so=(e,a,o)=>e+(a-e)*o;function J(e){let a=Math.imul(e^39181,73244475);return a=Math.imul(a^a>>>16,73244475),((a^a>>>16)>>>0)/4294967296}function vo(e){let a=Math.round(e.seconds/oe),o=e.seconds-a*oe;if(Math.abs(o)>=35||!e.night||J(a)>.62)return 0;let t=(1-M(.015,.14,e.moonlight))*(1-M(.035,.27,e.moon[3])),n=(1-M(.02,.19,e.rain))*(1-M(.23,.61,e.fog))*(1-.55*M(.55,.88,e.wind)),f=e.dream,s=f&&f.kind!=="still"?f.strength:0;return e.night*t*n*(1-M(0,.46,s))*M(-35,-22,o)*(1-M(19,35,o))}function Ot(e,a,o){let{turnX:t,span:n,horizon:f,depth:s}=e,c=(a-5)*.32,l=.81*a;return{strength:M(-6,2,a)*(1-M(9,16,a))*M(.4,1,o),x:t+n*(.52-(a-5)*.056),y:f+s*(.55+.028*Math.sin(c)),length:Math.min(n,4.8*s),girth:Math.min(s,.34*n),pitch:-.15*Math.cos(c),bend:.047*Math.sin(l),tail:.105*Math.sin(l-.93),tips:.13*Math.sin(l-1.54)}}function mo(e,a,o,t,n){let{turnX:f,turnY:s,bend:c,span:l,horizon:u,depth:i,scale:r,seed:h,shadow:d}=e,p=Math.sqrt(a*a+c*c),g=a/p,v=M(0,.34,Math.abs(a)),y=f+(p-c)*l-r*(1-v)*(13*t+5*n),m=.5+.5*g,b=Math.sin(a*10-o*.16+h),k=.5+.179*g+(.087+.044*m)*b+.041*Math.sin(a*17+o*.31),S=M(.12,.34,a)*(1-M(.4,.78,a)),T=t/(.19+Math.abs(t)),q=so(10*r,i*(.078+.042*m),v),W=so(s+g*18*r,u+k*i,v)+q*(t*(1+.29*b)+.24*n+T*S*(.54+.34*b)),R=0;if(d.strength>0){let P=(y-d.x)/d.length,A=.055*Math.abs(t)-.024*n,G=d.strength*v*M(-.48+A,-.24+A,P)*(1-M(.32-A,.68-A,P)),I=M(-.36,-.14,P)*(1-M(.01,.24,P)),E=M(.07,.31,P),O=.13+.092*I+.066*E+.086*Math.abs(t),D=d.pitch*P+so(d.bend*M(0,.15,P),d.tail,E),H=d.y+d.girth*(D+g*O+.063*n+.055*t);W=so(W,H,G*(.94-.09*Math.abs(t))),R=G*(.74+.26*n)}return{x:y,y:W,near:m,scatter:R,open:v}}function Ne(e,a,o,t,n,f,s){e.save(),e.translate(o,t),e.scale(n,f),e.globalAlpha=s,e.fillStyle=a,e.fillRect(-1,-1,2,2),e.restore()}function ft(e,a,o){let t=e.createRadialGradient(0,0,0,0,0,1);return t.addColorStop(0,a),t.addColorStop(.46,o),t.addColorStop(1,"transparent"),t}function Dt(e,a,o,t,n){let{x:f,y:s,length:c,girth:l,pitch:u,bend:i,tail:r,tips:h,strength:d}=a;if(d<.001)return;e.save(),e.translate(f,s),e.scale(c,l),e.transform(1,u,0,1,0,0),Ne(e,n,-.045,0,.58,.46,t*d*.53),Ne(e,n,-.22,0,.25,.32,t*d*.39),Ne(e,n,.27,r,.23,.31,t*d*.46),e.fillStyle="#010816";let p=.032*Math.sin(.54*o);for(let g=0;g<8;g++)e.save(),e.scale(.943+.016*g,.74+.08*g),e.globalAlpha=t*d*.19,e.beginPath(),e.moveTo(-.298,0),e.bezierCurveTo(-.298,-.086,-.204,-.154,-.104,-.134),e.bezierCurveTo(-.058,-.159,-.033,-.272,.078,-.294+p),e.quadraticCurveTo(.015,-.217+p,.008,-.105),e.bezierCurveTo(.092,-.069,.12,i-.05,.167,i-.045),e.bezierCurveTo(.216,i-.04,.242,r-.02,.274,r-.022),e.bezierCurveTo(.304,r-.059,.303,h-.149,.38,h-.17),e.quadraticCurveTo(.336,h-.072,.328,h),e.quadraticCurveTo(.336,h+.072,.38,h+.17),e.bezierCurveTo(.303,h+.149,.304,r+.059,.274,r+.022),e.bezierCurveTo(.242,r+.02,.216,i+.04,.167,i+.045),e.bezierCurveTo(.12,i+.05,.092,.071,.008,.105),e.quadraticCurveTo(.019,.217+p,.089,.295+p),e.bezierCurveTo(-.03,.274,-.058,.163,-.104,.134),e.bezierCurveTo(-.204,.153,-.298,.086,-.298,0),e.fill(),e.restore();e.restore()}function _t(e,a,o,t,n,f,s,c){e.save(),e.translate(a,o),e.rotate(n),e.scale(t,t);let l=.145*f;e.globalAlpha=s,e.fillStyle=c>.65?"#b9f5ff":"#54d7ff",e.beginPath(),e.moveTo(.52,0),e.quadraticCurveTo(.29,-.201,-.3,l*.36-.026),e.lineTo(-.58,l-.138),e.lineTo(-.49,l),e.lineTo(-.58,l+.138),e.lineTo(-.3,l*.36+.026),e.quadraticCurveTo(.26,.192,.52,0),e.fill(),t>5&&(e.globalAlpha=s*(.33+.66*c),e.fillStyle="#e1ffff",e.beginPath(),e.moveTo(-.24,l*.32),e.quadraticCurveTo(.19,-.17,.47,-.008),e.quadraticCurveTo(.19,-.059,-.24,l*.32),e.fill()),e.restore()}function ja(e,a,o,t,n=1){let f=e.globalAlpha*vo(t);if(f<.002||a<=0||o<=0)return;let s=Math.round(t.seconds/oe),c=t.seconds-s*oe,l=c*n,u=ke(a,o),{scale:i}=u,r=co(w,t.tide)[2],h=u.x+(r.x-2.1*r.radius)*i,d=u.y+(r.base-.53*r.height)*i,p=j*o,g=o-p,v=a-h,y=J(s+531)*ht,m={turnX:h,turnY:d,bend:29*i/v,span:v,horizon:g,depth:p,scale:i,seed:y};m.shadow=Ot(m,l,n);let b=ft(e,"#1164e8","#0439be66"),k=ft(e,"#4edfff","#117aff52"),S=Math.min(1.7,Math.max(.61,Math.sqrt(i))),T=Math.min(1080,Math.ceil(825*i/S)),q=M(-25,-10,c)*(1-M(21,33,c));e.save(),e.beginPath(),e.rect(0,g,a,p),e.clip();for(let R=0;R<84;R++){let P=(R+J(131*R))/84*2.25-1.125,A=Math.sin(R*4+.26*l),{x:G,y:I,near:E,open:O}=mo(m,P,l,J(R+334)*1.6-.8,A);if(I<=g)continue;let D=(.075+.056*E)*v*(1.42-.42*q),H=.75+.25*Math.sin(P*14-l*.49),$=f*H*(.14+.11*E)*(.65+.35*O);Ne(e,b,G,I,D,Math.min(I-g,p*(.21+.16*E)),$)}Dt(e,m.shadow,l,f,b);let W=.032;for(let R=0;R<T;R++){let P=17*R+s*31,A=J(P+1)*ht,I=(J(P)*2.26+l*W+.012*Math.sin(l*.52+A)+2.26)%2.26-1.13,E=J(P+2)+J(P+3)+J(P+4)-1.5,O=Math.sin(l*.83+A),{x:D,y:H,near:$,scatter:K}=mo(m,I,l,E,O);if(D>a+22||H<=g||H>=o)continue;let F=Ve(t,D,H,a,o,n),X=H-F.height*S*(1.4+1.8*$),B=(.5+.5*Math.sin(A+l*1.74+3.4*F.slope))**2,re=.74+.26*Math.cos(20*I-l*.48+y+E),ee=f*re*(.54+.46*J(P+5))*(1-.51*F.crest)*M(.03,.2,(X-g)/p);if(ee*q<.006)continue;let N=S*(.48+.52*$)*(4.7+9.3*J(P+6)**2);Ne(e,k,D,X,N*2.12,N*1.16,ee*(.23+.45*B)*q);let Pe=mo(m,I+.0032,l+.1,E,Math.sin((l+.1)*.83+A)),He=Math.atan2(Pe.y-H,Pe.x-D)+(.076+.28*K)*O,Be=Math.sin(l*(5.5+J(P+7)*3)+A);_t(e,D,X,N,He,Be,ee*q*(.61+.39*B),B)}e.restore()}function Va(e,a){let o=e.createTexture(),t=e.getUniformLocation(a,"uArchive"),n=e.getUniformLocation(a,"uTrace"),f=e.getUniformLocation(a,"uLittoral"),s=e.getUniformLocation(a,"uCurl");e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.uniform1i(t,1),e.activeTexture(e.TEXTURE0);let c;return{update(l,u){let i=l.archive,{night:r,pixels:h}=i;e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o),c!==r&&(e.uniform1f(s,i.curl),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,h.length/4,1,0,e.RGBA,e.UNSIGNED_BYTE,h),c=r),e.activeTexture(e.TEXTURE0);let d=So(l);d[0]*=1-.87*vo(l),e.uniform4f(n,...d),e.uniform4f(f,i.hue,i.angle,Math.min(.33*u,.386,.178*u+.1),l.coast.current)},destroy(){e.deleteTexture(o)}}}var Ya=`
uniform sampler2D uArchive;
uniform vec4 uTrace, uLittoral;
uniform float uCurl;

// The same sheared currents that met offshore unfurl above the cloud decks.
// The two surfaces intersect, leaving dark gaps between the luminous rims.
vec3 rememberedStorm(vec2 p, float aspect) {
  float span = 0.50 + 0.55 * aspect;
  vec2 q = rotation(uLittoral.y * 0.62 + 0.14 * uGalaxy.x) * (p - vec2(0.0, 0.61));
  q = rotation(uCurl * exp(-dot(q, q) * 10.0)) * q;
  float u = q.x / span + 0.50;
  float border = smoothstep(0.0, 0.15, min(u, 1.0 - u));
  if (border < 0.001 || abs(q.y) > 0.47) return vec3(0.0);
  vec2 drift = uSkyFlow.zw * 0.16 * uMotion;
  vec2 c = q * vec2(2.3, 4.2) + uLittoral.xy * 27.0;
  float warp = fbm(c + drift) - 0.47;
  vec2 course = texture2D(uArchive, vec2(u + warp * 0.045, 0.5)).rg - 0.5;
  float d = q.y - course.x * 0.37 + warp * 0.14;
  float second = q.y - course.y * 0.29 - 0.052 - warp * 0.09;
  float envelope = exp(-square(q.y * 3.3)) * border * smoothstep(0.23, 0.39, p.y);
  if (envelope < 0.001) return vec3(0.0);
  vec2 folded = vec2(q.x + 0.25 * warp, d * 1.64);
  float filaments = fbm(folded * vec2(6.0, 10.0) - drift + warp * 1.8);
  float lace = noise(folded * vec2(47.0, 72.0) + 8.0 * filaments - drift);
  float clumps = fbm(folded * vec2(21.0, 31.0) + 3.8 * filaments - drift);
  float flecks = noise(q * 176.0 + clumps * 3.0);
  float eddy = 0.052 * (clumps - 0.47) + 0.012 * (flecks - 0.5);
  float edge = d + 0.064 * (filaments - 0.45) + 0.012 * (lace - 0.5) + eddy;
  float fan = exp(-abs(edge) * 14.0) * (0.19 + filaments);
  float ridge = exp(-abs(edge) * 75.0) * (0.20 + 0.94 * lace);
  float spine = exp(-abs(second + (filaments - 0.5) * 0.067 - eddy) * 37.0);
  float dust = smoothstep(0.19, 0.87, filaments + 0.34 * warp + 0.48 * (clumps - 0.47));
  float knot = (fan + 0.54 * ridge) * dust;
  float amber = smoothstep(0.34, 0.88, uLittoral.x);
  float ice = 1.0 - smoothstep(0.03, 0.26, uLittoral.x);
  vec3 cold = mix(vec3(0.092, 0.29, 0.72), vec3(0.63, 0.17, 0.42), amber);
  cold = mix(cold, vec3(0.027, 0.58, 0.47), ice);
  vec3 warm = mix(vec3(0.76, 0.19, 0.36), vec3(1.0, 0.68, 0.21), amber);
  warm = mix(warm, vec3(0.39, 0.29, 0.88), ice);
  vec3 gas = cold * (0.28 * fan + knot) + warm * (0.13 + 0.8 * dust) * spine;
  gas += vec3(0.34, 0.60, 0.61) * ridge * knot * (0.85 + 0.65 * spine);
  gas *= 0.37 + 0.97 * clumps + 0.32 * flecks;
  gas *= 1.0 - 0.67 * exp(-abs(edge + 0.018 + warp * 0.02) * 105.0);
  float stars = pinpricks(p + uLittoral.xy, 69.0) + 0.76 * pinpricks(p - uLittoral.xy, 131.0);
  gas += vec3(0.83, 0.88, 1.0) * (1.37 * fan + spine) * stars;
  return gas * envelope * 1.47;
}

// A fictional glancing caustic across a warm marine inversion. The solar
// disc, eclipse mask and ridge are drawn independently over this light.
vec3 tideOfGlass(vec2 p, float h) {
  float side = uSolarView.x < 0.0 ? -1.0 : 1.0;
  float x = p.x * side;
  float elevation = 0.2 + uSun.z * 0.6 + uTrace.w * 0.14;
  float arch = h - elevation - 0.37 * x + 0.22 * square(x + 0.12);
  float glow = smoothstep(0.02, 0.13, h) * (1.0 - smoothstep(0.42, 0.77, h));
  vec2 uv = vec2(2.7 * x, 8.0 * arch) + 0.22 * uSkyFlow.zw * uMotion;
  float veil = fbm(uv + 93.0 * uTrace.w);
  float ray = arch + (veil - 0.45) * 0.062;
  float hair = noise(uv * vec2(3.5, 6.0) + veil * 2.0);
  float lip = exp(-abs(ray + hair * 0.006) * 105.0);
  float echo = exp(-abs(ray + 0.012 + 0.095 * square(x + 0.40)) * 63.0);
  vec3 spectrum = mix(vec3(0.89, 0.29, 0.11), vec3(0.52, 0.74, 0.83), smoothstep(-0.014, 0.01, ray));
  vec3 amber = vec3(0.96, 0.57, 0.26) * (echo * 0.47 + exp(-abs(ray) * 16.0) * 0.42);
  return (spectrum * lip + amber) * glow * smoothstep(0.21, 0.72, veil) * (0.33 + 0.66 * hair);
}

// Project the former island into shallow water. Two wave fronts bend
// around its submerged shoulders. Broken crests disturb the plankton.
vec3 lostShore(vec2 p, float aspect, float depth, float crest, float chop, float fleck) {
  float span = uLittoral.z;
  float u = (p.x - 0.28 * aspect) / span + 0.535;
  float v = (depth - span * 0.053) / min(0.11, span * 0.36);
  if (u < -0.1 || u > 1.1 || v < -0.4 || v > 1.5) return vec3(0.0);
  vec2 drift = uSkyFlow.zw * uMotion;
  vec2 q = vec2(u, v);
  float shear = noise(q * vec2(5.2, 3.7) + drift) - 0.5;
  vec4 bed = texture2D(uArchive, vec2(u + shear * 0.04, 0.5));
  float path = bed.a * 0.67 + uLittoral.w * (u - 0.5) * 0.28 + (bed.b - 0.50) * 0.31;
  float eddy = noise(q * vec2(7.2, 3.1) + vec2(shear, bed.g) - drift * 0.42);
  float ripples = 0.094 * sin(12.0 * u + uWaves.x + v) + shear * 0.35;
  float d = v - path + ripples + 0.16 * chop + (eddy - 0.5) * 0.32;
  float bank = exp(-abs(d) * 5.7);
  float ridge = exp(-abs(d + 0.14 * shear) * 21.0);
  float partner = exp(-abs(v - 0.30 + 0.24 * bed.r - 0.23 * shear + 0.12 * chop) * 13.0);
  float strength = smoothstep(-0.045, 0.14, min(u, 1.0 - u)) * smoothstep(0.0, 0.018, depth);
  float strands = noise(q * vec2(20.0, 14.0) + shear * 3.0 + drift);
  float pulse = smoothstep(0.16, 0.82, 0.41 * strands + 0.57 * fleck + 0.72 * crest);
  float pools = smoothstep(0.22, 0.75, eddy + 0.27 * (bed.g - 0.5));
  vec3 light = vec3(0.018, 0.17, 0.47) * (bank + 0.52 * partner);
  light += vec3(0.05, 0.72, 0.87) * (ridge + 0.37 * partner + 0.26 * bank) * pulse;
  light += vec3(0.42, 0.83, 0.79) * smoothstep(0.72, 0.96, fleck) * bank;
  return light * strength * (0.18 + 0.95 * pools) * (0.10 + 1.71 * pulse);
}
`;var Ae={x:.136,y:.106,dx:68e-5,dy:62e-5,rx:.052,ry:.032},Ka=`
vec3 spiralTide(vec2 p, float aspect) {
  float scale = min(0.54, aspect * 0.54);
  vec2 offset = p - vec2(aspect * 0.099, 0.146);
  vec2 q = rotation(-0.19) * offset / scale;
  q.y *= 3.4;
  float r = length(q);
  float t = uDream.w * 0.017;
  float dust = fbm(p * vec2(4.5, 6.2) + vec2(13.0 - t * 0.27, 8.0));
  float plume = p.y - 0.39 - 0.37 * sin(p.x * 2.9 + 0.1) - (dust - 0.5) * 0.46;
  float veil = exp(-square(plume * 5.3)) * smoothstep(0.21, 0.84, dust);
  vec3 sky = vec3(0.008, 0.018, 0.052) + vec3(0.012, 0.041, 0.063) * dust;
  sky += mix(vec3(0.36, 0.10, 0.21), vec3(0.05, 0.31, 0.43), dust) * veil * 0.88;
  sky += vec3(0.047, 0.036, 0.080) * exp(-abs(plume) * 3.1);
  if (r > 1.72) return sky;

  // Rotation and shear carry the same clouds of dust between the arms.
  vec2 disk = rotation(t + 0.28 * log(r + 0.12)) * q;
  float gas = fbm(disk * 6.9 + vec2(41.0, 9.0));
  float grain = noise(disk * 92.0 + gas * 4.5);
  float angle = atan(disk.y, disk.x + 0.00001) + log(r + 0.14) * 3.25 + gas * 0.88;
  float phase = 2.0 * angle + 0.58 * sin(angle + 2.0 * r) + grain * 0.3;
  float lanes = 0.5 + 0.5 * cos(phase);
  float filaments = 0.5 + 0.5 * cos(phase * 3.0 + gas * 8.0);
  float cloud = smoothstep(0.25, 0.79, gas * 0.73 + grain * 0.27);
  float arms = lanes * lanes * (0.29 + 0.94 * cloud) * (0.66 + 0.46 * filaments);
  float rift = pow(0.5 + 0.5 * cos(phase + 1.25), 6.0) * smoothstep(0.05, 0.38, r);
  float edge = 1.0 - smoothstep(0.85, 1.72, r);
  float falloff = exp(-r * 1.65) * edge;
  vec3 stars = mix(vec3(0.25, 0.41, 0.96), vec3(0.21, 0.91, 0.98), gas);
  stars = mix(vec3(1.0, 0.60, 0.37), stars, smoothstep(0.0, 0.52, r));
  sky += stars * (arms * 1.72 + 0.17 * cloud) * falloff;
  sky += vec3(0.30, 0.16, 0.35) * falloff * (0.36 + gas);
  sky *= 1.0 - 0.62 * rift * (1.0 - cloud) * edge;
  sky += vec3(0.83, 0.94, 1.0) * smoothstep(0.85, 0.98, grain) * arms * falloff;
  sky += vec3(1.0, 0.67, 0.38) * exp(-r * 11.0);
  sky += vec3(0.88, 0.73, 0.52) * exp(-length(offset) * 58.0);
  return sky;
}

vec3 otherSky(vec2 p, float aspect) {
  float depth = ${j} - p.y;
  float clock = uDream.w;
  vec2 moon = vec2(aspect * (${Ae.x} - clock * ${Ae.dx}), ${Ae.y} - clock * ${Ae.dy});
  vec2 q = p - moon;
  float radius = min(${Ae.ry}, aspect * ${Ae.rx});
  float distance = length(q) / radius;
  float mist = fbm(p * vec2(5.8, 19.0) + vec2(clock * 0.009, 15.0));
  float dusk = depth * (1.27 - 0.61 * mist);
  float afterglow = exp(-square((p.x + 0.12 * aspect) * 2.8));
  vec3 twilight = mix(vec3(0.94, 0.48, 0.23), vec3(0.39, 0.18, 0.39), smoothstep(0.0, 0.061, dusk));
  vec3 sky = mix(vec3(0.019, 0.045, 0.114), twilight,
    exp(-dusk * 21.0) * (0.29 + mist * 0.56 + 0.31 * afterglow));
  float path = q.y + q.x * 0.18 - 0.11 * (mist - 0.5);
  sky += vec3(0.17, 0.20, 0.32) * exp(-square(path * 26.0)) * square(mist);
  sky += vec3(0.51, 0.31, 0.15) * exp(-distance * 0.87);
  if (distance < 1.1) {
    vec2 local = q / radius;
    float relief = fbm(local * 4.0 + 5.4);
    float limb = sqrt(max(0.0, 1.0 - distance * distance));
    float light = smoothstep(-0.06, 0.09, -0.82 * local.x + 0.36 * local.y - 0.48 * limb);
    vec3 lunar = mix(vec3(0.105, 0.121, 0.206), vec3(1.12, 0.94, 0.68), light);
    lunar *= 0.81 + relief * 0.34;
    lunar += vec3(0.28, 0.15, 0.09) * (1.0 - smoothstep(0.0, 0.42, limb));
    sky = mix(sky, lunar, 1.0 - smoothstep(0.95, 1.02, distance));
  }
  return sky;
}

vec3 tidalDream(vec3 scene, vec2 p, float aspect) {
  float depth = ${j} - p.y;
  if (depth > 0.0) {
    float ripple = noise(p * vec2(29.0, 350.0) + uWaves.xy * 0.74);
    float wave = sin(p.x * 27.0 + p.y * 188.0 + uDream.w * 0.37);
    float refraction = mix(0.00032, 0.00165, uDream.x);
    p += vec2(wave, 2.4 * (ripple - 0.5)) * smoothstep(0.0, 0.075, depth) * refraction;
  }
  if (uDream.x > 0.001) {
    vec3 cosmos = spiralTide(p, aspect);
    // Broken remnants of wave crests catch the light without restoring the seam.
    cosmos += scene * smoothstep(0.0, 0.12, depth) * 0.28;
    return mix(scene, cosmos, uDream.x);
  }
  float veil = smoothstep(0.0, 0.012, depth) * uDream.y;
  return mix(scene, otherSky(p, aspect), veil * 0.90);
}
`;var Ft={transit:1,observer:2,abyss:4,roche:5,anchor:6,bell:8,lastlight:9,harvest:10,perihelion:12},Ut=[0,0,0,0];function en(e){let a=e.memory.wake,o=Ft[a?.kind];if(!o)return Ut;let t=1-.92*(e.dream?.strength??0),n=a.fade*t*(a.kind==="bell"?a.pulse??0:1);return[o,n,a.seed,a.age]}var on=`
uniform vec4 uAfter;
uniform vec4 uScar;

float hexRadius(vec2 p) {
  p = abs(p);
  return max(p.y,dot(p,vec2(.8660254,.5)));
}

vec3 newborn(vec2 q, float bloom) {
  float r = length(q);
  vec2 axes = abs(rotation(.19)*q);
  float spikes = exp(-min(axes.x,axes.y)*1490. - r*15.);
  float core = exp(-r*650.)*3. + .72*exp(-r*108.);
  return vec3(1.,.83,.58)*(core+spikes*.94) + vec3(.3,.58,.97)*bloom*exp(-r*11.);
}

vec3 lingeringSky(vec2 p, float aspect, float night) {
  float seed = uAfter.z, age = uAfter.w;
  if (uAfter.x == 12.) {
    float h = max(0.,p.y-.205);
    float wind = age * .012;
    float streak = fbm(vec2(p.x*3.+wind,h*23.+seed*17.));
    float dust = exp(-h*6.) * smoothstep(.16,.87,streak) * (.12+.85*uWorld.z+.33*uWorld.x);
    return vec3(.87,.172,.046)*dust*uAfter.y;
  }
  float air = uAfter.y * (night + uWorld.z*.23);
  if (air < .001) return vec3(0.);
  if (uAfter.x == 9.) {
    vec2 point = vec2((seed-.5)*.31*min(1.,aspect),.61);
    return air * newborn(p-point,.12) * (.8+.16*cos(age*.48));
  }
  if (uAfter.x == 5.) {
    // Sheared grains from the fractured moon. Gaps open between the
    // filaments while the fastest pieces pull ahead of the dust.
    float x = p.x;
    float axis = .21 + seed*.22;
    float orbit = .619 + .066*sin(age*.008) + sin(axis)*x - .23*x*x;
    float z = (p.y-orbit) / (.025+.024*exp(-age*.002));
    if (abs(z) > 3.) return vec3(0.);
    float d = x-age*.0027;
    float cloud = fbm(vec2(d*5.,z*4.));
    float thread = exp(-square((z-.46)*11.)) + .67*exp(-square((z+.25)*19.));
    float gap = smoothstep(.01,.11,abs(z-.12));
    float dust = exp(-z*z)*gap*(.11+.52*cloud*cloud);
    float rocks = pinpricks(vec2(d-.0014*age,p.y-orbit),142.)*exp(-z*z);
    vec3 copper = mix(vec3(.47,.66,.89),vec3(1.,.47,.16),.57+.37*sin(x*3.+age*.005));
    return air * (copper * (dust+.29*thread*cloud) + vec3(.96,.75,.52)*rocks);
  }
  if (uAfter.x == 2.) {
    vec2 eye = vec2(.18*sin(seed*27.+age*.011)*min(aspect,1.),.60+.095*sin(age*.014));
    float r = length(p-eye);
    float blink = pow(max(0.,cos(age*.21)),6.);
    return vec3(1.,.205,.049) * air * (.46+.54*blink) * (exp(-r*65.)*.54+exp(-r*620.));
  }
  if (uAfter.x == 1.) {
    // A distant, vanishing line of running lights on the old course.
    vec2 q = p-vec2((.5-fract(age*.004))*aspect,.32+.071*seed);
    float train = exp(-square(q.x*9.)) * exp(-square((q.y+.118*q.x)*638.));
    float lamp = pow(.5+.5*cos(q.x*209.),9.);
    return vec3(1.,.62,.28)*air*lamp*train*.84;
  }
  return vec3(0.);
}

vec3 lingeringSea(vec3 color, vec2 p, float aspect, float depth, float chop, float crest, float fleck) {
  float seed = uAfter.z, age = uAfter.w;
  if (uAfter.x == 8.) {
    float r = length(vec2(p.x, (depth-.061)*4.));
    float wake = exp(-r*3.)*max(0.,sin(103.*r-3.*age+chop));
    return color+vec3(.29,.56,.71)*wake*uAfter.y;
  }
  if (uAfter.x != 6. && uAfter.x != 4.) return color;
  float scale = min(1.,aspect);
  float x = p.x - (uAfter.x == 6. ? (.09+.07*seed)*scale*scale : 0.);
  vec2 q = vec2(x/scale + .014*chop,(depth-.048)*5.1);
  float r = length(q);
  float a = atan(q.y,q.x+.00001);
  float eddies = cos(3.*a + r*84. + age*.58);
  float turn = exp(-square(r*5.6));
  float churn = turn * smoothstep(.29,.93,eddies) * (.22+.71*fleck);
  float seam = 0.;
  if (uAfter.x == 6.) {
    float track = abs(q.x + depth*(1.24+seed) + .042*sin(depth*34.+age*.06));
    seam = exp(-square((track-.021-depth*.18)/(.014+.14*depth))) * smoothstep(.026,.081,depth);
  }
  float storm = uAfter.y*(1.-.59*uSkyFlow.x)*smoothstep(.001,.02,depth);
  vec3 foam = mix(vec3(.093,.27,.31),vec3(.41,.69,.72),uWorld.x);
  return color*(1.-.61*turn*storm)+storm*foam*(.59*churn+seam*(.075+.16*fleck+.35*crest));
}
`;function tn(e,a,o,t,n){let f=t.anomaly,s=t.memory.wake,c=f?.deep??0,l=s?.kind==="pelagos"?s.fade:0;if(c+l<.001)return;let u=t.seconds*(.38+.62*n),i=Math.min(a,o);e.save(),e.lineCap="round";for(let r=1;r<=126;r++){let h=(r*.618034%1)**3,d=u*(.044+.086*h)+r*.717,p=d-Math.floor(d),g=a*((r*.3817+Math.floor(d)*.137%1+1)%1)+i*(.019*Math.sin(5*p+r)+.035*p),v=o*(.792-p*.83),y=Math.max(.75,i*(85e-5+.0053*h));e.globalAlpha=Math.min(1,c+(r<35?l*.8:0))*M(0,.14,p)*(1-M(.9,1,p))*(.3+.52*h),e.strokeStyle="#cffff8",e.lineWidth=Math.max(.45,y*.18),e.beginPath(),e.arc(g,v,y,3.45,5.22),e.stroke(),e.strokeStyle="#093a4d",e.beginPath(),e.arc(g,v,y,.55,2.78),e.stroke()}e.restore()}function an(e,a,o,t){if(t.dark){if(e.save(),e.globalCompositeOperation="destination-out",e.globalAlpha=t.dark,t.kind==="lastlight"){let{fire:n}=zo(a,o),f=n.size*(6.2-4.8*t.coal),s=e.createRadialGradient(n.x,n.y,0,n.x,n.y,f);s.addColorStop(0,`rgba(0,0,0,${t.coal})`),s.addColorStop(.28,`rgba(0,0,0,${.05+.95*t.coal})`),s.addColorStop(1,"#000"),e.fillStyle=s}else e.fillStyle="#000";e.fillRect(0,0,a,o),e.restore()}}function nn(e,a,o,t,n){if(!e?.[3])return 1;let f=Math.abs((a-t*.5)/n-e[0]),s=Math.abs(1-o/n-e[1]),c=Math.max(s,.8660254*f+.5*s)/e[2];return 1-e[3]*(1-M(.97,1.07,c))}export{jt as a,ro as b,qo as c,z as d,$e as e,w as f,ke as g,zo as h,Eo as i,$o as j,Io as k,co as l,ot as m,ua as n,da as o,Ma as p,ka as q,Sa as r,qa as s,Ca as t,Aa as u,La as v,Wa as w,za as x,Ea as y,$t as z,Ga as A,Oa as B,ja as C,Va as D,Ya as E,Ae as F,Ka as G,en as H,on as I,tn as J,an as K,nn as L};
