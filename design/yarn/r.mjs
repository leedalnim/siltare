import fs from "fs";
// 실 렌더러: 3D 실 경로 → 높이버퍼 → 꼬임/섬유 결 → 음영
export class Y{
 constructor(w,h,seed=1){this.w=w;this.h=h;const n=w*h;this.z=new Float32Array(n).fill(-1e3);this.s=new Float32Array(n);this.l=new Float32Array(n);this.dx=new Float32Array(n);this.dy=new Float32Array(n);this.c=new Uint8Array(n);this.r=new Float32Array(n);this.sd=seed;this.id=0;this.pid=new Uint16Array(n);}
 rnd(){this.sd=(this.sd*16807)%2147483647;return this.sd/2147483647;}
 tube(P,r,col=0){ // P: [[x,y,z]...]
  const q=[];const g=i=>P[Math.max(0,Math.min(P.length-1,i))];
  for(let i=0;i<P.length-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),L=Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]),n=Math.max(2,Math.ceil(L/1.1));
   for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);q.push([f(0),f(1),f(2)]);}}
  q.push(P[P.length-1]); let s=this.rnd()*200; const id=++this.id;
  for(let i=0;i<q.length;i++){const [x,y,z]=q[i],a=q[Math.max(0,i-2)],b=q[Math.min(q.length-1,i+2)];let dx=b[0]-a[0],dy=b[1]-a[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(i)s+=Math.hypot(x-q[i-1][0],y-q[i-1][1],z-q[i-1][2]);
   const R=r*(1+.05*Math.sin(s*.11+id));
   for(let py=Math.max(0,Math.ceil(y-R));py<=Math.min(this.h-1,y+R);py++)for(let px=Math.max(0,Math.ceil(x-R));px<=Math.min(this.w-1,x+R);px++){const ex=px-x,ey=py-y,e=ex*ex+ey*ey;if(e>R*R)continue;const zz=z+Math.sqrt(R*R-e),k=py*this.w+px;if(zz>this.z[k]){this.z[k]=zz;this.s[k]=s;this.l[k]=(-ex*dy+ey*dx)/R;this.dx[k]=dx;this.dy[k]=dy;this.c[k]=col;this.r[k]=r;this.pid[k]=id;}}}
 }
 out(file,cols,bg=[246,243,240]){const {w,h}=this,n=w*h,o=Buffer.alloc(n*3);
  const zf=new Float32Array(n);let mn=1e9;for(let i=0;i<n;i++)if(this.z[i]>-900)mn=Math.min(mn,this.z[i]);for(let i=0;i<n;i++)zf[i]=this.z[i]>-900?this.z[i]:mn-14;
  const blur=(src,R)=>{const t=new Float32Array(n),d=new Float32Array(n);for(let y=0;y<h;y++){let a=0;for(let x=-R;x<=R;x++)a+=src[y*w+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){t[y*w+x]=a/(2*R+1);a+=src[y*w+Math.min(w-1,x+R+1)]-src[y*w+Math.max(0,x-R)];}}
   for(let x=0;x<w;x++){let a=0;for(let y=-R;y<=R;y++)a+=t[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){d[y*w+x]=a/(2*R+1);a+=t[Math.min(h-1,y+R+1)*w+x]-t[Math.max(0,y-R)*w+x];}}return d;};
  const b1=blur(blur(zf,5),5),b2=blur(blur(zf,14),14);
  const H=(a,b)=>{let v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);},N=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,m=u*u*(3-2*u),k=v*v*(3-2*v);return (H(i,j)*(1-m)+H(i+1,j)*m)*(1-k)+(H(i,j+1)*(1-m)+H(i+1,j+1)*m)*k;};
  for(let i=0;i<n;i++){let c;if(this.z[i]<-900){const a=Math.max(0,Math.min(.38,(b1[i]-zf[i])*.03));c=bg.map(v=>v*(1-a));}
   else{const l=Math.max(-1,Math.min(1,this.l[i])),th=Math.asin(l),s=this.s[i],R=this.r[i],dx=this.dx[i],dy=this.dy[i],nx0=-dy,ny0=dx;
    const ph=s/(R*3.0)+th/Math.PI*1.15,fr=ph-Math.floor(ph),ply=Math.sin(fr*Math.PI),tilt=Math.cos(fr*Math.PI); // 꼬임
    let nl=l*.85+tilt*.38,ns=tilt*.42; let nx=nl*nx0+ns*dx,ny=nl*ny0+ns*dy,nz=Math.sqrt(Math.max(.06,1-Math.min(.94,nx*nx+ny*ny)));
    const fib=N(ph*13+this.pid[i]*7,s*.05+th)-.5,fib2=N(ph*31,s*.12)-.5;
    let d=nx*-.42+ny*-.55+nz*.72; let sh=.40+.62*Math.max(0,d)+.05*nz; sh*=.70+.30*Math.pow(ply,.5); sh*=1+fib*.17+fib2*.12;
    const ao=Math.max(0,Math.min(1,(b1[i]-zf[i])*.045+.05))+Math.max(0,Math.min(.6,(b2[i]-zf[i])*.022)); sh*=1-Math.min(.72,ao);
    c=cols[this.c[i]].map(v=>{const q=v*sh*1.12;return q+Math.max(0,sh-.85)*40;});}
   for(let j=0;j<3;j++)o[i*3+j]=Math.max(0,Math.min(255,c[j]));}
  // 잔털
  for(let k=0;k<n/230;k++){let x=this.rnd()*w,y=this.rnd()*h;const i=(y|0)*w+(x|0);if(this.z[i]<-900)continue;const col=cols[this.c[i]];let a=this.rnd()*6.3;const L=5+this.rnd()*13,al=.10+.16*this.rnd();for(let t=0;t<L;t++){a+=(this.rnd()-.5)*.35;x+=Math.cos(a);y+=Math.sin(a);if(x<0||y<0||x>=w||y>=h)break;const m=((y|0)*w+(x|0))*3;for(let j=0;j<3;j++)o[m+j]=o[m+j]*(1-al)+Math.min(255,col[j]*1.12+14)*al;}}
  fs.writeFileSync(file,Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`),o]));}
}
