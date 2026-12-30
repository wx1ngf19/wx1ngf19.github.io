import{a as Ao,b as fo,e as Po,i as Ro,j as Lo,l as Ze}from"./chunk-ZP5K67OM.js";import{d as ie,e as H,f as k,g as re,h as So,k as Co,l as qo}from"./chunk-HKUXMA7O.js";function Qt(e){let{arrival:a=0,peak:o=0,clearing:t=0,drip:n=0}=e.weatherStory??{},h=e.rain??0,s=e.dream?.kind==="rift"?1-e.dream.strength:1,p=Math.max(a,o,k(0,.06,h),t*n*.38)*s;if(p<.001)return[0,0,0,0];let r=k(.23,.69,e.coverage??0)*k(.53,.73,e.humidity??0),c=k(.001,.105,h),i=(.55*r+.45*c)*(1-.24*t),l=(e.climate?.[1]??.5)-.5,f=l*(1-k(.22,.92,i)),u=.075*Math.cos(e.gust?.[0]??0)-l*1.1,d=Math.max(t,(1-a)*o*.22),g=f+(u-f)*d;return[p,i,g,re(e,.5+g,.8)]}var co=.34;function Wo(e,a,o){let{wetness:t,rain:n}=e,h=Math.max(Math.max(0,(t-.2)*1.25)*(.35+n*.65),(e.weatherStory?.drip??0)*(.25+t*.75));if(h<.015)return null;let s=a*.43,p=Math.floor(o/2.5+s),r=k(0,.18,h-.83*qe(p*3+a));if(r<.01)return null;let c=(p-s)*2.5+.7;return{hit:c,weight:r,fall:1-(c-o)/.7}}var qe=e=>{let a=Math.sin(e*79.13+8.7)*12791.389;return a-Math.floor(a)};function zo(e,a){let o=k(1e-4,.009,a);if(o<.01||qe(e)>o*(.42+.52*k(0,.28,a)))return null;let t=.06+.86*qe(e+47);return{time:(e+.15+.7*qe(e+113))*co,slope:(.1+.78*qe(e+19))*(1-.87*t),distance:t,strength:o*(.62+.38*qe(e+61))}}var le=[29,-11],N=(e,a)=>[e[0]+a[0],e[1]+a[1]],Ge=e=>N(e,[0,2]),we=[-44,-38],Ae=[17,-38],xe=[-14,-66],K=N(xe,[0,-2]),De=N(K,le),Pe=[-48,we[1]+112/30-2],oe=[21,Ae[1]+112/31-2],$o=N(Pe,le),Oe=N(oe,le);function ge(e,a){return[K[0]+(oe[0]-K[0])*e+le[0]*a,K[1]+(oe[1]-K[1])*e+le[1]*a]}var de=.58,Q=.55,so=6/35,be=.12,eo=ge(de,Q),Fe=ge(de+so,Q),oo=ge(de+so,Q+be),Io=ge(de,Q+be),po=[eo[0],-80],to=[Fe[0],-80],io=[oo[0],-80+le[1]*be],Mt=[Io[0],io[1]],ao=N(po,[-1.2,-1.8]),no=N(to,[1.2,-1.8]),Go=N(io,[1.2,-1.8]),Do=N(Mt,[-1.2,-1.8]),D={foundation:[[-47,-1],[18,-1],[-16,-12.76],[49,-12.76],[49,-6.76],[18,5],[-47,5]],foundationTop:[[-47,-1],[18,-1],[49,-12.76],[-16,-12.76]],foundationFront:[[-47,-1],[18,-1],[18,5],[-47,5]],foundationSide:[[18,-1],[49,-12.76],[49,-6.76],[18,5]],bodySilhouette:[[-44,0],[17,0],[46,-11],N(Ae,le),N(xe,le),xe,we],facade:[we,Ae,[17,0],[-44,0]],side:[Ae,N(Ae,le),[46,-11],[17,0]],gable:[we,xe,Ae],roofLeft:[Pe,K,De,$o],roofRight:[K,De,Oe,oe],roofSilhouette:[Pe,K,De,Oe,oe],roofFrontEdge:[Pe,K,oe,Ge(oe),Ge(K),Ge(Pe)],roofSideEdge:[oe,Oe,Ge(Oe),Ge(oe)],ridge:[K,De],flashing:[ge(de-.04,Q-.04),ge(de+so+.04,Q-.04),ge(de+so+.04,Q+be+.04),ge(de-.04,Q+be+.04)],chimneyFoot:[eo,Fe,oo,Io],chimneySilhouette:[po,to,io,oo,Fe,eo],chimneyFront:[po,to,Fe,eo],chimneySide:[to,io,oo,Fe],chimneyCap:[ao,no,Go,Do],chimneyCapEdge:[ao,no,N(no,[0,2]),N(ao,[0,2])]},Oo=[[-47,5,0],[18,5,0],[49,-6.76,0],[-16,-6.76,0],...[[Pe,0],[K,0],[oe,0],[$o,-11],[De,-11],[Oe,-11],[ao,-11*Q],[no,-11*Q],[Do,-11*(Q+be)],[Go,-11*(Q+be)]].map(([e,a])=>[e[0],a,a-e[1]])];function Eo(e,a,o,t,n){let h=[e-t,a-n+t*11/29],s=[h[0]+o,h[1]],p=[e,a-n],r=[e+o,a-n],c=N(h,[0,n]),i=N(s,[0,n]);return{top:[p,r,s,h],front:[h,s,i,c],side:[r,s,i,N(r,[0,n])],contact:[c,i]}}var _e={upper:Eo(-8,5,20,4,5),lower:Eo(-12,5+44/29,20,5,1.3)};function uo(e,a,o,t,n){let h=.61*Math.sin(o*.67+a)+.24*Math.sin(o*1.13+a*.7);return e*(.015*n+.012*h)*t}function kt(){let t=[[0,.82],[.035,.808],[.07,.818],[.11,.812],[.155,.821],[.2,.815],[.245,.824],[.285,.836],[.325,.856],[.355,.886],[.39,.914],[.425,.936],[.465,.96],[.505,.983],[.535,1]].map(([r,c])=>[r*1440,c*1e3]),n=r=>{let c=Math.max(0,r);for(let i=1;i<t.length;i+=1){if(c>t[i][0])continue;let[l,f]=t[i-1],[u,d]=t[i];return f+(d-f)*(c-l)/(u-l)}return 1e3},h={x:1440*.245,y:1e3*.934,size:Math.max(14,Math.min(29,1440*.045,1e3*.033))},p=[[-.016,.235,.42,2.9,!0],[.018,.27,.46,4.4,!0],[.045,.205,.37,5.7,!0],[.073,.228,.36,1.4,!0],[.099,.178,.3,3.3,!0],[.126,.16,.27,6.8,!0],[.153,.136,.23,2.2,!0],[.179,.113,.19,5.1,!0],[-.008,.39,.7,.7,!1],[.027,.33,.59,2.6,!1],[.063,.275,.48,4.1,!1],[.096,.215,.37,6.3,!1],[.127,.168,.29,1.9,!1],[.152,.127,.22,3.8,!1]].map(([r,c,i,l,f],u)=>{let d=r*1440,g=Math.min(1e3*c,1440*i);return{x:d,base:n(d)+1e3*(f?.013:.034)+u%3*2,height:g,phase:l,distant:f}}).sort((r,c)=>r.base-c.base);return{width:1440,height:1e3,points:t,groundAt:n,fire:h,trees:p}}var Z=kt();function Re(e,a){let o=Math.max(0,Math.min(e/1440,a/1e3));return{x:0,y:a-1e3*o,scale:o}}var Ue;function Fo(e,a){if(Ue?.width===e&&Ue?.height===a)return Ue;let o=Re(e,a),t=(s,p)=>[o.x+s*o.scale,o.y+p*o.scale],[n,h]=t(Z.fire.x,Z.fire.y);return Ue={width:e,height:a,frame:o,points:Z.points.map(([s,p])=>t(s,p)),groundAt:s=>o.scale>0?o.y+Z.groundAt((s-o.x)/o.scale)*o.scale:a,fire:{x:n,y:h,size:Z.fire.size*o.scale},trees:Z.trees.map(s=>({...s,x:o.x+s.x*o.scale,base:o.y+s.base*o.scale,height:s.height*o.scale}))},Ue}var Le=(e,a=0,o=1)=>Math.max(a,Math.min(o,e)),Tt=(e,a,o)=>{let t=Le((o-e)/(a-e));return t*t*(3-2*t)};function _o(e,a,o=1){let t=(1-Le(e.coverage??0)*.88)*(1-Le(e.fog??0)*.85),n=[];function h(r,c,i,l){if(!Number.isFinite(i)||i<=0||l<.001)return;let f=Le((c-.5)*1.8,-.95,.95),u=1/Math.max(.18,Math.tan(i)),d=r==="sun"?e.solarView:null,g=d?Math.max(.001,Math.hypot(d[0],d[1])):1;n.push({kind:r,position:c,length:u,directional:!!d,dx:d?-d[0]/g*u:-f*u,dy:d?d[1]/g*.23*u:Math.sqrt(1-f*f)*.23*u,alpha:l*t*Tt(.01,.16,i)})}let s=1-Le(e.eclipse?.obscuration??0);h("sun",e.sun?.[0],e.sun?.[2],.2*(e.daylight??0)*s*(e.sunThrough??1));let p=.5-.5*Math.cos(e.moon?.[2]??0);if(h("moon",e.moon?.[0],e.moon?.[3],.065*(e.night??0)*p*(e.moonThrough??1)),e.anomaly?.kind==="roche"){let{position:r,stress:c,light:i,gaze:l}=e.anomaly;h("roche",r,.59,.31*i*c+.22*l[1])}if(e.anomaly?.kind==="perihelion"){let{position:r,pose:c,size:i,light:l}=e.anomaly;h("stellar",r,Math.max(0,c[1]-.17),.37*l*i)}return(e.fire??0)>.001&&n.push({kind:"fire",x:a.x,y:a.y,height:a.size*1.35*o,radius:a.size*7.5,alpha:.2*e.fire,maxLength:a.size*7}),n}function Uo(e,a,o){if(e.kind==="fire"||e.directional)return e;let t=Le((a/o-e.position)*1.8,-.95,.95);return{...e,dx:t*e.length,dy:Math.sqrt(1-t*t)*.23*e.length}}function jo([e,a,o],t){if(t.kind!=="fire")return[e+o*t.dx,a+o*t.dy];let n=Math.min(o,t.height*.93)/t.height,h=n/(1-n),s=(e-t.x)*h,p=(a-t.y)*h,r=Math.min(1,t.maxLength/Math.max(1,Math.hypot(s,p)));return[e+s*r,a+p*r]}function Xo(e){let a=e.slice().sort((n,h)=>n[0]-h[0]||n[1]-h[1]),o=(n,h,s)=>(h[0]-n[0])*(s[1]-n[1])-(h[1]-n[1])*(s[0]-n[0]),t=n=>{let h=[];for(let s of n){for(;h.length>=2&&o(h.at(-2),h.at(-1),s)<=0;)h.pop();h.push(s)}return h.slice(0,-1)};return[...t(a),...t(a.slice().reverse())]}var je=Math.PI*2,Ho=e=>Math.max(0,Math.min(1,e)),me=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o);function Ne(e,a,o){let t=me(e,a,o.daylight).map((h,s)=>h+[9,15,19][s]*o.moonlight*(1-o.daylight)),n=o.fog*.25;return`rgb(${me(t,o.skyTint,n).map(Math.round).join(",")})`}function Xe(e,a,o){e.beginPath(),a.forEach(([t,n],h)=>h?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),o&&(e.fillStyle=o,e.fill())}var No;function St(e){let a=Lo();a.width=194,a.height=50;let o=a.getContext("2d"),t=o.createImageData(a.width,a.height);for(let n=0;n<a.width;n++){let h=(e.groundAt(4*n)-800)/4;for(let s=Math.floor(h);s<a.height;s++){let p=4*(n+s*a.width),r=Co(.069*n,.25*s-.14*h),c=k(.24,.64,r+.13*Math.exp((h-s)*.4));t.data.set([219,230,232,Math.round(255*c)],p)}}return o.putImageData(t,0,0),a}function Bo(e,a,o,t){let n=o.wetness??0,h=o.snowpack??0,s=(o.dew??0)*(1-n*.75);if(n<.015&&s<.015&&h<.015)return;let{width:p,height:r}=a;if(e.save(),Xe(e,[...a.points,[0,r]]),e.clip(),e.fillStyle=`rgba(7, 23, 26, ${n*.12})`,e.fillRect(0,r*.8,p*.54,r*.2),h>.015){let i=Ne([38,54,65],[188,207,212],o),l=e.createLinearGradient(0,815,0,r);l.addColorStop(0,i),l.addColorStop(1,Ne([25,37,48],[145,166,173],o)),e.globalAlpha=.48*h,e.fillStyle=l,e.fillRect(0,800,775,200),No??(No=St(a)),e.globalAlpha=h*(.04+o.daylight*.39+o.moonlight*.07),e.drawImage(No,0,800,776,200)}let c=n**1.23*(1-h)*.58;if(c>.008)for(let[i,l,f,u]of[[.191,.969,31,.4],[.32,.987,19,2.1],[.404,.978,26,4.7]]){let d=p*i,g=r*l,m=f*(.44+.56*n),y=1.15+m*.113;e.globalAlpha=c;let b=e.createLinearGradient(d-m,g,d+m,g);for(let v=0;v<5;++v){let S=v*.25,C=o.cloudForm?qo((d+(S-.5)*2*m)*o.windScale,.32+.09*Math.sin(u)+.004*Math.sin(t+v),o.aspect,o):o.coverage,R=me([54,91,110],o.skyTint,.27+.54*C);b.addColorStop(S,Ne([13,28,36],me(R,[227,148,85],o.twilight*.66),o))}e.fillStyle=b,e.beginPath();for(let v=0;v<32;v++){let S=v*je/32,C=.87+.13*Math.sin(5*S+u)+.16*Math.cos(9*S+u*3),R=Math.cos(S)*C*m;e.lineTo(d+R,g+Math.sin(S)*C*y-R*.035)}e.closePath(),e.save(),e.clip(),e.globalAlpha*=.68,e.fillRect(d-m*1.3,g-y*1.4,m*2.6,y*2.8),e.globalAlpha=c,e.fillStyle=`rgba(195, 220, 218, ${.045+o.daylight*.21+o.moonlight*.22+o.lightning*.42})`;for(let v=0;v<3;v+=1){let S=Math.sin(t*(.47+v*.08)+u+v*1.2)*2;e.beginPath(),e.ellipse(d+(v-1)*m*.31+S,g+S*.71,m*.32,.52,-.04,0,je),e.fill()}e.lineWidth=.6;let M=a.fire,T=o.fire*Ho(1-Math.hypot(d-M.x,g-M.y)/(M.size*6))**2;if(T>.01&&(e.strokeStyle=`rgba(244, 164, 88, ${T*.4})`,e.beginPath(),e.moveTo(d-m*.25,g+Math.sin(t*3.1+u)*.35),e.lineTo(d+m*.35,g+.2),e.stroke()),o.rain>.04){let v=((t*.54+u)%1+1)%1;e.strokeStyle=`rgba(184, 212, 211, ${(1-v)*o.rain*.27})`,e.beginPath(),e.ellipse(d+Math.sin(u)*m*.35,g,1+v*m*.65,.3+v*y,0,0,je),e.stroke()}e.restore()}if(s>.015){let i=s*(.025+o.daylight*.19+o.moonlight*.05);e.globalAlpha=1,e.fillStyle=`rgba(188, 218, 207, ${i})`;for(let l=0;l<28;l+=1){let f=p*(.022+l*.61803398875%1*.4),u=a.groundAt(f)+13,d=u+l*.41421356237%1*Math.max(0,r-u-5);e.beginPath(),e.ellipse(f,d,.65+l%3*.16,.35,-.3,0,je),e.fill()}}e.restore()}function Vo(e,a,o){let t=o.wetness??0,n=(o.dew??0)*(1-t*.6),h=o.frost??0,s=Ho(o.weatherStory?.drip??0);if(t<.025&&n<.025&&h<.025&&s<.025&&o.snowpack<.015)return;if(e.save(),o.snowpack>.015){e.globalAlpha=.86*o.snowpack;let r=e.createLinearGradient(0,-75,3,-35);r.addColorStop(0,Ne([48,62,74],[226,232,230],o)),r.addColorStop(1,Ne([21,38,47],[153,177,183],o)),Xe(e,a.roofSilhouette,r)}e.globalAlpha=t,Xe(e,a.roofSilhouette,"rgba(5, 22, 29, .15)");for(let[r,c]of[[a.roofLeft,-1],[a.roofRight,1]]){e.save(),Xe(e,r),e.clip();let i=e.createLinearGradient(0,-78,c*19,-42),l=.05+.14*o.daylight+.12*o.moonlight+.45*o.lightning;i.addColorStop(0,"rgba(173,205,217,0)"),i.addColorStop(.39,`rgba(173,205,217,${l})`),i.addColorStop(1,"rgba(173,205,217,0)"),e.fillStyle=i,e.fillRect(-50,-81,104,49),e.restore()}e.globalAlpha=1;for(let r=0;r<3;r+=1){let c=Wo(o,r,o.seconds);if(!c||c.fall>1)continue;let{fall:i,weight:l}=c,f=r===0?a.roofLeft[0]:r===1?a.roofRight[2]:me(a.roofRight[3],a.roofRight[2],.58),u=r?5-(f[0]-18)*11.76/31:5,d=f[1]+1+i*i*Math.max(8,u-f[1]-1);e.strokeStyle=`rgba(182, 216, 214, ${l*o.motion*(.15+o.daylight*.34+o.moonlight*.25)*(1-i*i)})`,e.lineWidth=.48,e.beginPath(),e.moveTo(f[0]+Math.min(r,1)*.7,d),e.lineTo(f[0]+Math.min(r,1)*.7,Math.min(u,d+.9+i*1.3)),e.stroke()}e.globalAlpha=1;let p=.035+o.daylight*.34+o.moonlight*.13;for(let[r,c]of[[a.roofLeft,-1],[a.roofRight,1]]){e.save(),Xe(e,r),e.clip();for(let i=0;i<18;i+=1){let l=.05+i*.61803398875%1*.9,f=.21+i*.41421356237%1*.73,u=me(a.ridge[0],a.ridge[1],l),d=me(r[c<0?0:3],r[c<0?3:2],l),g=me(u,d,f);if(h>.025){e.strokeStyle=`rgba(203, 222, 216, ${h*p*(.5+i%3*.15)})`,e.lineWidth=.48+i%3*.13;let m=.65+i%4*.43;e.beginPath(),e.moveTo(g[0]-m,g[1]+m*.38),e.lineTo(g[0]+m,g[1]-m*.38),e.moveTo(g[0]-.3,g[1]-m*.46),e.lineTo(g[0]+.3,g[1]+m*.46),e.stroke()}n>.025&&i%3===0&&(e.fillStyle=`rgba(189, 217, 208, ${n*p*.53})`,e.beginPath(),e.ellipse(g[0],g[1],.48,.22,-.35,0,je),e.fill())}e.restore()}e.restore()}var We=Math.PI*2,He=e=>Math.max(0,Math.min(1,e)),ee=(e,a,o)=>{let t=He((o-e)/(a-e));return t*t*(3-2*t)},he=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o),ye=e=>`rgb(${e.map(a=>Math.round(Math.max(0,Math.min(255,a)))).join(",")})`;function ve(e,a){let o=Math.imul(e^a,73244475);return o=Math.imul(o^o>>>16,73244475),((o^o>>>16)>>>0)/4294967296}function Jo(e,a,o){let{season:t,seconds:n,daylight:h}=a,p=ee(.16,.29,t)*(1-ee(.53,.76,t));if(p<.005)return;e.save(),e.translate(39,-42.5);let r=e.globalAlpha;e.globalAlpha*=p,e.fillStyle=ye(he([11,19,22],[64,55,44],h)),e.beginPath(),e.moveTo(-4.5,.8),e.bezierCurveTo(-4,5.6,4.7,4,4.6,-1.9),e.fill(),e.fillStyle=ye(he([29,34,34],[155,129,81],h));for(let f=0;f<8;f++){let u=(ve(f,541)-.5)*6.3;e.beginPath(),e.ellipse(u,.8-u*.29+.66*Math.sin(f),1.52,.25,-.36+.4*Math.cos(f),0,We),e.fill()}let c=Math.floor(n/53),i=n-c*53-6-19*ve(c,121),l=p*h*(1-ee(.005,.09,a.rain))*(1-ee(.65,.9,a.wind));if(o>.5&&i>0&&i<13&&l>.04&&ve(c,209)>.33){let f=1-ee(0,4.7,i)+ee(8.4,13,i),u=ee(0,.14,f),d=3+f*185,g=-.4-65*f+11*Math.sin(f*5.8)+.31*Math.sin(i*4.5);if(e.translate(d,g),e.scale(i<7.9?-1:1,1),e.globalAlpha=r*l*(1-ee(.63,1,f))*.82,e.fillStyle="#243437",e.beginPath(),e.ellipse(0,0,2.9,1.27,-.13,0,We),e.moveTo(3.6,-.78),e.arc(2.1,-.78,1.14,0,We),e.moveTo(-1,0),e.lineTo(-5,1.6),e.lineTo(-4,.2),e.fill(),u>.01){let m=Math.sin(i*24)*4.8*u;e.beginPath(),e.moveTo(-1,.3),e.quadraticCurveTo(-2,m,-5.6,m*1.27),e.quadraticCurveTo(.7,m,1.2,0),e.fill()}i<5.6&&t<.36&&(e.fillStyle="#b9a06b",e.beginPath(),e.ellipse(4,-.45,2.3,.24,.71,0,We),e.fill())}e.restore()}function Ko(e){let a=e.seconds??0,o=a/320,t=Math.floor(o+.5),n=o-t,h=-.035+ve(t,42119)*.115,s=h+.045+ve(t,93713)*.065,p=e.dream?.kind==="afternoon"?ee(.805,.91,e.dream.progress):1,r=He(e.houseLight??0)*He(e.night??0)*p,c=e.dream?.kind==="ocean"?e.dream.strength:0,i=r*Math.max(c,1-ee(h,h+.035,n)),l=r*(1-ee(s,s+.045,n))*(.28+ve(t,38213)*.22),f=Math.sin(a*.051+ve(t,75133)*We)*(.2+He(e.wind??0)*.33),u=Math.sin(a*.029+ve(t,19139)*We);return{front:i,side:l,entry:Math.max(i*.8,l*.22),glow:Math.max(i,l*.48),curtain:f,lamp:u,nightIndex:t}}function Yo(e,a,o){e.beginPath(),a.forEach(([t,n],h)=>h?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.fillStyle=o,e.fill()}function Qo(e,a,o,t){let n=He(a.daylight??0),h=he([9,21,26],[44,67,69],n);e.save(),e.beginPath(),e.rect(-34.5,-29.5,21,19),e.clip(),e.fillStyle=ye(h),e.fillRect(-34.5,-29.5,21,19);for(let i=0;i<4;i+=1){let l=i%2?-24:-34.5,f=i>1?-20:-29.5,u=.73+(i%2?o.lamp:-o.lamp)*.11+(i>1?.06:0),d=o.front*u,g=e.createLinearGradient(l,f,l+10.5,f+9.5);g.addColorStop(0,ye(he(h,[249,206,134],d))),g.addColorStop(1,ye(he(h,[225,155,70],d*.88))),e.fillStyle=g,e.fillRect(l,f,10.5,9.5)}e.fillStyle=ye(he([13,25,27],[92,101,86],n)),e.globalAlpha=.72;for(let i of[-1,1]){let l=i<0?-34.5:-13.5,f=-i;e.beginPath(),e.moveTo(l,-29.5),e.lineTo(l+f*3.1,-29.5),e.bezierCurveTo(l+f*(2.7+o.curtain),-24,l+f*(1.8+o.curtain*.8),-18,l+f*2.7,-10.5),e.lineTo(l,-10.5),e.closePath(),e.fill()}e.globalAlpha=1,e.strokeStyle=`rgba(177,204,195,${n*.25*(1-o.front)})`,e.lineWidth=2.3,e.beginPath(),e.moveTo(-34,-25),e.lineTo(-17,-30),e.moveTo(-33,-14),e.lineTo(-14,-22),e.stroke(),e.restore();let s=[[27,-32],[40,-36.93],[40,-19.93],[27,-15]],p=[[28.5,-31.1],[38.5,-34.89],[38.5,-21.69],[28.5,-17.9]];Yo(e,s,t);let r=he([7,18,23],[34,56,59],n),c=e.createLinearGradient(29,-30,38,-21);c.addColorStop(0,ye(he(r,[228,176,96],o.side))),c.addColorStop(1,ye(he(r,[203,132,62],o.side*.8))),Yo(e,p,c),e.strokeStyle=t,e.lineWidth=1,e.beginPath(),e.moveTo(33.5,-33),e.lineTo(33.5,-19.8),e.stroke()}var Me=Math.PI*2,Ee=e=>Math.max(0,Math.min(1,e)),ke=(e,a,o)=>e.map((t,n)=>t+(a[n]-t)*o);function ze(e,a,o){let t=ke(e,a,o.daylight);t=t.map((h,s)=>h+[5,9,11][s]*o.moonlight*(1-o.daylight));let n=o.fog*.25;return`rgb(${ke(t,o.skyTint,n).map(Math.round).join(",")})`}function ro(e,a,o){e.beginPath(),a.forEach(([t,n],h)=>h?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.fillStyle=o,e.fill()}var Ct=[{at:.315,radius:20,height:15,setback:13,phase:1.4,section:[[-1,0],[-.89,.38],[-.48,.96],[-.16,1],[.57,.74],[.86,.47],[1,0]]},{at:.349,radius:15,height:11.5,setback:14,phase:3.1,section:[[-1,0],[-.81,.49],[-.26,.82],[.32,1],[.68,.9],[.91,.42],[1,0]]},{at:.373,radius:11,height:8.5,setback:56,phase:5.2,section:[[-1,0],[-.9,.63],[-.55,1],[.04,.92],[.46,.6],[.85,.41],[1,0]]}];function go(e,a){return Ct.map(o=>{let t=e.width*o.at,n=o.radius*1.5,h=Math.min(e.groundAt(t-n),e.groundAt(t+n));for(let[c,i]of e.points)Math.abs(t-c)<n&&(h=Math.min(h,i));let s=h-o.setback,p=s-.9-Ee(a??.5)*54,r=1+(p-s)/o.height;return{...o,x:t,base:s,water:p,freeboard:r,exposure:k(-.13,.34,r)}})}function qt(e,a,o,t,n,h,s){let p=(a+o)/2,r=(o-a)/2,c=e.globalAlpha,i=.12+.84*h.daylight+.23*h.moonlight;e.save(),e.fillStyle="#031b23";for(let l=0;l<6;l++){let f=l/6,u=Math.sin(s+7.8*f),d=r*(1-f*.63+.1*u),g=t+f*n*.61;e.globalAlpha=c*.49*(1-f)**1.6,e.beginPath(),e.ellipse(p+f*u*r*.48,g,d,.64+n*.04,.016*u,0,Me),e.fill()}e.strokeStyle="#c1e5df";for(let l=0;l<3;l++){let f=((s/Me+l/3)%1+1)%1,u=t+f*r*.29;e.globalAlpha=c*i*Math.sin(f*Math.PI)*(.48-f*.31),e.lineWidth=.54+.3*(1-f);let d=l===1?-1:1;e.beginPath(),e.moveTo(p-d*r*(1+.46*f),u-.9),e.quadraticCurveTo(p-d*r,u+.4,p-d*r*(.26+.24*f),u+.6),e.stroke()}e.restore()}function Zo(e,a,o,t={}){if(o.tide>.32)return;let{width:n=a.width,height:h=a.height,frame:s,coast:p,motion:r=1}=t,c=p?.scale??1,i=(s?.scale??1)*c,l=(p?.x??0)+(s?.x??0)*c,f=(p?.y??0)+(s?.y??0)*c;for(let u of go(a,o.tide)){let{x:d,base:g,height:m,freeboard:y,exposure:b}=u,M=Ze(o,l+d*i,f+u.water*i,n,h,r),T=M.height*m*.38,v=Math.min(g-.7,u.water-T*(T>0?1:k(-.18,.22,y))),S=v-(g-m);if(S<=0&&b<=0)continue;let C=o.seconds,R=S>0?Pt(e,u,v,S,o,C*r+M.height):null;b>0&&At(e,u,M,v,R,o,r)}}function At(e,a,o,t,n,h,s){let{x:p,base:r,radius:c,height:i,phase:l,exposure:f}=a,{energy:u,crest:d,surge:g}=o,m=((o.phase-.82)%Me+Me)%Me,y=Math.sin(o.cross-m*1.64),b=k(.18,.79,u)*(1-k(.56,1.38,m))*k(0,.13,m)*(.77+.23*y)*s,M=.68*d+.52*g+b*.28;if(M<.004)return;let T=h.daylight*(1-.24*(h.coverage??0)),v=h.moonlight,S=h.seaGlow||0,C=.1+.8*T+.24*v+.21*S,R=ke([178,216,222],[245,246,227],T*.77+.23*(h.twilight||0)),L="rgb("+ke(R,[81,234,250],S).map(Math.round).join(",")+")",A=e.globalAlpha*f*C*(1-.53*h.fog),P=Math.max(t,r-i),O=o.wind*Math.cos(h.gust?.[0]??0),$=p+c*a.section.find(([,I])=>I===1)[0],[E,G]=n||[$,$],W=G-(G-E)*.14,U=h.seconds*s;e.save(),e.strokeStyle=e.fillStyle=L,e.lineCap="round";for(let I=0;I<14;I++){let Y=(I+.5)/14,F=Math.sin(I*3.74+U*2.65+l),j=E+(G-E)*Y,B=P+g*(2.3+1.6*Math.sin(Y*Math.PI))+F*.68;e.globalAlpha=A*Ee(M)*(.31+.25*F),e.beginPath(),e.ellipse(j,B,c*(.08+.044*F),.48+.49*g,F*.15,0,Me),e.fill()}for(let I=0;I<21;I++){let Y=I*4.39+l,F=I%2?-1:1,j=.5+.5*Math.sin(Y*2.4),V=(F<0?E:G)+F*c*(j*.29+g*.28-.12)+1.36*Math.sin(Y+U*2.4),J=P+j*(1.5+g*c*.28)+.73*Math.cos(Y*5+U*2.64),X=c*(.04+.23*(.5+.5*Math.cos(Y)));e.globalAlpha=A*Ee(M)*(.85-j*.54),e.lineWidth=.46+(1-j)*.82,e.beginPath(),e.moveTo(V,J),e.quadraticCurveTo(V-F*X*.46,J+1,V-F*X,J+.6),e.stroke()}if(b>.001){let I=Math.sin(Math.PI*Ee(m/1.12))*i*u*.72*s,Y=I*(.45*O+.29*Math.sin(o.cross));e.globalAlpha=A*b*.66,e.beginPath(),e.moveTo(W-c*.51,P+.4),e.quadraticCurveTo(W,P-.12*I,W-.24*c,P-I*.76),e.quadraticCurveTo(W,P-I*.4,W+Y,P-I),e.bezierCurveTo(W+.15*c,P-I*.34,G+1,P-.9,G+c*.32,P+.7),e.quadraticCurveTo(W,P+1.7,W-c*.51,P+.4),e.fill();for(let F=0;F<58;F++){let j=2.39996*F+l+y*1.71,B=.5+.5*Math.sin(j),V=Math.sin(j*5.34),J=(.5+.5*Math.cos(j*3.31))*(.72-.48*B),X=(m-J)/(.42+.57*B);if(X<=0||X>=1)continue;let ae=4*X*(1-X),ne=i*u*(.19+B**2.7*.81)*s,se=c*(.65*V+.39*O)*X,ko=W+c*.28*Math.cos(j)+se,To=P-ne*ae+V*.68,bt=(.67+.83*(.5+.5*Math.sin(j*9)))*(1-X*.49);e.globalAlpha=A*b*Math.min(1,ae*3)*(.61+.38*B),e.lineWidth=bt*1.22,e.beginPath(),e.moveTo(ko,To),e.lineTo(ko-.11*se,To+(1-X*2)*ne*(.09+.24*(1-B))),e.stroke()}}e.restore()}function Pt(e,a,o,t,n,h){let{x:s,base:p,radius:r,height:c,phase:i,section:l}=a,f=l.map(([v,S])=>[s+r*v,p-c*S]),u=[];for(let v=1;v<f.length;v++){let[S,C]=f[v-1],[R,L]=f[v];C>o!=L>o&&u.push(S+(R-S)*(o-C)/(L-C))}if(u.length!==2)return;let[d,g]=u;e.save(),e.globalAlpha*=Ee(t/1.55),qt(e,d,g,o,t,n,i+h*1.31),e.beginPath(),e.rect(s-r,p-c,r*2,t),e.clip();let m=n.solarView?.[0]??0,y=[s+r*.11*Math.cos(i),p-c*.57],b=[s-r*.34,p];ro(e,f,ze([6,16,21],[43,60,63],n)),e.clip(),ro(e,[f[0],f[1],f[2],y,b],ze([9,22,28],ke([90,98,93],[50,70,74],.5+m*.5),n)),ro(e,[y,f[4],f[5],f[6],b],ze([10,21,28],ke([48,65,67],[94,102,95],.5+m*.5),n)),ro(e,[f[1],f[2],f[3],f[4],y],ze([14,29,37],ke([105,118,114],n.skyLight?.color??n.skyTint,(n.skyLight?.amount??0)*.65),n));let M=e.createLinearGradient(s,o-c*.42,s,o);M.addColorStop(0,"#07212a00"),M.addColorStop(.8,"#04171f98"),M.addColorStop(1,"#03141adb"),e.fillStyle=M,e.fillRect(s-r,o-c*.42,r*2,c*.42);let T=Ee((t/c-.5)/.28);if(T>.01){let v=[[-.37,-.64],[-.12,-.77],[.08,-.53],[.36,-.65],[.5,-.45]];e.globalAlpha*=T*(.32+n.daylight*.28+n.moonlight*.1),e.strokeStyle=ze([38,53,53],[162,164,135],n),e.lineWidth=.55,e.beginPath();for(let[S,C]of v)e.lineTo(s+S*r,p+C*c);e.stroke(),e.fillStyle=ze([45,60,58],[180,178,146],n);for(let[S,C]of v)e.beginPath(),e.ellipse(s+S*r,p+C*c,.62,.32,-.24,0,Me),e.fill()}return e.restore(),u}var Ve=Math.PI*2,Be=(e,a,o)=>e+(a-e)*o;function fe(e,a,o){let t=Math.max(0,Math.min(1,(o-e)/(a-e)));return t*t*(3-2*t)}function wo(e,a){let o=fe(.48,.8,a.progress),t=e.x-19*e.scale,n=e.y-15*e.scale;return{paneX:t,paneY:n,fold:o,x:Be(e.x+67+a.seed*16,t,o),y:e.y+45-o*12,radius:125-114*o}}function Ye(e,a,o,t,n,h=1){e.save(),e.translate(a,o),e.scale(1,h),e.globalAlpha*=n;let s=e.createRadialGradient(0,0,0,0,0,t);s.addColorStop(0,"#ffed92"),s.addColorStop(.38,"rgba(255,191,65,.66)"),s.addColorStop(1,"rgba(237,115,19,0)"),e.fillStyle=s,e.fillRect(-t,-t,t*2,t*2),e.restore()}function xo(e,a,o){let{x:t,y:n,radius:h,fold:s}=wo(a,o),p=o.strength*(1-fe(.7,.8,o.progress));if(!(p<.001)){e.save(),e.globalAlpha*=p,e.globalCompositeOperation="screen",Ye(e,t,n,h*1.25,.36,.31);for(let r=0;r<9;r++){let c=Math.sin(r*2.4+.3)*h*.59,i=Math.cos(r*1.7)*h*.075-c*.04,l=Math.sin(o.age*.4+r)*3;Ye(e,t+c+l,n+i,h*(.22+r%4*.06),.28,.23)}e.globalCompositeOperation="source-over";for(let r=0;r<87;r++){let c=a.x-45+r*2.65+6*Math.sin(r*2.6),i=a.y+20+r*.618034%1*50+Math.cos(r*3.71)*4,l=Math.hypot(c-t,(i-n)*3.6)/h;if(l>=1)continue;let f=Math.sin(o.age*1.5-c*.03)*1.8,u=3+(r*.73205%1)**2*11,d=c+f+Math.cos(r*4.2)*4;e.globalAlpha=p*(1-fe(.21,1,l))*(1-s),e.fillStyle=r%4?"#575b2d":"#848849",e.beginPath(),e.moveTo(c-1,i),e.quadraticCurveTo(c-1,i-u*.6,d,i-u),e.quadraticCurveTo(c+1,i-u*.45,c+1,i),e.quadraticCurveTo(c+2,i-u*.5,c+f+5,i-u*.54),e.lineTo(c+2,i),e.fill(),e.lineWidth=.85,e.strokeStyle=r%3?"#eee98d":"#c4c76a",e.beginPath(),e.moveTo(c,i-u*.28),e.quadraticCurveTo(c,i-u*.65,d,i-u),e.stroke(),u>9&&r%2===0&&(e.fillStyle="#fff0af",e.beginPath(),e.ellipse(d,i-u,1,2.45,(d-c)*.13,0,Ve),e.fill())}e.restore()}}function Rt(e,a,o,t,n){e.save(),e.translate(a,o),e.rotate(Math.sin(t*.72)*.39),Ye(e,0,0,19,.52-n*.28);let h=.61+Math.sin(t*15.2+Math.sin(t*2))*.39;if(n>.01){e.save(),e.globalAlpha*=n;for(let s of[-1,1])e.save(),e.scale(s*(.18+.82*h),1),e.fillStyle="#fff9d7",e.beginPath(),e.moveTo(0,1),e.bezierCurveTo(1,-6,11,-12,10,-6),e.quadraticCurveTo(9.5,-.5,5,0),e.bezierCurveTo(10,3,4,8,0,2),e.fill(),e.restore();e.restore()}e.fillStyle="#fff8bd",e.beginPath(),e.ellipse(0,0,2-1.3*n,2.1+n,0,0,Ve),e.fill(),e.restore()}function et(e,a,o){if(o.strength<.001||o.progress>=.91)return;let{x:t,y:n,radius:h,fold:s,paneX:p,paneY:r}=wo(a,o),{progress:c,age:i,seed:l,strength:f}=o;e.save(),e.globalCompositeOperation="screen",e.globalAlpha*=f,Ye(e,t,n-27,h*.88,.16*(1-s),.67);for(let b=0;b<36;b++){let M=b*2.4+l*Ve,T=(i*(.031+b%3*.012)+b*.618034)%1,v=fe(.58+b%6*.02,.85,c),S=t+h*.73*Math.cos(M)+Math.sin(i*.45+M)*8,C=n-T*(43+b%8*6),R=Math.sin(T*Math.PI)*(.59+.35*Math.sin(i*1.2+b));e.globalAlpha=R*f*(1-fe(.78,.86,c)),e.fillStyle="#ffe794",e.beginPath(),e.arc(Be(S,p,v),Be(C,r,v)-Math.sin(v*Math.PI)*15,.55+b%4*.25,0,Ve),e.fill()}let u=i*.6+l*Ve,d=fe(.62,.84,c),g=Math.sin(u)*h*.83,m=38+20*Math.sin(u*1.65)+5*Math.cos(i*1.8),y=(1-fe(.45,.77,Math.abs(g)/h))*(1-d);e.globalAlpha=f*(1-fe(.84,.91,c)),Rt(e,Be(t+g,p,d),Be(n-m,r,d)-Math.sin(d*Math.PI)*31,i,y),Ye(e,p,r,31,fe(.74,.84,c)*.65),e.restore()}var tt=[],ot=935773,Te=()=>(ot=Math.imul(ot,1664525)+1013904223>>>0)/4294967296;for(let e=0;e<Ao;e++)for(let a=0;a<fo;a++)for(let o=0;o<5;o++){let t=298+(e+Te())*13.9,n=11+a*12+Te()*10,h=1.3*Math.sin(t*.231)+n;Math.abs(t-435)<18||tt.push({x:t,y:h,height:5+10*Te(),phase:Te()*6.28,cell:e*fo+a,threshold:.0013+.114*Te()**2,lean:Te()-.5,tone:Math.floor(4*Te())})}function at(e,a,o,t){if(!o.coast)return;let{a:n,b:h,t:s}=o.coast,p=o.seconds,r=o.daylight+.35*o.moonlight,c=e.globalAlpha*(.18+.82*r)*(1-.61*o.fog),i=["#a6b6e2","#e4ddae","#fff5db","#f3ae88"];e.save(),e.lineCap="round";for(let{x:l,y:f,height:u,phase:d,cell:g,threshold:m,lean:y,tone:b}of tt){let M=Po(n.flowers[g],h.flowers[g],s);if(M<m)continue;let T=a.groundAt(l)+f;if(T>a.height-2)continue;let v=k(m,m+.026,M),S=re(o,l/a.width,.96)*t,C=Math.min(f-3,u)*(.36+.64*v),R=Math.sin(1.22*p-l*.056)+.33*Math.sin(p*3.07+d),L=C*(.51*y+S*(.38+.36*R)),A=l+L,P=T-C;e.globalAlpha=c*v*.56,e.strokeStyle="#182a24",e.lineWidth=1.24,e.beginPath(),e.moveTo(l,T),e.lineTo(l+L*.53-o.solarView[0]*C*.46,T+1.6),e.stroke(),e.globalAlpha=c*v*.89,e.strokeStyle="#899851",e.lineWidth=.81,e.beginPath(),e.moveTo(l,T),e.quadraticCurveTo(l+L*.15,T-C*.68,A,P),e.stroke(),e.fillStyle="#8caa68",e.beginPath(),e.ellipse(l+L*.26+y*2,T-.43*C,C*.25,.71,-.68-y*1.9,0,6.29),e.fill();let O=v*(.76+u*.11)*(.65+.35*o.daylight);e.fillStyle=i[b],e.beginPath();for(let $=0;$<5;$++){let E=d+$*1.257+.18*S*R;e.moveTo(A,P),e.ellipse(A+.5*O*Math.cos(E),P+.36*O*Math.sin(E),.58*O,.36*O,E,0,6.29)}e.fill(),e.fillStyle="#dc933e",e.fillRect(A-.52,P-.58,1.04,.95)}e.restore()}var Lt=2*Math.PI;function ce(e){let a=Math.sin(e*71.313+8.21)*31554.51;return a-Math.floor(a)}function nt(e,a,o,t){let n=o.anomaly,h=o.memory.flotsam;if(e.save(),h){e.globalAlpha*=h;for(let s=0;s<27;s++){let p=277+ce(s+5)*333,r=a.groundAt(p)+14+25*ce(s+11);e.save(),e.translate(p,r),e.rotate(.3+.46*Math.sin(s*5.4));let c=4+ce(s+1)**6*36;e.lineWidth=1.15+c*.092;for(let[i,l]of[["#0a1819ab",2.1],["#866f50",0],["#b8a580",-1]])e.strokeStyle=i,l===-1&&(e.lineWidth*=.32),e.beginPath(),e.moveTo(-c*.43,l),e.lineTo(0,l-1),e.lineTo(c*.57,l),c>19&&(e.moveTo(0,l-1),e.lineTo(7,l-6),e.lineTo(12,l-7)),e.stroke();e.restore()}}if(n?.kind==="gravity"&&t>.5&&n.t>4&&n.t<56)for(let s=0;s<107;s++){let p=245+ce(s)*397,r=a.groundAt(p)+8+ce(s+1)*38,c=n.t,i=Math.max(0,Math.min(1,(c-4-ce(s+12)*16)/19)),l=Math.max(0,(c-51.3)/(2.9+ce(s+18))),f=i*i*(3-2*i)*Math.max(0,1-l*l);if(f<.001)continue;let u=53+415*ce(s+31),d=.7+ce(s+2)**3*4;e.save(),e.translate(p+(115+Math.sin(c*.3+s)*51)*f,r-u*f),e.rotate(f*(s%5-2)+c*.38),e.globalAlpha=.87*Math.min(1,f*12),e.fillStyle=s%3===0?"#b18a4c":"#374331",e.beginPath(),e.ellipse(0,0,d,d*(.18+.34*Math.abs(Math.sin(c+s))),0,0,Lt),e.fill(),e.restore()}e.restore()}var Se=Math.PI*2,_=(e,a=0,o=1)=>Math.max(a,Math.min(o,e));function Wt(e){let{dream:a,daylight:o,moonlight:t,twilight:n,coverage:h,seconds:s}=e,p={rift:[145,178,255],ocean:[135,165,255],turn:[136,211,232],snow:[155,215,255],embers:[255,171,104],mirror:[244,155,112],migration:[138,195,244],departure:[152,184,239]}[a?.kind],r=(n||0)*.46+(o||0)*.26+(t||0)*.18,c=(1-(h||0)*.87)*(1-(e.fog||0));if(e.anomaly?.kind==="perihelion"){let{light:u,flare:d,size:g}=e.anomaly;return{color:pe([255,107,26],[255,235,168],d),amount:c*r*(1-u)+u*g*(.83+.31*d)}}if(e.anomaly?.kind==="roche"){let{stress:u,light:d,gaze:g}=e.anomaly,m=u*d;return{color:pe([171,217,242],[255,83,28],m),amount:.75*r*c+.68*m+.27*g[1]}}let i=p?a.strength*(.52+.07*Math.cos(s*.42)):0,l=p?pe([255,212,151],p,a.strength):pe([171,217,242],[255,206,135],_((n||0)+(o||0)*.64)),f=e.lightning||0;return{color:pe(l,[184,208,245],f),amount:_((r*c+i)*.75+f*.55)}}function it(e){return`rgb(${e.map(a=>Math.round(_(a,0,255))).join(", ")})`}function pe(e,a,o){return e.map((t,n)=>t+(a[n]-t)*o)}function q(e,a,o,t=1,n=null){let h=pe(e,a,o.daylight),s=(o.moonlight??0)*(1-o.daylight);return h=h.map((p,r)=>p+[9,15,19][r]*s),n&&(h=pe(h,n,o.fire*(1-o.daylight*.72))),it(pe(h,o.skyTint,_(o.fog*t*.5+o.daylight*.025)))}function rt(e){let a=_(e.daylight??0),o=_(e.night??1-a),t=e.skyTint;return!Array.isArray(t)||t.length<3||!t.slice(0,3).every(Number.isFinite)?t=pe([20,39,48],[167,185,178],a*(1-o*.08)):(t=t.slice(0,3),Math.max(...t)<=1&&(t=t.map(n=>n*255))),{daylight:a,night:o,fog:_(e.fog??0),wind:_(e.wind??1,0,3),fire:_(e.fire??1),houseLight:_(e.houseLight??o),wetness:_(e.wetness??0),rain:_(e.rain??0),moonlight:_(e.moonlight??0),seaGlow:_(e.seaGlow??0),twilight:_(e.twilight??0),coverage:_(e.coverage??0),seconds:e.seconds??0,phase:e.phase??0,tide:_(e.tide??.5),waves:e.waves,solarView:e.solarView,weatherStory:e.weatherStory,cloudForm:e.cloudForm,cloudOffset:e.cloudOffset,detail:e.detail,coast:e.coast,dream:e.dream,skyLight:Wt(e),gust:e.gust,season:e.season??0,scale:1,motion:0,cold:e.cold??0,snowpack:e.snowpack??0,lightning:e.lightning??0,sunThrough:e.sunThrough??1,spring:k(.1,.24,e.season??0)*(1-k(.3,.47,e.season??0)),autumn:k(.53,.72,e.season??0)*(1-k(.8,.96,e.season??0)),dew:_(e.dew??0),frost:_(e.frost??0),skyTint:t}}function z(e,a,o){e.beginPath(),a.forEach(([t,n],h)=>h?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),o&&(e.fillStyle=o,e.fill())}function w(e,a,o,t,n,h=1){e.save(),e.translate(a,o),e.scale(1,h);let s=e.createRadialGradient(0,0,0,0,0,t);n.forEach(([p,r])=>s.addColorStop(p,r)),e.fillStyle=s,e.fillRect(-t,-t,t*2,t*2),e.restore()}function $e(e,a,o=1){return re(e,a*e.windScale,o)}function Ke(e){return Math.cos(e.gust?.[0]??0)}function lt(e,a,o,t,n,h,s,p=!1){let r=uo(t,n,h,s.wind,Ke(s)),c=p?q([12,24,29],[65,91,78],s,1.3):q([5,14,19],[35,64,49],s,.6),i=q([2,9,15],[21,43,40],s),l=q([31,46,55],[204,219,221],s),f=q([10,22,26],[66+37*s.spring,97+26*s.spring,69],s),u=p?q([17,29,32],[81,87,64],s,1.3):q([10,20,24],[78,76,52],s,.6),d=q([36,39,30],[74,105,62],s,.6,[80,68,39]),{color:g,amount:m}=s.skyLight,y=it(g),b=m*(p?.35:.74)*(.82+.18*Math.cos(n+h*.23));z(e,[[a-t*.012,o],[a+r,o-t],[a+t*.012,o]],u);for(let M=0;M<11;M+=1){let T=.09+M*.073,v=t*(.025+T*.22),S=o-t*(1-T),C=a+r*(1-T)**2,R=Math.sin(M*12.7+n)*.13,L=Math.sin(h*1.7+M*.9+n)*t*.0018*s.wind,A=C+v*(1.05-R),P=C-v*(1+R),O=S-t*.065,$=S+t*.061-L,E=S+t*.069+L,G=Math.sin(M*8.73+n*4),W=t*(.013+.005*G);e.beginPath(),e.moveTo(C,O),e.quadraticCurveTo(C-.32*v,S+W*G,P,E),e.lineTo(P+.32*v,E-.7*W),e.lineTo(C-.75*v,E+W),e.quadraticCurveTo(C,S+W*(1+G),C+.91*v,$+t*.023),e.lineTo(A-.29*v,$-W*.56),e.lineTo(A,$),e.quadraticCurveTo(C+.28*v,S-G*W,C,O),e.fillStyle=c,e.fill();let U=e.globalAlpha;e.globalAlpha=U*(.21+.09*G),z(e,[[P,E],[C-.19*v,S+W*.4],[C+.78*v,$+W],[C+.24*v,$-W],[C-.31*v,E-W*.8]],i);let I=(s.solarView?.[0]??1)>0?1:-1,Y=I>0?A:P,F=I>0?$:E,j=.12+b*.47+s.spring*.13;if(e.globalAlpha=U*j*(.7+.24*G),z(e,[[Y,F],[C+I*v*.38,S-W*.31],[C+I*v*.22,S+W],[Y-I*v*.38,F-W*.6]],s.lightning>.08?y:f),(!p||s.snowpack>.04)&&v*s.scale>4){e.beginPath();let B=s.detail<.45||v*s.scale<14?4:7;for(let V=0;V<B;++V){let J=Math.sin(V*7.23+n+M*23),X=.26+.56*V/(B-1)+J*.096,ae=(V%2?P:A)-C,ne=C+X*ae,se=S-W*1.6+((V%2?E:$)-S+1.6*W)*X;e.moveTo(ne+ae*.12,se+W*.6),e.quadraticCurveTo(ne,se-W*(1.3+.7*J),ne-ae*.21,se-W),e.lineTo(ne,se+W*.55)}e.globalAlpha=U*(.17+s.spring*.14+.09*G),e.fillStyle=d,e.fill(),s.snowpack>.04&&(e.globalAlpha=U*s.snowpack*(.41+.15*G),e.fillStyle=l,e.fill())}e.globalAlpha=U}}function zt(){let{width:e,height:a,groundAt:o}=Z,t=Math.min(210,Math.max(98,e*.145),a*.44,e*.31),n=t/100,h=e*.105,s=a*.916;for(let[p,r]of D.foundation)s=Math.max(s,o(h+p*n)-r*n+12);return{width:t,scale:n,x:h,y:s}}var Ce=zt(),Je;function ht(e,a){if(Je?.viewportWidth===e&&Je?.viewportHeight===a)return Je;let o=Re(e,a);return Je={viewportWidth:e,viewportHeight:a,width:Ce.width*o.scale,scale:Ce.scale*o.scale,x:o.x+Ce.x*o.scale,y:o.y+Ce.y*o.scale},Je}var Et=[[275,30,8],[295,9,12],[309,13,7],[326,61,6],[386,34,7],[403,40,10],[415,37,6],[460,81,9],[479,22,8],[492,10,15],[510,12,8],[552,56,12],[573,46,7],[619,17,14],[633,14,10],[681,12,6]];function $t(e,a,o,t){let n=q([11,24,24],[74+51*o.autumn,96+26*o.spring,60],o,.5),h=q([24,34,32],[168,158,102],o,.65),s=q([5,14,17],[38,54,43],o,.4),p=e.globalAlpha;for(let[r,c,i]of Et){let l=a.groundAt(r)+c,f=$e(o,r)*Ke(o),u=t*1.63-r*.027;e.globalAlpha=p*.53;for(let d=0;d<2;d++){e.fillStyle=d?n:s,e.beginPath();for(let g=0;g<10;g++){let m=Math.sin(g*5.16+r+d*1.3),y=i*(.68+Math.cos(r+g*1.85+d)*.29),b=f*(.38+.24*Math.sin(u+m)),M=(m*.73+b)*y,T=r+m*i*.78,v=l+d+m*1.65;e.moveTo(T-.85,v),e.quadraticCurveTo(T+M*.26-1,v-y*.72,T+M,v-y),e.quadraticCurveTo(T+M*.26+.35,v-y*.7,T+.6,v)}e.fill()}if(!(i<12)){e.globalAlpha=p*.59,e.strokeStyle=h,e.fillStyle=h,e.lineWidth=.54;for(let d=0;d<3;d++){let g=(d-1)*.52+f*(.25+.27*Math.sin(u-.57+d*.31)),m=i*(1.15+.21*Math.cos(r+d*4.1)),y=r+4*(d-1),b=y+g*m,M=l-m;e.beginPath(),e.moveTo(y,l),e.quadraticCurveTo(y+(b-y)*.14,l-m*.68,b,M),e.stroke(),e.beginPath(),e.ellipse(b,M,.77,2.34,Math.atan(g*2.5),0,Se),e.fill()}}}e.globalAlpha=p}function It(e,a,o,t,n,h,s,p){let{width:r,height:c,points:i,groundAt:l}=a,f=e.createLinearGradient(0,c*.8,0,c);f.addColorStop(0,q([11,21,25],[83+31*s.autumn,99+14*s.spring,73],s,.5)),f.addColorStop(.55,q([7,15,20],[59+21*s.autumn,71+12*s.spring,59],s,.35)),f.addColorStop(1,q([4,11,16],[41,55,48],s,.25)),z(e,[...i,[0,c]],f),e.save(),e.clip();let u=s.skyLight;if(u.amount>.006){e.save(),e.globalAlpha*=u.amount*(.48+.32*s.wetness);let d=u.color.map(Math.round).join(",");w(e,o+148+22*Math.sin(p*.18),t-71,304,[[0,`rgba(${d},.37)`],[.46,`rgba(${d},.17)`],[1,`rgba(${d},0)`]],.38),e.restore()}e.save(),e.globalAlpha*=s.fire,w(e,o,t+n*.2,n*5.5,[[0,`rgba(214, 130, 58, ${.18*h})`],[.45,"rgba(161, 98, 45, .045)"],[1,"rgba(161, 98, 45, 0)"]],.38),e.restore(),Bo(e,a,s,p),s.dream?.kind==="afternoon"&&xo(e,Ce,s.dream),e.strokeStyle=q([17,28,27],[88,105,69],s,.35),e.lineWidth=.7,e.globalAlpha*=.32,e.beginPath();for(let d=0;d<147;d+=1){let g=d*.61803398875%1*r*.52,m=l(g)+9,y=m+d*.41421356237%1*Math.max(0,c-m-3),b=$e(s,g)*Ke(s)*(1.3+Math.sin(p*1.24-g*.018));e.moveTo(g-2,y),e.lineTo(g+b,y-2.5),e.moveTo(g,y),e.lineTo(g+3+b,y-1.5)}e.stroke(),e.restore(),$t(e,a,s,p)}function Gt(e,a,o,t,n,h,s){let p=a.trees.map(i=>{let l=uo(i.height,i.phase,n,$e(h,i.x,i.distant?.88:.92),Ke(h));return{x:i.x,y:i.base,vertices:[[0,0],[-.18,.17],[-.11,.45],[-.055,.73],[0,1],[.055,.73],[.11,.45],[.18,.17]].map(([f,u])=>[i.x+f*i.height+l*u*u,i.base,u*i.height])}});p.push({x:o.x,y:o.y,vertices:Oo.map(([i,l,f])=>[o.x+i*o.scale,o.y+l*o.scale,f*o.scale])});let r=a.fire;p.push({x:r.x,y:r.y,fire:!0,vertices:[[-1.2,.25,0],[1.2,.25,0],[.7,-.1,.3],[-.7,-.1,.3]].map(([i,l,f])=>[r.x+i*r.size,r.y+l*r.size,f*r.size])}),e.save(),z(e,[...a.points,[0,a.height]]),e.clip();let c=e.globalAlpha;for(let i of p)for(let l of t){if(i.fire&&l.kind==="fire")continue;let f=l.kind==="fire"?_(1-Math.hypot(i.x-l.x,i.y-l.y)/l.radius)**2:1;if(l.alpha*f<.002)continue;let u=Uo(l,i.x,s),d=Xo(i.vertices.map(T=>jo(T,u))),g=d.reduce((T,v)=>Math.hypot(v[0]-i.x,v[1]-i.y)>Math.hypot(T[0]-i.x,T[1]-i.y)?v:T,[i.x,i.y+1]),m=e.createLinearGradient(i.x,i.y,...g);m.addColorStop(0,"rgba(2, 11, 16, .85)"),m.addColorStop(.78,"rgba(2, 11, 16, .40)"),m.addColorStop(1,"rgba(2, 11, 16, 0)");let y=c*l.alpha*f,b=Math.hypot(g[0]-i.x,g[1]-i.y),M=b>44&&y>.02&&!i.fire&&l.kind!=="fire";if(e.globalAlpha=y*(M?.36:1),z(e,d,m),M){let T=Math.min(.065,12/b);e.globalAlpha=y*.23;for(let v of[-T,T])z(e,d.map(([S,C])=>[S-v*(C-i.y),C+v*(S-i.x)]),m)}}e.restore()}function st(e,a,o){z(e,a.front,q([24,36,34],[112,122,103],o,.3)),z(e,a.side,q([17,30,30],[78,94,83],o,.3)),z(e,a.top,q([29,39,35],[124,132,113],o,.3))}function ft(e,{scale:a,x:o,y:t},n,h){let s=Ko(n);e.save(),e.translate(o,t),e.scale(a,a);let p=(.55*n.houseLight+.45*n.cold)*(1-.72*n.rain);if(p>.025){let g=D.chimneyCap,m=(g[0][0]+g[2][0])*.5,y=(g[0][1]+g[2][1])*.5,b=$e(n,o+a*m,.93);for(let M=0;M<10;M++){let T=h*.107+M*.1,v=T-Math.floor(T),S=57*b*v*v+v*5*Math.sin(h*.83-v*6),C=.115*p*(1-v)*k(0,.16,v);w(e,m+S,y-v*(43-9*b),2+v*11,[[0,`rgba(174,184,187,${C})`],[1,"rgba(174,184,187,0)"]],1.53)}}if(s.front>.01){e.save(),e.globalAlpha*=s.front*.29;let g=e.createLinearGradient(0,4,0,22);g.addColorStop(0,"#ffb44c"),g.addColorStop(.46,"#f9ab497a"),g.addColorStop(1,"#bd6f2100");let m=s.lamp*1.7;for(let y of[-37,-24])z(e,[[y,4],[y+11,4],[y+8+m,22],[y-5+m,22]],g);e.restore()}z(e,[[-49,3],[18,3],[51,-9],[51,-4],[19,8],[-49,8]],q([5,13,16],[46,59,43],n,.3)),st(e,_e.lower,n),e.strokeStyle="rgba(2, 9, 12, .26)",e.lineWidth=.65,e.beginPath(),e.moveTo(..._e.lower.contact[0]),e.lineTo(..._e.lower.contact[1]),e.stroke(),w(e,-3,5,48,[[0,`rgba(244, 180, 91, ${.14*s.entry})`],[.45,`rgba(216, 143, 62, ${.055*s.entry})`],[1,"rgba(216, 143, 62, 0)"]],.23),z(e,D.foundationTop,q([29,39,35],[123,131,112],n,.4)),z(e,D.foundationFront,q([21,32,31],[112,122,103],n,.4)),z(e,D.foundationSide,q([15,28,28],[78,94,83],n,.4)),e.strokeStyle="rgba(2, 9, 12, .34)",e.lineWidth=1.7,e.beginPath(),e.moveTo(-47,5),e.lineTo(18,5),e.lineTo(49,-6.76),e.stroke(),e.strokeStyle=q([13,24,25],[63,79,69],n,.4),e.lineWidth=.65,e.beginPath();for(let g of[-33,-19,14])e.moveTo(g,0),e.lineTo(g,5);for(let g of[31,43]){let m=-1-(g-18)*11.76/31;e.moveTo(g,m),e.lineTo(g,m+6)}e.stroke(),z(e,D.bodySilhouette,q([18,29,28],[88,91,69],n,.4)),z(e,D.facade,q([23,32,30],[108,101,75],n,.4)),z(e,D.side,q([15,27,27],[72,83,68],n,.4)),z(e,D.gable,q([27,35,31],[123,111,78],n,.4));let r=e.createLinearGradient(0,-42,0,-8);r.addColorStop(0,"rgba(4,10,18,.32)"),r.addColorStop(1,"rgba(4,10,18,0)"),z(e,D.facade,r),z(e,D.side,r),e.strokeStyle=q([11,24,25],[71,79,61],n,.4),e.lineWidth=.46;for(let g=0;g<5;g+=1){let m=-34+g*7;e.beginPath(),e.moveTo(-43,m),e.lineTo(17,m),e.lineTo(46,m-11),e.stroke()}e.strokeStyle=q([31,42,35],[151,137,94],n,.4),e.lineWidth=1.08,e.beginPath(),e.moveTo(-43,-37),e.lineTo(-43,0),e.moveTo(17,-37),e.lineTo(17,-.5),e.stroke(),z(e,D.roofSilhouette,q([13,26,30],[58,77,75],n,.4)),z(e,D.roofLeft,q([18,30,33],[87,102,96],n,.4)),z(e,D.roofRight,q([13,26,30],[58,77,75],n,.4)),e.save(),e.clip();let{color:c,amount:i}=n.skyLight,l=c.map(Math.round).join(","),f=e.createLinearGradient(0,-79,0,-35);f.addColorStop(0,`rgba(${l},${i*.71})`),f.addColorStop(.81,`rgba(${l},${i*.1})`),f.addColorStop(1,"rgba(0,10,16,.18)"),e.fillStyle=f,e.fillRect(-16,-80,70,50),e.lineWidth=.38;for(let g=1;g<9;g++){let m=g/9,y=-14+35*m,b=-68+31*m;e.strokeStyle="rgba(2,8,16,.17)",e.beginPath(),e.moveTo(y,b),e.lineTo(y+29,b-11),e.stroke(),e.strokeStyle=`rgba(${l},${.035+i*.14})`,e.beginPath(),e.moveTo(y,b+.4),e.lineTo(y+29,b-10.6),e.stroke()}e.restore(),z(e,D.roofFrontEdge,q([20,33,34],[99,114,102],n,.4)),z(e,D.roofSideEdge,q([7,22,26],[39,60,58],n,.4)),e.strokeStyle=q([35,48,47],[137,154,137],n,.4),e.lineWidth=.8,e.beginPath(),e.moveTo(...D.ridge[0]),e.lineTo(...D.ridge[1]),e.stroke(),Vo(e,D,n),z(e,D.flashing,q([11,25,29],[56,76,74],n,.4)),z(e,D.chimneySilhouette,q([22,34,32],[105,119,102],n,.4)),z(e,D.chimneyFront,q([27,38,36],[119,127,108],n,.4)),z(e,D.chimneySide,q([17,31,31],[76,96,88],n,.4)),z(e,D.chimneyCapEdge,q([24,36,34],[101,116,99],n,.4)),z(e,D.chimneyCap,q([35,46,41],[152,156,132],n,.4));let u=q([24,35,31],[96,85,57],n,.35);z(e,[[-37,-32],[-11,-32],[-11,-8],[-37,-8]],u),Qo(e,n,s,u),Jo(e,n,n.motion),e.strokeStyle=u,e.lineWidth=1.5,e.beginPath(),e.moveTo(-24,-30),e.lineTo(-24,-10),e.moveTo(-35,-20),e.lineTo(-13,-20),e.stroke(),w(e,-24,-20,29,[[0,`rgba(246, 184, 86, ${.1*s.front})`],[.35,`rgba(238, 156, 62, ${.035*s.front})`],[1,"rgba(238, 156, 62, 0)"]]),z(e,[[-6,-30],[10,-30],[10,0],[-6,0]],q([12,25,26],[72,77,56],n,.35)),e.strokeStyle=q([27,37,30],[111,107,73],n,.35),e.lineWidth=.9,e.beginPath(),e.moveTo(-2,-28),e.lineTo(-2,-.5),e.moveTo(6,-28),e.lineTo(6,-.5),e.stroke(),e.fillStyle=q([42,48,36],[166,152,101],n,.35),e.beginPath(),e.arc(6.2,-13,.9,0,Se),e.fill(),st(e,_e.upper,n),e.fillStyle=`rgba(251, 192, 104, ${.48*s.entry})`,e.fillRect(-5.5,-.3,15,.9);let d=e.createLinearGradient(0,0,0,21);d.addColorStop(0,`rgba(242, 179, 88, ${.15*s.entry})`),d.addColorStop(1,"rgba(226, 146, 60, 0)"),z(e,[[-5,1],[9,1],[20,21],[-14,21]],d),e.strokeStyle=q([12,24,23],[65,86,47],n,.3),e.lineWidth=.8;for(let[g,m]of[[-45,7],[-36,7],[24,4],[37,-.6],[48,-4]])e.beginPath(),e.moveTo(g-2,m),e.lineTo(g-2.5,m-3),e.moveTo(g,m+.3),e.lineTo(g+.4,m-4),e.moveTo(g+1.3,m),e.lineTo(g+2.6,m-2.5),e.stroke();e.restore()}function ct(e,a,o,t,n,h,s){e.save(),e.translate(a,o),e.scale(t,t),e.fillStyle="rgba(2, 6, 8, .32)",e.beginPath(),e.ellipse(.04,.25,1.22,.39,.04,0,Se),e.fill(),e.fillStyle=q([11,17,17],[61,65,49],s,.3),e.beginPath(),e.ellipse(0,.1,1.05,.3,.04,0,Se),e.fill();let p=Ke(s),r=(p*.18+Math.sin(n*.63)*.07+Math.sin(n*1.07+.7)*.025)*s.wind;for(let i=0;i<5;i+=1){let l=n*.062+i/5,f=l-Math.floor(l),u=f*(.4*p*s.wind+r*4)+Math.sin(f*5.5+n*.31)*f*.28*s.wind,d=-1.08-f*3.2,g=Math.sin(f*Math.PI)*.035*s.fire;w(e,u,d,.28+f*.63,[[0,`rgba(163, 164, 145, ${g})`],[1,"rgba(163, 164, 145, 0)"]],.65+f*.6)}function c(i,l,f,u,d){let g=s.dream?.kind==="gravity"&&i>.51;if(g){let y=s.dream.age,b=i>.9,M=k(b?2:8,b?15:27,y),T=Math.min(1,Math.max(0,(y-51.4)/(b?2.53:2.17))),v=M*(1-T*T),S=(b?4.9:2.7)+.39*Math.sin(y*.68+i*8);e.save(),e.translate(i+v*(i+.36*Math.sin(y*.57)),l-S*v),e.rotate(v*(.42*Math.sin(y*.7)+(b?.9:-1.1))),e.translate(-i,-l)}let m=e.createLinearGradient(i,l-u,i,l+u);if(m.addColorStop(0,d?q([35,45,40],[137,139,119],s,.4,[113,96,70]):q([28,41,37],[115,125,104],s,.4,[77,78,62])),m.addColorStop(1,q([16,29,27],[65,80,66],s,.3,[25,39,32])),z(e,[[i-f,l],[i-f*.55,l-u],[i+f*.38,l-u*.9],[i+f,l+u*.1],[i+f*.5,l+u],[i-f*.55,l+u*.8]],m),s.wetness+s.lightning>.02){let y=(.08+.42*s.skyLight.amount)*s.wetness+.29*s.lightning;w(e,i-.09*f,l-.58*u,.68*f,[[0,`rgba(214,229,225,${y})`],[1,"rgba(214,229,225,0)"]],.28)}g&&e.restore()}[[-.76,-.05,.29,.14],[-.35,-.24,.29,.14],[.18,-.26,.27,.13],[.7,-.12,.29,.17],[.92,.17,.25,.15]].forEach(([i,l,f,u])=>c(i,l,f,u,!1)),w(e,0,.08,.9,[[0,`rgba(255, 142, 43, ${.28*s.fire})`],[.6,`rgba(220, 82, 24, ${.08*s.fire})`],[1,"rgba(220, 82, 24, 0)"]],.32),e.lineCap="round",e.strokeStyle=q([25,31,27],[93,77,54],s,.3,[100,66,41]),e.lineWidth=.2,e.beginPath(),e.moveTo(-.58,.02),e.lineTo(.47,.32),e.stroke(),e.strokeStyle=q([36,37,28],[124,100,64],s,.3,[144,91,51]),e.lineWidth=.17,e.beginPath(),e.moveTo(-.54,.27),e.lineTo(.53,-.08),e.stroke(),e.strokeStyle=`rgba(232, 133, 52, ${.65*s.fire})`,e.lineWidth=.035,e.beginPath(),e.moveTo(-.41,.02),e.lineTo(.39,.25),e.moveTo(-.39,.21),e.lineTo(.43,-.03),e.stroke();for(let i=0;i<6;i+=1)e.fillStyle=`rgba(255, ${138+i*10}, 59, ${(.5+Math.sin(n*3+i)*.15)*s.fire})`,e.beginPath(),e.arc(Math.sin(i*12.3)*.35,.06+Math.cos(i*7.4)*.1,.035+i%2*.013,0,Se),e.fill();if(s.fire>.002){e.save(),e.globalAlpha*=s.fire,e.scale(1,.23+.77*Math.sqrt(s.fire));let i=.18*Math.sin(n*2.1)+.095*Math.sin(n*3.8),l=r*1.45+i*(.38+s.wind);w(e,l*.62,-.47,1.72,[[0,"rgba(255,169,59,.46)"],[.38,"rgba(255,99,31,.21)"],[1,"rgba(255,102,27,0)"]],.88);let f=e.createLinearGradient(0,.08,0,-1.6);f.addColorStop(0,"#ff942e"),f.addColorStop(.26,"#ffbc51"),f.addColorStop(.59,"#ff7823"),f.addColorStop(1,"rgba(255,121,42,.16)");let u=e.createLinearGradient(0,.11,0,-.91);u.addColorStop(0,"#fff9d5"),u.addColorStop(.38,"#ffe188"),u.addColorStop(1,"rgba(255,193,63,.03)");for(let d=0;d<7;d++){let g=n*(4.5+.41*d)+d*2.41,m=[.3,-.32,-.13,.09,-.19,.16,-.03][d],y=[.82,.69,1.37,1.06,.61,.48,.9][d]*h*(1+.19*Math.sin(g)+.11*Math.cos(g*1.47)),b=.13*Math.sin(g-.68)+l*.46,M=(l+.19*Math.sin(g-1.94))*y,T=d<4?.23:.14;e.fillStyle=d<4?f:u,e.beginPath(),e.moveTo(m-T*.7,.1),e.bezierCurveTo(m-T*1.6,-.24*y,m+b-.04,-.48*y,m+M,-y),e.bezierCurveTo(m+b+T*.43,-.6*y,m+T*1.43,-.17*y,m+T*.58,.11),e.fill()}w(e,0,.04,1.12,[[0,"#fffdd1de"],[.31,"#ffb63394"],[1,"#f4721300"]],.33),e.restore()}[[-.65,.37,.29,.15],[-.08,.47,.34,.18],[.52,.39,.29,.17]].forEach(([i,l,f,u])=>c(i,l,f,u,!0));for(let i=0;i<12;i+=1){let l=n*(.105+i*.003)+i*.273,f=l-Math.floor(l),u=Math.sin(f*6+i*2.9)*(.16+f*.43)+f*(.7*p+r*3),d=-.55-f*(2.5+i%4*.3),g=Math.sin(f*Math.PI)*.6*s.fire;e.fillStyle=`rgba(246, ${151+i%4*17}, 78, ${g})`,e.beginPath(),e.ellipse(u,d,.022+i%3*.005,.033+i%2*.01,-.3,0,Se),e.fill()}e.restore()}function Ca(e,{width:a,height:o,time:t=0,world:n={},motion:h=1,coast:s}){if(!e||a<=0||o<=0)return;let p=e,r=Re(a,o),c=Z,{x:i,y:l,size:f}=c.fire,u=Ce,d=.94+Math.sin(t*5.4)*.055+Math.sin(t*8.7)*.035,g=rt(n);g.motion=h,g.scale=r.scale,g.aspect=a/o,g.windScale=r.scale/a,p.save(),p.translate(r.x,r.y),p.scale(r.scale,r.scale),p.lineJoin="round",p.lineCap="round",p.save(),p.globalAlpha*=g.fire,w(p,i,l-f*.4,f*6.8,[[0,`rgba(231, 133, 54, ${.13*d})`],[.35,"rgba(186, 101, 37, .028)"],[1,"rgba(186, 101, 37, 0)"]]),p.restore(),p.save(),p.globalAlpha*=1-(n.anomaly?.ebb??n.anomaly?.tide??n.tale?.ebb??0),p.globalAlpha>.001&&Zo(p,c,g,{width:a,height:o,frame:r,coast:s,motion:h}),p.restore(),It(p,c,i,l,f,d,g,t),n.tale?.ground?.(p,c,u,n),at(p,c,n,h),Gt(p,c,u,_o({...n,fire:g.fire},c.fire,d),t,g,a/r.scale);for(let y of c.trees)p.fillStyle=`rgba(2, 11, 14, ${y.distant?.12:.2})`,p.beginPath(),p.ellipse(y.x,y.base+.7,y.height*.035,y.height*.009,0,0,Se),p.fill(),lt(p,y.x,y.base,y.height,y.phase,t,{...g,wind:$e(g,y.x,y.distant?.88:.92)},y.distant);let m=(n.weatherStory?.clearing??0)*(1-.76*g.wind);if(m>.02){let y=g.skyTint.map(Math.round).join(",");for(let b=0;b<6;++b){let M=t*.047+b/6,T=M-Math.floor(M),v=Math.sin(T*Math.PI)*m*.25;w(p,-55+b*55+T*g.wind*94,837-T*(58+22*Math.sin(b)),96+T*64,[[0,`rgba(${y},${v})`],[1,`rgba(${y},0)`]],.22+.25*T)}}ft(p,u,g,t),g.dream?.kind==="afternoon"&&et(p,u,g.dream),ct(p,i,l,f,t,d,{...g,wind:$e(g,i)}),(n.memory?.flotsam||n.anomaly?.kind==="gravity")&&nt(p,c,n,h),p.restore()}function qa(e){let a=rt({daylight:.033,fog:.06,night:1,houseLight:1,wind:.29,fire:1,rain:0,seconds:0,twilight:.34,coverage:.23});e.save(),e.translate(560,495),z(e,[[-560,4],[-480,-27],[-428,-47],[-322,-78],[-215,-94],[-104,-90],[-40,-77],[114,-73],[224,-74],[319,-56],[411,-30],[522,4]],"#081215");for(let t of Z.trees){let n=t.x*1.38-358;lt(e,n,-43-19*Math.cos(n*.007),t.height,t.phase,0,a,t.distant)}ft(e,{...Ce,x:38,y:-62},a,0),ct(e,243,-59,32,0,1,a),e.restore()}var za=`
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

`,pt=Array.from({length:192},(e,a)=>({x:a*.61803398875%1,y:a*.41421356237%1,speed:.8+a*.754877666%1*.42})),lo=(e,a)=>(e%a+a)%a;function Dt(e,a,o,t,n,h){let{x:s,y:p,scale:r}=ht(a,o),[c,i,,l]=D.roofRight,f=Math.floor(t.seconds/co);for(let u=f-1;u<=f+1;u++){let d=zo(u,t.rain);if(!d)continue;let g=t.seconds-d.time;if(g<-.12||g>.25)continue;let m=c[0]+(i[0]-c[0])*d.distance+(l[0]-c[0])*d.slope,y=c[1]+(i[1]-c[1])*d.distance+(l[1]-c[1])*d.slope,b=s+m*r,M=p+y*r,T=.5+t.daylight*.34+(t.moonlight??0)*.13;if(e.globalAlpha=T*d.strength*n*(1-k(.08,.25,g)),e.beginPath(),g<0){let v=g*o*.65;e.moveTo(b+h*v,M+v),e.lineTo(b+h*(v-6),M+v-6)}else{let v=g/.25,S=Math.max(2,3.6*r)*v,C=S*2.5*(1-v);e.moveTo(b-S,M-C),e.lineTo(b-S*.57,M-C*.53),e.moveTo(b+S,M-C*1.55),e.lineTo(b+S*.62,M-C*.74),e.moveTo(b-1.4,M+.5),e.lineTo(b+1.4,M-.5)}e.stroke()}}function Ot(e,a,o,t,n){let h=k(.001,.36,t.snowfall)*(1-(t.anomaly?.strength??0));if(h<.005||t.dream?.kind==="snow")return;let s=t.seconds*Math.max(.25,n),p=re(t,.5,.8),r=Math.floor(58+134*t.detail);e.save(),e.fillStyle="#dde9ec";for(let c=0;c<3;++c){let i=.45+c*.43;e.globalAlpha=h*(.22+.35*t.daylight+.16*t.moonlight)*(.62+.19*c),e.beginPath();for(let l=c;l<r;l+=3){let f=pt[l],u=f.y+s*.079*i*f.speed,d=lo(u,1),g=(1.06*d-.03)*o,m=lo(a*(f.x+Math.floor(u)*.37)+155*d+(8+p*24)*Math.sin(u*8+l)+34*p*d,a+16)-8;e.moveTo(m+i,g),e.arc(m,g,i,0,Math.PI*2)}e.fill()}e.restore()}function Ea(e,a,o,t,n=1){if(t.snowfall>.001&&Ot(e,a,o,t,n),t.rain<1e-4)return;let s=.05+re(t,.5)*Math.cos(t.gust?.[0]??0)*.54,p=k(.009,.11,t.rain),r=.22+.78*Math.sqrt(t.rain),c=Math.max(.25,n),i=.12+t.daylight*.19+(t.moonlight??0)*.07+(t.lightning??0)*.11;e.save(),e.strokeStyle="rgb(196, 220, 229)",e.lineWidth=.95,t.dream?.offshore||Dt(e,a,o,t,n,s);for(let l=0;l<3&&p>.001;l++){let f=.41+.31*l,u=Math.round((96-l*32)*r*(.38+.62*(t.detail??1)));e.lineWidth=.43+.24*l,e.globalAlpha=i*p*(.44+.56*r)*(.54+.38*f)*(.4+.6*c),e.beginPath();for(let d=0;d<u;d++){let g=pt[d+(l===0?0:l===1?96:160)],m=g.y+t.seconds*c*f*g.speed,y=(lo(m,1)*1.12-.06)*o,b=s*(.9+g.y*.2),M=lo((g.x+Math.floor(m)*.381966)*(a+32)+y*b,a+32)-16,T=Math.max(3,o*.018*c*f*g.speed);e.moveTo(M,y),e.lineTo(M-b*T,y-T)}e.stroke()}e.restore()}var Ia=`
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
`,Ft=(e,a,o)=>Math.min(o,Math.max(a,e)),ut=(e,a,o)=>{let t=Ft((o-e)/(a-e),0,1);return t*t*(3-2*t)},te=e=>{let a=Math.sin(e*127.1+311.7)*43758.5453;return a-Math.floor(a)};function Ga(e,a,o){let t=e.wonder;if(!t||t[0]!==3||t[1]<.001)return null;let[n,h,s]=e.wonderPose||[0,0,0];return s>0?{x:n*a,y:(1-h)*o,radius:s*Math.min(1,a/o/.85)*o,strength:t[1],coreRadius:s*Math.min(1,a/o/.85)*o*.43*Math.sqrt(t[1])}:null}function Da(e,a,o,t){if(t[0]=e,t[1]=a,t[2]=1,t[3]=1,t[4]=0,!o||!(o.radius>0))return;let n=e-o.x,h=a-o.y,s=Math.hypot(n,h)/o.radius;if(s>3.4)return;let p=1-ut(1.7,3.4,s),c=((s+Math.sqrt(s*s+.48*.48*4))*.5-s)*o.radius*o.strength*p,i=Math.atan2(h,n);t[0]+=Math.cos(i)*c,t[1]+=Math.sin(i)*c;let l=s+c/o.radius,f=Math.sqrt(o.strength);t[2]=ut(.43*f,.5*f,l),t[3]=1+Math.exp(-(((l-.61)/.24)**2))*o.strength*1.6,t[4]=i}function gt(e,a,o,t,n,h,s,p,r,c,i){if(s<0||s>o*.77||h<0||h>a)return;let l=n(h/a,1-s/o,a/o,t),f=c*t.night*(1-l)**2*(1-t.fog*.7);if(f<.003)return;let u=e.createLinearGradient(h,s,h+p,s+r);u.addColorStop(0,`rgba(222, 226, 210, ${f})`),u.addColorStop(.25,`rgba(175, 208, 212, ${f*.52})`),u.addColorStop(1,"rgba(175, 208, 212, 0)"),e.strokeStyle=u,e.lineWidth=i,e.beginPath(),e.moveTo(h,s),e.lineTo(h+p,s+r),e.stroke()}function Oa(e,a,o,t,n,h){if(t.night<.1||n<.5)return;let s=t.wonder||[0,0,0,0];if(s[0]===2||s[0]===3)return;if(s[0]===1&&s[1]>.001){let u=s[2],[d,g]=t.wonderPose||[.5,.72],m=d*a,y=(1-g)*o;for(let b=0;b<6;b+=1){let M=5.5+te(u+b*13.7)*4.5,T=t.seconds+te(u+b*5.1)*M,v=Math.floor(T/M),S=u+b*31.7+v*17.3,C=.62+te(S)*.65,R=(T%M+M)%M;if(R>C||te(S+2)>.86)continue;let L=R/C,A=.24+te(S+4)*(Math.PI-.48),P=o*(.045+te(S+6)*.13+L*(.1+te(S+8)*.15)),O=m+Math.cos(A)*P,$=y+Math.sin(A)*P,E=o*(.035+te(S+10)*.045);gt(e,a,o,t,h,O,$,-Math.cos(A)*E,-Math.sin(A)*E,Math.sin(L*Math.PI)**.7*s[1]*.66,.65+te(S+12)*.45)}return}let p=Math.floor(t.seconds/37),r=te(p),c=1.25+r*1.1,i=(t.seconds%37+37)%37-4-r*17;if(r<=.19||i<0||i>=c)return;let l=i/c,f=r>.55?1:-1;gt(e,a,o,t,h,a*(.2+r*.6+f*(l-.5)*.22),o*(.09+r*.24+l*.13),-f*a*(.055+r*.045),-o*.062,Math.sin(l*Math.PI)*.6,1)}var mo=Math.PI*2;function Ua(e,a=0){let o=e.seconds/ie,t=k(.57,.96,Math.cos(mo*(o-3)/9)),n=(1-k(.44,.88,e.coverage))*(1-k(.13,.6,e.fog)),h=t*n*(1-a)*(1-e.eclipse.obscuration)*(1-(e.dream?.strength??0)),s=e.altitude,p=k(-.61,-.28,s)*(1-k(-.11,.29,s)),r=e.phase>.5,c=Math.sin(mo*o/43),i=Math.min(e.phase,1-e.phase),l=(r?-1:1)*Math.max(0,.95+s*1.85)*k(0,.055,i),f=r?(.32-s)/.32:-1;return{uniform:[p*h,c,l,.55+.092*Math.cos(mo*o/27)],transit:f,shade:h*k(0,.13,f)*(1-k(.87,1,f))}}function ja(e,a,o,t,n){let[h,s,,p]=n.uniform;if(h<.001)return 1;let r=(e-o*.5)/Math.min(t,.44*t+.43*o)+.16+.24*s,c=p-r*r*(.42+.13*r*r)-r*s*.14,i=1-a/t-H,l=(i-c)*(1+1.45*r*r)/.185+.5;if(l<0||l>.95)return 1;let f=.34*k(0,.3,l)*(1-k(.3,.34,l))+.85*k(.345,.375,l)*(1-k(.61,.635,l))+.48*k(.68,.7,l)*(1-k(.91,.94,l));return 1-h*k(0,.14,i)*f}function Xa(e,a,o,t){if(t.shade<.002)return;let n=1.64*t.transit-.1,h=.42*a/o,s=.41*a/(1+h*h),p=Math.round(o*(1-H)),r=(1-n)*a,c=e.createLinearGradient(r,p,r+s,p-s*h);for(let[i,l]of[[0,0],[.11,.09],[.23,.12],[.27,.04],[.33,.28],[.58,.36],[.66,.24],[.7,.055],[.74,.045],[.8,.24],[.92,.15],[1,0]])c.addColorStop(i,"rgba(11,24,52,"+l*t.shade+")");e.save(),e.fillStyle=c,e.fillRect(0,p,a,o-p),e.globalCompositeOperation="source-atop",e.fillRect(0,0,a,p),e.restore()}var Na=`
uniform vec4 uRings;

// A foreshortened annulus. Radius is constant along each ice lane,
// while the apparent width of the ring plane contracts at the horizon.
vec3 homeRings(vec3 skyColor, vec2 p, float aspect) {
  float x = p.x / min(1.0, 0.44 + 0.43 * aspect) + 0.16 + 0.24 * uRings.y;
  float h = p.y - ${H};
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
`;var dt=2*Math.PI,yo=243,_t=110,Ut=20,mt={strength:0,shower:0,veil:0,uniform:[0,0,0,0]};function jt(e){let a=e.seconds/ie,o=a-_t,t=o-Math.round(o/yo)*yo,n=Math.abs(t-Ut);if(Math.abs(t)>=10&&n>=2.6)return mt;let{dream:h}=e,p=(h&&h.kind!=="still"?1-h.strength:1)*(1-k(.65,.91,e.coverage))*(1-k(.4,.69,e.fog))*(1-.34*e.moonlight)*(1-e.eclipse.obscuration),r=dt*(a-Math.floor(a));if(n<2.6){let T=(1-k(0,2.6,n))*e.night*p;return{...mt,shower:T,veil:k(.01,.19,T),turn:r}}let c=.78,i=dt*t/yo,l=i/(1-c);for(let T=0;T<5;T++)l-=(l-c*Math.sin(l)-i)/(1-c*Math.cos(l));let f=1-c*Math.cos(l),u=(1-c)/f,d=Math.sqrt(1-c*c)*Math.sin(l)/f,g=.48-.17*d+.14*Math.sin(r),m=.46+.1*Math.cos(r)+.075*d-.19*(1-u),y=u**3*(1-k(7,10,Math.abs(t))),b=e.night+(1-e.night)*(.33*e.twilight+.115*k(.73,.97,y)),M=y*b*p;return{strength:M,shower:0,veil:k(.01,.18,M),uniform:[g,m,u,M]}}var Va=`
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
    * smoothstep(${H}, ${H+.09}, p.y);
}
`;function ue(e){let a=Math.sin(e*127.1+311.7)*43758.5453;return a-Math.floor(a)}function vo(e,a,o,t,n){let h=e.createRadialGradient(a,o,0,a,o,t);h.addColorStop(0,"white"),h.addColorStop(.15,`rgba(${n},.55)`),h.addColorStop(1,`rgba(${n},0)`),e.fillStyle=h,e.fillRect(a-t,o-t,t*2,t*2)}function Xt(e,a,o,t,n,h){let s=t.seconds,p=Math.min(o,a*1.32),r=a*(.48+.14*Math.sin(h.turn)),c=o*(.3-.1*Math.cos(h.turn)),i=.132,l=Math.floor(s/i);for(let f=l-10;f<=l;f++){let u=f*23,d=s-(f+ue(u)*.95)*i,g=.57+ue(u+1)*.72;if(d<0||d>=g||ue(u+2)>h.shower)continue;let m=d/g,y=-.48+ue(u+3)*(Math.PI+.96),b=Math.cos(y),M=Math.sin(y),T=.07+ue(u+4)*.32,v=(.32+T)*(.2+ue(u+5)*.43),S=p*(T+v*m),C=p*v*Math.min(m,.35+ue(u+6)*.27),R=r+b*S,L=c+M*S;if(R<0||R>a||L<0||L>o*(1-H))continue;let A=ue(u+7)**4,O=k(0,.2,m)*(1-k(.58,1,m))*k(H,H+.12,1-L/o)*(1-n(R/a,1-L/o,a/o,t))**2*(.44+.55*A)*Math.sqrt(h.shower);if(O<.005)continue;let $=R-C*b,E=L-C*M,G=e.createLinearGradient(R,L,$,E);G.addColorStop(0,"#fffde7"),G.addColorStop(.14,"#a5e9ff"),G.addColorStop(.48,"rgba(121,172,255,.53)"),G.addColorStop(1,"rgba(255,185,115,0)"),e.strokeStyle=G,e.beginPath(),e.moveTo(R,L),e.lineTo($,E),e.globalAlpha=O*.13,e.lineWidth=3.4+3*A,e.stroke(),e.globalAlpha=O,e.lineWidth=.75+A,e.stroke(),vo(e,R,L,2.4+6*A,"165,224,255")}}function Nt(e,a,o,t,n,h){let[s,p,r,c]=h.uniform,i=a/o,[l,f]=So(t,i),u=(s-l)*i,d=p-f,g=Math.hypot(u,d);if(g<.02)return;let m=Math.min(1.08,.74*i+.09,(1.12-p)/Math.max(.1,d/g))*r**1.55,y=m*o,b=c*k(.02,.12,g);e.translate(s*a,(1-p)*o),e.rotate(Math.atan2(-d,u));for(let M of[!0,!1]){let T=e.createLinearGradient(0,0,y,0),v=M?"255,223,178":"83,163,255";for(let S=0;S<=16;S++){let C=S/16,R=M?C*(.1+.33*C):0,L=s+m*(u*C+d*R)/(g*i),A=p+m*(d*C-u*R)/g,P=(1-n(L,A,i,t))**2*(1-k(.28,1,C))*Math.exp(-1.6*C);T.addColorStop(C,`rgba(${v},${P})`)}e.strokeStyle=T;for(let S=-14;S<=14;S++){let C=S/14;e.globalAlpha=b*(M?.058:.043)*Math.exp(-2*C*C),e.lineWidth=Math.max(.8,y*(M?.015:.004)*(.55+ue(S)*.9)),e.beginPath(),e.moveTo(0,0);let R=M?.1+C*.17:C*.047;e.quadraticCurveTo(.5*y,R*.5*y,y,(R+(M?.33:0))*y),e.stroke()}}e.globalAlpha=b*(1-n(s,p,i,t))**2,vo(e,0,0,Math.max(6,y*.048),"103,226,209"),vo(e,0,0,Math.max(3,y*.014),"255,241,204")}function Ya(e,a,o,t,n,h,s=!1){let p=t.comet??jt(t),r=p.shower>.001&&n>.5;!r&&(s||p.strength<.001)||(e.save(),e.beginPath(),e.rect(0,0,a,o*(1-H)),e.clip(),e.globalCompositeOperation="lighter",r?Xt(e,a,o,t,h,p):Nt(e,a,o,t,h,p),e.restore())}var yt=2*Math.PI,ho=(e,a,o)=>e+(a-e)*o;function x(e){let a=Math.imul(e^39181,73244475);return a=Math.imul(a^a>>>16,73244475),((a^a>>>16)>>>0)/4294967296}function Mo(e){let a=Math.round(e.seconds/ie),o=e.seconds-a*ie;if(Math.abs(o)>=35||!e.night||x(a)>.62)return 0;let t=(1-k(.015,.14,e.moonlight))*(1-k(.035,.27,e.moon[3])),n=(1-k(.02,.19,e.rain))*(1-k(.23,.61,e.fog))*(1-.55*k(.55,.88,e.wind)),h=e.dream,s=h&&h.kind!=="still"?h.strength:0;return e.night*t*n*(1-k(0,.46,s))*k(-35,-22,o)*(1-k(19,35,o))}function Ht(e,a,o){let{turnX:t,span:n,horizon:h,depth:s}=e,p=(a-5)*.32,r=.81*a;return{strength:k(-6,2,a)*(1-k(9,16,a))*k(.4,1,o),x:t+n*(.52-(a-5)*.056),y:h+s*(.55+.028*Math.sin(p)),length:Math.min(n,4.8*s),girth:Math.min(s,.34*n),pitch:-.15*Math.cos(p),bend:.047*Math.sin(r),tail:.105*Math.sin(r-.93),tips:.13*Math.sin(r-1.54)}}function bo(e,a,o,t,n){let{turnX:h,turnY:s,bend:p,span:r,horizon:c,depth:i,scale:l,seed:f,shadow:u}=e,d=Math.sqrt(a*a+p*p),g=a/d,m=k(0,.34,Math.abs(a)),y=h+(d-p)*r-l*(1-m)*(13*t+5*n),b=.5+.5*g,M=Math.sin(a*10-o*.16+f),T=.5+.179*g+(.087+.044*b)*M+.041*Math.sin(a*17+o*.31),v=k(.12,.34,a)*(1-k(.4,.78,a)),S=t/(.19+Math.abs(t)),C=ho(10*l,i*(.078+.042*b),m),R=ho(s+g*18*l,c+T*i,m)+C*(t*(1+.29*M)+.24*n+S*v*(.54+.34*M)),L=0;if(u.strength>0){let A=(y-u.x)/u.length,P=.055*Math.abs(t)-.024*n,O=u.strength*m*k(-.48+P,-.24+P,A)*(1-k(.32-P,.68-P,A)),$=k(-.36,-.14,A)*(1-k(.01,.24,A)),E=k(.07,.31,A),G=.13+.092*$+.066*E+.086*Math.abs(t),W=u.pitch*A+ho(u.bend*k(0,.15,A),u.tail,E),U=u.y+u.girth*(W+g*G+.063*n+.055*t);R=ho(R,U,O*(.94-.09*Math.abs(t))),L=O*(.74+.26*n)}return{x:y,y:R,near:b,scatter:L,open:m}}function Qe(e,a,o,t,n,h,s){e.save(),e.translate(o,t),e.scale(n,h),e.globalAlpha=s,e.fillStyle=a,e.fillRect(-1,-1,2,2),e.restore()}function vt(e,a,o){let t=e.createRadialGradient(0,0,0,0,0,1);return t.addColorStop(0,a),t.addColorStop(.46,o),t.addColorStop(1,"transparent"),t}function Bt(e,a,o,t,n){let{x:h,y:s,length:p,girth:r,pitch:c,bend:i,tail:l,tips:f,strength:u}=a;if(u<.001)return;e.save(),e.translate(h,s),e.scale(p,r),e.transform(1,c,0,1,0,0),Qe(e,n,-.045,0,.58,.46,t*u*.53),Qe(e,n,-.22,0,.25,.32,t*u*.39),Qe(e,n,.27,l,.23,.31,t*u*.46),e.fillStyle="#010816";let d=.032*Math.sin(.54*o);for(let g=0;g<8;g++)e.save(),e.scale(.943+.016*g,.74+.08*g),e.globalAlpha=t*u*.19,e.beginPath(),e.moveTo(-.298,0),e.bezierCurveTo(-.298,-.086,-.204,-.154,-.104,-.134),e.bezierCurveTo(-.058,-.159,-.033,-.272,.078,-.294+d),e.quadraticCurveTo(.015,-.217+d,.008,-.105),e.bezierCurveTo(.092,-.069,.12,i-.05,.167,i-.045),e.bezierCurveTo(.216,i-.04,.242,l-.02,.274,l-.022),e.bezierCurveTo(.304,l-.059,.303,f-.149,.38,f-.17),e.quadraticCurveTo(.336,f-.072,.328,f),e.quadraticCurveTo(.336,f+.072,.38,f+.17),e.bezierCurveTo(.303,f+.149,.304,l+.059,.274,l+.022),e.bezierCurveTo(.242,l+.02,.216,i+.04,.167,i+.045),e.bezierCurveTo(.12,i+.05,.092,.071,.008,.105),e.quadraticCurveTo(.019,.217+d,.089,.295+d),e.bezierCurveTo(-.03,.274,-.058,.163,-.104,.134),e.bezierCurveTo(-.204,.153,-.298,.086,-.298,0),e.fill(),e.restore();e.restore()}function Vt(e,a,o,t,n,h,s,p){e.save(),e.translate(a,o),e.rotate(n),e.scale(t,t);let r=.145*h;e.globalAlpha=s,e.fillStyle=p>.65?"#b9f5ff":"#54d7ff",e.beginPath(),e.moveTo(.52,0),e.quadraticCurveTo(.29,-.201,-.3,r*.36-.026),e.lineTo(-.58,r-.138),e.lineTo(-.49,r),e.lineTo(-.58,r+.138),e.lineTo(-.3,r*.36+.026),e.quadraticCurveTo(.26,.192,.52,0),e.fill(),t>5&&(e.globalAlpha=s*(.33+.66*p),e.fillStyle="#e1ffff",e.beginPath(),e.moveTo(-.24,r*.32),e.quadraticCurveTo(.19,-.17,.47,-.008),e.quadraticCurveTo(.19,-.059,-.24,r*.32),e.fill()),e.restore()}function xa(e,a,o,t,n=1){let h=e.globalAlpha*Mo(t);if(h<.002||a<=0||o<=0)return;let s=Math.round(t.seconds/ie),p=t.seconds-s*ie,r=p*n,c=Re(a,o),{scale:i}=c,l=go(Z,t.tide)[2],f=c.x+(l.x-2.1*l.radius)*i,u=c.y+(l.base-.53*l.height)*i,d=H*o,g=o-d,m=a-f,y=x(s+531)*yt,b={turnX:f,turnY:u,bend:29*i/m,span:m,horizon:g,depth:d,scale:i,seed:y};b.shadow=Ht(b,r,n);let M=vt(e,"#1164e8","#0439be66"),T=vt(e,"#4edfff","#117aff52"),v=Math.min(1.7,Math.max(.61,Math.sqrt(i))),S=Math.min(1080,Math.ceil(825*i/v)),C=k(-25,-10,p)*(1-k(21,33,p));e.save(),e.beginPath(),e.rect(0,g,a,d),e.clip();for(let L=0;L<84;L++){let A=(L+x(131*L))/84*2.25-1.125,P=Math.sin(L*4+.26*r),{x:O,y:$,near:E,open:G}=bo(b,A,r,x(L+334)*1.6-.8,P);if($<=g)continue;let W=(.075+.056*E)*m*(1.42-.42*C),U=.75+.25*Math.sin(A*14-r*.49),I=h*U*(.14+.11*E)*(.65+.35*G);Qe(e,M,O,$,W,Math.min($-g,d*(.21+.16*E)),I)}Bt(e,b.shadow,r,h,M);let R=.032;for(let L=0;L<S;L++){let A=17*L+s*31,P=x(A+1)*yt,$=(x(A)*2.26+r*R+.012*Math.sin(r*.52+P)+2.26)%2.26-1.13,E=x(A+2)+x(A+3)+x(A+4)-1.5,G=Math.sin(r*.83+P),{x:W,y:U,near:I,scatter:Y}=bo(b,$,r,E,G);if(W>a+22||U<=g||U>=o)continue;let F=Ze(t,W,U,a,o,n),j=U-F.height*v*(1.4+1.8*I),B=(.5+.5*Math.sin(P+r*1.74+3.4*F.slope))**2,V=.74+.26*Math.cos(20*$-r*.48+y+E),J=h*V*(.54+.46*x(A+5))*(1-.51*F.crest)*k(.03,.2,(j-g)/d);if(J*C<.006)continue;let X=v*(.48+.52*I)*(4.7+9.3*x(A+6)**2);Qe(e,T,W,j,X*2.12,X*1.16,J*(.23+.45*B)*C);let ae=bo(b,$+.0032,r+.1,E,Math.sin((r+.1)*.83+P)),ne=Math.atan2(ae.y-U,ae.x-W)+(.076+.28*Y)*G,se=Math.sin(r*(5.5+x(A+7)*3)+P);Vt(e,W,j,X,ne,se,J*C*(.61+.39*B),B)}e.restore()}function an(e,a){let o=e.createTexture(),t=e.getUniformLocation(a,"uArchive"),n=e.getUniformLocation(a,"uTrace"),h=e.getUniformLocation(a,"uLittoral"),s=e.getUniformLocation(a,"uCurl");e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.uniform1i(t,1),e.activeTexture(e.TEXTURE0);let p;return{update(r,c){let i=r.archive,{night:l,pixels:f}=i;e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o),p!==l&&(e.uniform1f(s,i.curl),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,f.length/4,1,0,e.RGBA,e.UNSIGNED_BYTE,f),p=l),e.activeTexture(e.TEXTURE0);let u=Ro(r);u[0]*=1-.87*Mo(r),e.uniform4f(n,...u),e.uniform4f(h,i.hue,i.angle,Math.min(.33*c,.386,.178*c+.1),r.coast.current)},destroy(){e.deleteTexture(o)}}}var nn=`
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
`;var Ie={x:.136,y:.106,dx:68e-5,dy:62e-5,rx:.052,ry:.032},ln=`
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
  float depth = ${H} - p.y;
  float clock = uDream.w;
  vec2 moon = vec2(aspect * (${Ie.x} - clock * ${Ie.dx}), ${Ie.y} - clock * ${Ie.dy});
  vec2 q = p - moon;
  float radius = min(${Ie.ry}, aspect * ${Ie.rx});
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
  float depth = ${H} - p.y;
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
`;var Yt={transit:1,observer:2,abyss:4,roche:5,anchor:6,bell:8,lastlight:9,harvest:10,perihelion:12},Jt=[0,0,0,0];function pn(e){let a=e.memory.wake,o=Yt[a?.kind];if(!o)return Jt;let t=1-.92*(e.dream?.strength??0),n=a.fade*t*(a.kind==="bell"?a.pulse??0:1);return[o,n,a.seed,a.age]}var un=`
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
`;function gn(e,a,o,t,n){let h=t.anomaly,s=t.memory.wake,p=h?.deep??0,r=s?.kind==="pelagos"?s.fade:0;if(p+r<.001)return;let c=t.seconds*(.38+.62*n),i=Math.min(a,o);e.save(),e.lineCap="round";for(let l=1;l<=126;l++){let f=(l*.618034%1)**3,u=c*(.044+.086*f)+l*.717,d=u-Math.floor(u),g=a*((l*.3817+Math.floor(u)*.137%1+1)%1)+i*(.019*Math.sin(5*d+l)+.035*d),m=o*(.792-d*.83),y=Math.max(.75,i*(85e-5+.0053*f));e.globalAlpha=Math.min(1,p+(l<35?r*.8:0))*k(0,.14,d)*(1-k(.9,1,d))*(.3+.52*f),e.strokeStyle="#cffff8",e.lineWidth=Math.max(.45,y*.18),e.beginPath(),e.arc(g,m,y,3.45,5.22),e.stroke(),e.strokeStyle="#093a4d",e.beginPath(),e.arc(g,m,y,.55,2.78),e.stroke()}e.restore()}function dn(e,a,o,t){if(t.dark){if(e.save(),e.globalCompositeOperation="destination-out",e.globalAlpha=t.dark,t.kind==="lastlight"){let{fire:n}=Fo(a,o),h=n.size*(6.2-4.8*t.coal),s=e.createRadialGradient(n.x,n.y,0,n.x,n.y,h);s.addColorStop(0,`rgba(0,0,0,${t.coal})`),s.addColorStop(.28,`rgba(0,0,0,${.05+.95*t.coal})`),s.addColorStop(1,"#000"),e.fillStyle=s}else e.fillStyle="#000";e.fillRect(0,0,a,o),e.restore()}}function mn(e,a,o,t,n){if(!e?.[3])return 1;let h=Math.abs((a-t*.5)/n-e[0]),s=Math.abs(1-o/n-e[1]),p=Math.max(s,.8660254*h+.5*s)/e[2];return 1-e[3]*(1-k(.97,1.07,p))}export{Qt as a,co as b,Wo as c,zo as d,D as e,_e as f,uo as g,Z as h,Re as i,Fo as j,_o as k,Uo as l,jo as m,go as n,ht as o,Ca as p,qa as q,za as r,Ea as s,Ia as t,Ga as u,Da as v,Oa as w,Ua as x,ja as y,Xa as z,Na as A,jt as B,Va as C,Ya as D,xa as E,an as F,nn as G,Ie as H,ln as I,pn as J,un as K,gn as L,dn as M,mn as N};
