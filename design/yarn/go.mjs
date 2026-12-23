import {Y} from "./r.mjs"; const S=720,T=720,PI=Math.PI;
const cl={g:[150,166,190],n:[62,86,140],m:[226,172,66],i:[236,226,204],r:[190,92,96],s:[128,152,124]};
// 대바늘: 코마다 겉(1)/안(-1), 칸마다 x 이동(dx)과 높이(dz)
function knit(file,{W=72,C=52,r=15.4,f=()=>1,col=()=>0,off=null,cols,edge=0}){const y=new Y(S,T);const NR=Math.ceil(T/C)+3,NC=Math.ceil(S/W)+3;
 for(let R=-2;R<NR;R++){const P=[];const N=28;for(let i=-2*N;i<=NC*N;i++){const u=i/N,k=Math.floor(u),t=(u-k)*2*PI;const kp=f(k,R),near=u-k<.5?f(k-1,R):f(k+1,R),e=Math.min(1,Math.min(u-k,1-(u-k))*5),sg=kp*(.5+.5*e)+near*(.5-.5*e);
  let x=W*(u-.0)-W*.235*-Math.sin(2*t)*1,yy=T-R*C+(-(-Math.cos(t)))*C*.86-0,z=-(r*.62)*Math.cos(2*t)*sg+sg*r*.3; if(off){const o=off(k,R+(1-Math.cos(t))/2,u-k);x+=o[0]*W;z+=o[1];}
  P.push([x-W,yy,z,k]);}
  // 색이 바뀌는 단 처리: 코마다 잘라서
  let a=0;while(a<P.length-1){const c=col(P[a][3],R);let b=a;while(b<P.length-1&&col(P[b][3],R)===c)b++;y.tube(P.slice(a,b+1),r,c);a=b;}}
 y.out(file,cols);}
knit("yarn/stock.ppm",{cols:[cl.g]});
knit("yarn/rib.ppm",{cols:[cl.g],f:k=>((k%4)+4)%4<2?1:-1});
knit("yarn/garter.ppm",{cols:[cl.g],C:40,f:(k,R)=>R%2?1:-1});
knit("yarn/seed.ppm",{cols:[cl.g],f:(k,R)=>(k+R)&1?1:-1});
{const m=(a,n)=>((a%n)+n)%n;knit("yarn/cable.ppm",{W:50,C:37,r:11,cols:[cl.i],f:k=>m(k,7)<4?1:-1,off:(k,ry)=>{const c=m(k,7);if(c>3)return[0,-9];const p=m(ry,6)/6,e=p<.12?0:p>.88?1:(1-Math.cos((p-.12)/.76*PI))/2,b=Math.sin(e*PI);return c>=2?[-2*e,8-13*b]:[2*e,8+17*b];}});}
{const pat=["..X...X.",".XXX.XXX","XXXXXXXX",".XXXXXX.","..XXXX..","...XX...","........","X.X.X.X.","........"];knit("yarn/fairisle.ppm",{cols:[cl.i,cl.n],W:45,C:35,r:10.6,col:(k,R)=>{const m=(a,n)=>((a%n)+n)%n;return pat[8-m(R,9)][m(k,8)]==="X"?1:0}});}
// 코바늘
function rowTop(y,pts,r,c,w){ // pts: 윗선 위 코 위치들 [x,y] 진행방향; 사슬 V
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,q=(t,o,z)=>[a[0]+dx*t+nx*o,a[1]+dy*t+ny*o,z+(a[2]||0)];
  y.tube([q(-.12,1,2),q(.25,-r*1.0,7),q(.75,-r*1.15,11),q(1.18,-r*.45,9),q(1.38,0,3)],r*.92,c);
  y.tube([q(-.12,-1,2),q(.25,r*1.0,9),q(.75,r*1.15,13),q(1.18,r*.45,11),q(1.38,0,3)],r*.92,c);}}
function post(y,x0,y0,x1,y1,r,c,wraps,z=0,fat=1){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,q=(t,o,zz)=>[x0+dx*t+nx*o,y0+dy*t+ny*o,zz+z];
 const o=r*.95*fat;const j=()=> (y.rnd()-.5)*r*.18;
 y.tube([q(-.10,-o*.3,-6),q(.12,-o+j(),2),q(.4,-o*.95+j(),4),q(.7,-o*.8,3),q(1.02,-o*.5,1)],r,c);
 y.tube([q(-.10,o*.3,-6),q(.12,o+j(),2),q(.4,o*.95+j(),4),q(.7,o*.8,3),q(1.02,o*.5,1)],r,c);
 for(let k=0;k<wraps;k++){const t=(k+.62)/(wraps+.35),h=Math.min(.3,.95*r*2/L);y.tube([q(t-h*.9,o*1.75,-3),q(t-h*.5,o*1.15,8),q(t,0,12.5),q(t+h*.5,-o*1.15,8),q(t+h*.9,-o*1.75,-3)],r*.95,c);}}
