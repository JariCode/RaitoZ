/* Shared base for fighters: skeleton, move playback and drawing helpers. */
export type Ctx=CanvasRenderingContext2D;
export interface Pt{x:number;y:number}
export interface Tones{lo:string;mid:string;hi:string}
/* [point, radius, flat end?] */
export type Joint=[Pt,number,number?];
/* A point or a quadratic curve (control point and end point) */
export type Seg=[number,number]|[number,number,number,number];
export interface Body{torso:number;chest:number;sw:number;sd:number;hw:number;thigh:number;shin:number;upper:number;fore:number}

/* Pose: hip (px,py), lean, twists, hands relative to the chest, ankles in the world.
   n = near (rear) side, f = far (front) side. */
export interface Pose{
  px:number;py:number;lean:number;yaw:number;hyaw:number;head:number;
  nhx:number;nhy:number;fhx:number;fhy:number;
  nax:number;nay:number;na:number;nl:number;
  fax:number;fay:number;fa:number;fl:number;
}
/* [duration in seconds, pose, easing] */
export type Keyframe=[number,Pose,(t:number)=>number];

/* Pose between a and b */
export const blend=(a:Pose,b:Pose,k:number)=>{const o={...b};for(const p of Object.keys(b) as (keyof Pose)[])o[p]=lerp(a[p],b[p],k);return o};

/* Solved skeleton: joint positions in the world */
export interface Solved{
  p:Pose;b:number;time:number;ln:number;ha:number;
  pel:Pt;neck:Pt;chest:Pt;head:Pt;knot:Pt;
  ns:Pt;ne:Pt;nw:Pt;fs:Pt;fe:Pt;fw:Pt;
  nh:Pt;nk:Pt;na:Pt;fh:Pt;fk:Pt;fa:Pt;
}

/* ---------- Helpers ---------- */
export const TAU=Math.PI*2, INK='#0a080c';
const sin=Math.sin, cos=Math.cos;
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export const pt=(x:number,y:number):Pt=>({x,y});
export const mix=(a:Pt,b:Pt,t:number)=>pt(lerp(a.x,b.x,t),lerp(a.y,b.y,t));
export const out=(t:number)=>1-(1-t)**3, inn=(t:number)=>t*t, both=(t:number)=>t*t*(3-2*t);

/* Two-bone limb: returns the joint and the end, lengths are always preserved */
export function ik(a:Pt,t:Pt,l1:number,l2:number,dir:number):[Pt,Pt]{
  let dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy)||1;const ux=dx/d,uy=dy/d;
  d=Math.min(Math.max(d,Math.abs(l1-l2)+14),l1+l2-.5);
  const m=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-m*m))*dir;
  return[pt(a.x+ux*m+uy*h,a.y+uy*m-ux*h),pt(a.x+ux*d,a.y+uy*d)];
}

export const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* Progress within the time range a–b */
export const seg=(t:number,a:number,b:number,e:(t:number)=>number=both)=>e(clamp((t-a)/(b-a)));
/* Cubic curve as n points */
export function curve(a:Pt,b:Pt,c:Pt,d:Pt,n:number){const o:Pt[]=[];for(let i=0;i<n;i++){const t=i/(n-1),s=1-t;
  o.push(pt(s*s*s*a.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*d.x,s*s*s*a.y+3*s*s*t*b.y+3*s*t*t*c.y+t*t*t*d.y));}return o}

/* ---------- Cloth ribbons (belt ends, headband) ---------- */
export interface Link{x:number;y:number;ox:number;oy:number}
export type Chain=Link[]&{len:number};
export function chain(n:number,len:number,dx:number):Chain{
  const a:Link[]=[];for(let i=0;i<n;i++)a.push({x:dx*i*len,y:i*len,ox:dx*i*len,oy:i*len});
  return Object.assign(a,{len});
}
export function simulate(c:Chain,ax:number,ay:number,t:number,h:number,wind:number,lift:number,ph:number,carry=.7){
  // the ribbon partly follows its attachment point, so it does not tangle in fast moves
  const mx=(ax-c[0].x)*carry,my=(ay-c[0].y)*carry;
  for(const q of c){q.x+=mx;q.ox+=mx;q.y+=my;q.oy+=my}
  c[0].x=c[0].ox=ax;c[0].y=c[0].oy=ay;
  for(let i=1;i<c.length;i++){const q=c[i],vx=(q.x-q.ox)*.965,vy=(q.y-q.oy)*.965;q.ox=q.x;q.oy=q.y;
    const w=wind*(1+.55*sin(t*2.1+ph)+.5*sin(t*4.7-i*.75+ph));
    q.x+=vx+w*h*h;q.y+=vy+(1500-lift*(1+.3*sin(t*3.3-i*.8+ph)))*h*h;}
  for(let k=0;k<8;k++){
   for(let i=2;i<c.length;i++){const a=c[i-2],b=c[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=c.len*1.86;   // stiffness
    if(d<m){const e=(d-m)/d*.5,w=i===2?0:.5;a.x+=dx*e*w;a.y+=dy*e*w;b.x-=dx*e*(1-w);b.y-=dy*e*(1-w)}}
   for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,e=(d-c.len)/d;
    if(i===1){b.x-=dx*e;b.y-=dy*e}else{a.x+=dx*e/2;a.y+=dy*e/2;b.x-=dx*e/2;b.y-=dy*e/2}}}
}