function fabric(file,{w,h,r,wraps,cols,col=()=>0}){const y=new Y(S,T);for(let R=-1;R*h<T+h;R++){const yb=T-R*h,c=col(R),pts=[];for(let i=-2;i*w<S+2*w;i++){const x=i*w+(R&1?w*.5:0);post(y,x,yb+2,x+w*.06,yb-h+r*.9,r,c,wraps);pts.push([x-w*.42,yb-h,2]);}rowTop(y,pts,r,c);}y.out(file,cols);}
fabric("yarn/sc.ppm",{w:62,h:60,r:12.6,wraps:0,cols:[cl.g]});
fabric("yarn/dc.ppm",{w:58,h:126,r:11.8,wraps:1,cols:[cl.g]});
fabric("yarn/hdc.ppm",{w:60,h:88,r:12.2,wraps:1,cols:[cl.s]});
fabric("yarn/stripe.ppm",{w:62,h:60,r:12.6,wraps:0,cols:[cl.g,cl.n,cl.m],col:R=>[0,0,0,1,1,2,2][((R%7)+7)%7]});
{const y=new Y(S,T),r=6.6,w=180,h=74;for(let R=-1;R*h<T+2*h;R++){const yb=T-R*h;for(let i=-1;i*w<S+w;i++){const cx=i*w+(R&1?w/2:0)+20,top=[],A=66;for(let k=0;k<=6;k++){const a=PI*(1-(k/6)*.92-.04),x=cx+Math.cos(a)*A*1.12,yy=yb-Math.sin(a)*A-6;post(y,cx+(k-3)*3.2,yb-2,x,yy,r,0,1,k===3?2:0,.9);top.push([x,yy,3]);}
  const e=top;const ext=[[e[0][0]-10,e[0][1]+16,2],...e,[e[6][0]+10,e[6][1]+16,2]];rowTop(y,ext.map((p,i)=>{return p}),r*.85,0);post(y,cx+w/2,yb-2,cx+w/2,yb-26,r,0,0,4);}}
 y.out("yarn/shell.ppm",[cl.r]);}
{const y=new Y(S,T),r=6.2,c=S/2;const cz=[2,1,0,1];const ring=[];for(let k=0;k<=10;k++)ring.push([c+Math.cos(k/10*2*PI)*22,c+Math.sin(k/10*2*PI)*22,0]);rowTop(y,ring,r,2);
 for(let n=1;n<=5;n++){const a=26+(n-1)*58,b=a+56,co=[2,1,0,1,0][n-1];for(let s=0;s<4;s++){const ca=Math.cos(s*PI/2),sa=Math.sin(s*PI/2),R=(x,v)=>[c+x*ca-v*sa,c+x*sa+v*ca];const top=[];const g=n+1,span=b*2;for(let k=0;k<g;k++){const t=k/(g-1),cen=n===1?(k?1:-1)*a*.75:-a+2*a*t, tc=-b+2*b*t;for(let j=-1;j<=1;j++){let bx=cen+j*3,by=-a+2,tx=(k===0?-b+30:k===g-1?b-30:tc)+j*17,ty=-b+r;if(k===0&&j<0){tx=-b+12;}if(k===g-1&&j>0){tx=b-12;}const p=R(bx,by),q=R(tx,ty);post(y,p[0],p[1],q[0],q[1],r,co,1,0,.95);top.push([...R(tx-8,ty-r*.8),2]);}}
   top.push([...R(b-2,-b+4),2]);top.unshift([...R(-b+2,-b+4),2]);rowTop(y,top,r*.88,co);}}
 y.out("yarn/granny.ppm",[cl.n,cl.m,cl.r]);}
{const y=new Y(S,T),r=6,u=60;const m=["............","............",".X.X........",".XXX.....X..",".XXX......X.",".XXXXXXX..X.","..XXXXXXXXX.","..XXXXXXXX..","..XX...XX...","..X.X..X.X..","............","............"];
 for(let R=0;R<13;R++){const yb=R*u;const pts=[];for(let i=-1;i<=S/20+1;i++)pts.push([i*20-6,yb,2]);rowTop(y,pts,r*.72,0);if(R<12)for(let i=0;i<=12;i++){post(y,i*u,yb+u,i*u,yb+4,r*.92,0,1,0,.85);if(m[R][i]==="X")for(const d of [20,40])post(y,i*u+d,yb+u,i*u+d,yb+4,r*.92,0,1,0,.85);}}
 y.out("yarn/filet.ppm",[cl.i],[96,84,104]);}