export function cap(p:Path2D,a:Pt,ra:number,b:Pt,rb:number,flat?:number){                       // tapered capsule
  const d=Math.hypot(b.x-a.x,b.y-a.y)||.01,an=Math.atan2(b.y-a.y,b.x-a.x),
    o=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)));
  const q=new Path2D();q.arc(a.x,a.y,ra,an+o,an-o+TAU);
  if(flat){const x=cos(an),y=sin(an);q.lineTo(b.x+y*rb,b.y-x*rb);q.quadraticCurveTo(b.x+x*7,b.y+y*7,b.x-y*rb,b.y+x*rb);}
  else q.arc(b.x,b.y,rb,an-o,an+o);
  q.closePath();p.addPath(q);
}

/* Skeleton from a pose. idle = 1 at rest (the body sways), 0 during a move. */
export function solve(B:Body,p:Pose,t:number,idle=1):Solved{
  const b=sin(t*2.3);              // breathing
  const s={p,b,time:t,knot:pt(0,-250)} as Solved;
  s.pel=pt(p.px+sin(t*1.15)*3*idle,p.py+b*2.6*idle);
  const ln=p.lean+b*.008;s.ln=ln;
  const up=(k:number)=>pt(s.pel.x+sin(ln)*k,s.pel.y-cos(ln)*k);
  s.neck=up(B.torso+b*2);s.chest=up(B.chest+b*2.6);
  const side=(c:Pt,w:number,y:number,k:number)=>pt(c.x+k*w*cos(y)*cos(ln),c.y+k*w*cos(y)*sin(ln)+(-k)*4);
  s.ns=side(s.chest,B.sw,p.yaw,-1);s.fs=side(s.chest,B.sw,p.yaw,1);
  const hip=up(-15);s.nh=side(hip,B.hw,p.hyaw,-1);s.fh=side(hip,B.hw,p.hyaw,1);
  [s.ne,s.nw]=ik(s.ns,pt(s.chest.x+p.nhx,s.chest.y+p.nhy+b*2*idle),B.upper,B.fore,-1);
  [s.fe,s.fw]=ik(s.fs,pt(s.chest.x+p.fhx,s.chest.y+p.fhy+b*3*idle),B.upper,B.fore,-1);
  [s.nk,s.na]=ik(s.nh,pt(p.nax,p.nay),B.thigh,B.shin,1);
  [s.fk,s.fa]=ik(s.fh,pt(p.fax,p.fay),B.thigh,B.shin,1);
  s.ha=ln*.35+p.head+b*.01;
  s.head=pt(s.neck.x+sin(ln)*14+5,s.neck.y-cos(ln)*14);
  return s;
}

/* ---------- Drawing helpers: used by fighters and story scenes ---------- */
export class Pen{
  g!:Ctx;
  constructor(g?:Ctx){if(g)this.g=g}

  ribbon(c:Pt[],w0:number,w1:number,cols:string[],lo:string[]){
    const g=this.g;
    const n=c.length,A:Pt[]=[],Z:Pt[]=[];
    for(let i=0;i<n;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)],d=Math.hypot(b.x-a.x,b.y-a.y)||1,
      w=lerp(w0,w1,i/(n-1))/2,nx=-(b.y-a.y)/d*w,ny=(b.x-a.x)/d*w;A.push(pt(c[i].x+nx,c[i].y+ny));Z.push(pt(c[i].x-nx,c[i].y-ny));}
    const p=new Path2D();A.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));for(let i=n;i--;)p.lineTo(Z[i].x,Z[i].y);p.closePath();
    g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=6;g.stroke(p);
    for(let i=0;i<n-1;i++){const f=(_:number,m:number,z:string)=>{g.fillStyle=z;g.beginPath();g.moveTo(A[i].x,A[i].y);g.lineTo(A[i+1].x,A[i+1].y);
        const u=mix(A[i+1],Z[i+1],m),v=mix(A[i],Z[i],m);g.lineTo(u.x,u.y);g.lineTo(v.x,v.y);g.closePath();g.fill();
        g.strokeStyle=z;g.lineWidth=.7;g.stroke()};
      const k=(i>>1)%cols.length;f(0,1,cols[k]);f(0,.34,lo[k]);}
  }

  shape(p:Path2D,c:{lo:string},inner:()=>void,w=7){const g=this.g;                        // outline + shadow + highlight
    g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=w;g.stroke(p);g.fillStyle=c.lo;g.fill(p);
    g.save();g.clip(p);inner();g.restore();
  }
  limb(pts:Joint[],c:Tones){const g=this.g;                                 // pts: [point, radius, flat end?]
    const p=new Path2D();for(let i=1;i<pts.length;i++)cap(p,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],pts[i][2]);
    this.shape(p,c,()=>{
      for(const [k,ox,oy,col] of [[.86,.2,-.24,c.mid],[.2,.5,-.56,c.hi]] as const){
        const q=new Path2D(),m=pts.map(([a,r]):[Pt,number]=>[pt(a.x+r*ox,a.y+r*oy),r*k]);
        for(let i=1;i<m.length;i++)cap(q,m[i-1][0],m[i-1][1],m[i][0],m[i][1]);g.fillStyle=col;g.fill(q);}
    });
  }
  line(col:string,w:number,...a:Seg[]){const g=this.g;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();
    for(let i=0;i<a.length;i++){const q=a[i];q.length===2?(i?g.lineTo(...q):g.moveTo(...q)):g.quadraticCurveTo(...q)}g.stroke()}
  poly(col:string,...a:Seg[]){const g=this.g;g.fillStyle=col;g.beginPath();a.forEach((q,i)=>q.length===2?(i?g.lineTo(...q):g.moveTo(...q)):g.quadraticCurveTo(...q));g.closePath();g.fill()}
  folds(j:Pt,a:Pt,b:Pt,c:Tones){                              // cloth folds at a joint
    const u=Math.atan2(a.y-j.y,a.x-j.x),v=Math.atan2(b.y-j.y,b.x-j.x);
    let m=Math.atan2(sin(u)+sin(v),cos(u)+cos(v));
    for(const d of[-.5,0,.5])this.line(d?INK:c.hi,d?2.6:2,[j.x+cos(m+d)*24,j.y+sin(m+d)*24],[j.x+cos(m+d)*12,j.y+sin(m+d)*12,j.x+cos(m+d*3)*5,j.y+sin(m+d*3)*5]);
  }
  at(q:Pt,a:number,f:()=>void,sx=1,sy=1){const g=this.g;g.save();g.translate(q.x,q.y);g.rotate(a);g.scale(sx,sy);f();g.restore()}

  /* ---------- Body parts of a fighter in a gi ---------- */
  foot(q:Pt,a:number,len:number,c:Tones){
    this.at(q,a,()=>{
      const p=new Path2D('M-13,-14 C-15,0 -22,8 -19,18 Q-16,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q18,-3 13,-14 Z');
      this.shape(p,c,()=>{this.poly(c.mid,[-10,-16],[-10,14],[52,16],[52,-16]);this.poly(c.hi,[4,-14],[14,2,40,9],[34,2],[14,-4,12,-14]);});
      for(const x of[38,44,49])this.line(INK,1.8,[x,10+(x-38)*.35],[x-2,16]);
    },Math.max(.3,Math.abs(len))*Math.sign(len||1),1);
  }
  giLeg(h:Pt,k:Pt,a:Pt,ang:number,len:number,c:Tones,sk:Tones){
    this.limb([[mix(k,a,.6),12],[a,12]],sk);
    this.foot(a,ang,len,sk);
    const hem=mix(k,a,.87);
    this.limb([[h,34],[k,29],[hem,29,1]],c);
    this.folds(k,h,hem,c);
    const d=Math.atan2(a.y-k.y,a.x-k.x);
    this.at(hem,d,()=>this.line(c.hi,2,[-7,-25],[-2,0,-7,25]));
  }
  /* Local x = forearm direction, -y = thumb side.
     The right (near) hand is seen from the back, so the thumb is hidden.
     The left (far) hand is seen from the palm side: the thumb locks the fingers. */
  fist(q:Pt,a:number,c:Tones,palm?:boolean){
    this.at(q,a,()=>{
      const p=new Path2D('M-9,-11 Q2,-18 14,-19 L27,-19 Q34,-18 34,-10 Q38,-6 35,-1 Q38,4 34,8 Q34,16 27,17 L12,17 Q0,15 -9,11 Z');
      this.shape(p,c,()=>{this.poly(c.mid,[-10,-22],[40,-22],[40,9],[10,10],[-10,6]);this.poly(c.hi,[4,-22],[38,-22],[38,-12],[16,-12]);});
      if(palm){
        for(const y of[-9.5,-.5,8.5])this.line(INK,2,[13,y],[33,y+.5]);      // bent fingers
        this.line(INK,2,[12,-4],[10,6,13,15]);                                // fingertips in the palm
        const t=new Path2D('M-3,-15 Q7,-22 15,-15 Q22,-8 23,1 Q22,8 16,6 Q12,0 7,-4 Q0,-6 -3,-15 Z');
        this.shape(t,c,()=>{this.poly(c.mid,[-4,-22],[26,-22],[26,10],[17,6],[8,-6]);},4.5);
        this.line(INK,1.6,[17,1],[20,-1,22,1]);                               // nail
      }else{
        for(const y of[-10,-1,8])this.line(INK,2,[24,y],[34,y]);              // gaps between the knuckles
        for(const y of[-14,-5.5,3.5])this.line(c.lo,2,[21,y-2],[18,y,21,y+3]);
      }
    });
  }
  giArm(s:Pt,e:Pt,w:Pt,c:Tones,sk:Tones,palm?:boolean){
    const d=Math.atan2(w.y-e.y,w.x-e.x);
    this.limb([[e,17],[w,12]],sk);
    this.fist(w,d,sk,palm);
    const cuff=mix(e,w,.56);
    this.limb([[s,30],[e,24],[cuff,25,1]],c);
    this.folds(e,s,cuff,c);
    this.at(cuff,d,()=>this.line(c.hi,2,[-7,-21],[-2,0,-7,21]));
  }
  /* Jacket hem: a panel over each thigh, follows the leg during kicks too */
  giSkirt(s:Solved,h:Pt,k:Pt,c:Tones){
    const w=pt(s.pel.x+sin(s.ln)*20,s.pel.y-cos(s.ln)*20),e=mix(h,k,.46),d=Math.atan2(k.y-h.y,k.x-h.x);
    this.limb([[w,38],[h,39],[e,41+sin(s.time*2.1),1]],c);
    this.at(e,d,()=>{this.line(c.hi,2,[-7,-36],[-2,0,-7,36]);this.line(INK,2.4,[-34,8],[-20,11,-9,7]);});
  }
}

export abstract class Fighter<M extends string> extends Pen{
  pose!:Solved;                    // latest pose, set by update
  protected move:M|null=null;
  private next:M|null=null;
  private start:Pose;              // pose the current move starts from
  private last:Pose;
  protected mt=0;
  private acc=0;
  private ready=false;

  constructor(private body:Body,private stance:Pose,private moves:Record<M,Keyframe[]>){super();this.start=this.last=stance}

  /* Fighter appearance */
  protected abstract paint(s:Solved):void;
  /* One simulation step for the cloth (h seconds) */
  protected abstract cloth(s:Solved,time:number,h:number):void;

  get busy(){return this.move!==null}

  /* Starts a move. A move pressed during another one waits for its turn. */
  act(n:M){if(this.move){this.next=n;return}this.move=n;this.mt=0;this.start=this.stance}
  /* Interrupts everything and starts a move from the present pose, for example when hit */
  protected react(n:M){this.move=n;this.next=null;this.mt=0;this.start=this.last}

  update(dt:number,time:number){
    const h=1/120,knot=this.pose?.knot;
    this.pose=this.nextPose(dt,time);
    if(knot)this.pose.knot=knot;                     // the knot position updates when drawing
    if(!this.ready){this.ready=true;for(let i=0;i<240;i++)this.cloth(this.pose,time,h)}
    for(this.acc+=dt;this.acc>h;this.acc-=h)this.cloth(this.pose,time,h);
  }

  draw(g:Ctx){this.drawPose(g,this.pose)}

  /* Draws a given pose without playing moves */
  drawPose(g:Ctx,s:Solved){this.g=g;this.paint(s)}

  /* Skeleton for a pose at the given time */
  solveAt(p:Pose,time:number,idle=1):Solved{return solve(this.body,p,time,idle)}

  /* Changes the pose of a move or stance, for example while walking */
  protected posture(p:Pose,_dt:number):Pose{return p}

  private nextPose(dt:number,time:number){
    this.last=this.currentPose(dt);const p=this.posture(this.last,dt);return this.solveAt(p,time,this.move?0:1);
  }

  private currentPose(dt:number):Pose{
    if(!this.move)return this.stance;
    this.mt+=dt;let t=this.mt,from=this.start;
    for(const [d,to,e] of this.moves[this.move]){
      if(t<d)return blend(from,to,e(t/d));
      t-=d;from=to;}
    this.move=this.next;this.next=null;this.mt=0;this.start=this.stance;return this.stance;
  }
}
