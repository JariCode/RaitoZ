/* Raito: appearance, poses and moves. */
import {Fighter,INK,TAU,blend,both,chain,clamp,inn,lerp,mix,out,pt,simulate} from './Fighter';
import type {Body,Keyframe,Pose,Pt,Solved,Tones} from './Fighter';

const sin=Math.sin, cos=Math.cos;

/* ---------- Colours ---------- */
export const GI:Tones={lo:'#12121a',mid:'#23242f',hi:'#4b4e62'};        // black gi
export const GIFAR:Tones={lo:'#0d0d13',mid:'#181921',hi:'#33353f'};     // far side
export const SKIN:Tones={lo:'#a5603f',mid:'#d9935f',hi:'#f6c48d'};
export const SKINFAR:Tones={lo:'#8a4d35',mid:'#b87649',hi:'#d79a66'};
export const RED='#c9202c';
export const REDLO='#8c1320', WHITE='#f8f0e2', WHITELO='#c9b8a6';

/* ---------- Measurements, poses and moves ---------- */
export type RaitoMove='punch'|'kick'|'high'|'tough'|'stepKick'|'leap'|'hurtHead'|'hurtBody'|'fall';
export const B:Body={torso:165,chest:142,sw:64,sd:42,hw:30,thigh:132,shin:126,upper:90,fore:84};

export const STANCE:Pose={px:-8,py:-236,lean:.1,yaw:.72,hyaw:.8,head:.02,
  nhx:46,nhy:12,fhx:130,fhy:-22, nax:-112,nay:-38,na:.38,nl:1, fax:92,fay:-25,fa:0,fl:1};
export const P=(o:Partial<Pose>):Pose=>({...STANCE,...o});
// front kick with the ball of the foot, toes up
const KICK:Keyframe[]=[
  [.08,P({px:8,py:-228,lean:.14,yaw:.8,nhx:34,nhy:14}),both],
  [.15,P({px:44,py:-250,lean:-.12,yaw:1,hyaw:1.1,head:.06,nhx:6,nhy:44,fhx:92,fhy:-20,nax:112,nay:-172,na:-.3,fl:.8}),both],
  [.09,P({px:56,py:-258,lean:-.38,yaw:.95,hyaw:1.35,head:.22,nhx:-66,nhy:92,fhx:78,fhy:-16,nax:290,nay:-362,na:-1.85,fl:.6}),out],
  [.14,P({px:59,py:-258,lean:-.4,yaw:.95,hyaw:1.35,head:.22,nhx:-68,nhy:94,fhx:78,fhy:-16,nax:293,nay:-364,na:-1.85,fl:.6}),both],
  [.12,P({px:44,py:-250,lean:-.14,yaw:1,hyaw:1.1,head:.08,nhx:2,nhy:48,fhx:92,fhy:-20,nax:114,nay:-170,na:-.3,fl:.8}),both],
  [.22,STANCE,both]
];
/* Player's crouch, held as long as the key is down */
const CROUCH=P({px:-34,py:-158,lean:.72,head:-.1,nhx:62,nhy:-26,fhx:98,fhy:-46});
/* Walking: length of a full step and speeds, units per second */
const STEP=80,FORWARD=300,BACK=250,AIR=330;
const TAKE_OFF=.09,LANDING=.51;    // the feet are off the floor between these times of the jump

/* Blocking, held as long as the key is down. The arms go where the blow is coming from. */
export type Threat='body'|'head'|'above';
const GUARDS:Record<Threat,Pose>={
  body:P({px:2,lean:.1,nhx:80,nhy:-4,fhx:98,fhy:-22}),
  head:P({px:2,lean:.08,nhx:66,nhy:-74,fhx:84,fhy:-96}),
  above:P({px:-2,py:-214,lean:.04,head:-.14,nhx:58,nhy:-112,fhx:84,fhy:-104})};   // arms crossed above the head
const MOVES:Record<RaitoMove,Keyframe[]>={
  leap:[                                            // straight jump: push off, knees up, land softly
    [TAKE_OFF,P({py:-176,lean:.26,nhx:34,nhy:44,fhx:104,fhy:26}),both],
    [.21,P({px:0,py:-412,lean:.06,nhx:52,nhy:-6,fhx:122,fhy:-34,nax:-74,nay:-236,na:.7,fax:76,fay:-222,fa:.3}),out],
    [LANDING-TAKE_OFF-.21,P({px:0,py:-232,lean:.12,nax:-100,nay:-34,na:.3}),inn],
    [.08,P({py:-184,lean:.26,nhx:44,nhy:24,fhx:116,fhy:0}),out],
    [.15,STANCE,both]],
  punch:[
    [.09,P({px:-20,py:-230,lean:.04,yaw:.5,hyaw:.65,nhx:-6,nhy:22,fhx:116}),both],
    [.085,P({px:26,py:-226,lean:.24,yaw:1.95,hyaw:1.5,head:-.08,nhx:210,nhy:-16,fhx:46,fhy:-16,nax:-104,nay:-46,na:.62}),out],
    [.13,P({px:29,py:-225,lean:.25,yaw:2,hyaw:1.52,head:-.08,nhx:212,nhy:-16,fhx:44,fhy:-16,nax:-104,nay:-46,na:.62}),both],
    [.13,P({px:10,py:-230,lean:.16,yaw:1.3,hyaw:1.1,nhx:96,nhy:-2,fhx:96,fhy:-28,nax:-108,nay:-42,na:.48}),both],
    [.16,STANCE,both]],
  kick:KICK,
  // the same kick with a step forward, for a long-legged opponent
  stepKick:KICK.map(([d,q,e],i):Keyframe=>i===KICK.length-1?[d,q,e]:[d,{...q,px:q.px+32,nax:q.nax+(i?32:0),fax:q.fax+32},e]),
  high:[                                            // high punch with a step forward
    [.09,P({px:0,py:-232,lean:.06,yaw:.5,hyaw:.65,nhx:-6,nhy:22,fhx:116,fax:118,fay:-40}),both],
    [.085,P({px:72,py:-226,lean:.27,yaw:1.95,hyaw:1.5,head:-.08,nhx:212,nhy:-50,fhx:46,fhy:-16,nax:-62,nay:-46,na:.62,fax:134}),out],
    [.14,P({px:75,py:-225,lean:.28,yaw:2,hyaw:1.52,head:-.08,nhx:214,nhy:-50,fhx:44,fhy:-16,nax:-62,nay:-46,na:.62,fax:134}),both],
    [.16,P({px:30,py:-230,lean:.14,yaw:1.3,hyaw:1.1,nhx:96,nhy:-2,fhx:96,fhy:-28,nax:-86,nay:-46,na:.48,fax:112,fay:-36}),both],
    [.18,STANCE,both]],
  tough:[                                           // barely notices the hit
    [.05,P({px:-14,lean:.03,head:-.06}),out],[.2,STANCE,both]],
  hurtHead:[                                        // the head snaps back, the guard opens
    [.07,P({px:-36,py:-230,lean:-.2,yaw:.5,hyaw:.7,head:-.4,nhx:12,nhy:34,fhx:112,fhy:16}),out],
    [.13,P({px:-42,py:-226,lean:-.24,yaw:.46,hyaw:.7,head:-.34,nhx:2,nhy:48,fhx:104,fhy:32}),both],
    [.17,P({px:-24,py:-226,lean:.06,head:.12,nhx:40,nhy:22,fhx:118,fhy:-6}),both],[.18,STANCE,both]],
  hurtBody:[                                        // folds over the hit
    [.07,P({px:-50,py:-224,lean:.42,yaw:.9,head:.28,nhx:74,nhy:58,fhx:96,fhy:62}),out],
    [.15,P({px:-56,py:-214,lean:.48,yaw:.86,head:.24,nhx:58,nhy:78,fhx:78,fhy:84}),both],
    [.18,P({px:-28,py:-224,lean:.2,head:.1,nhx:50,nhy:36,fhx:112,fhy:6}),both],[.18,STANCE,both]],
  fall:[                                            // hit in the air: drops down off balance
    [.26,P({px:-30,py:-204,lean:-.12,head:-.24,nhx:6,nhy:36,fhx:118,fhy:8,nax:-112,nay:-36}),inn],
    [.1,P({px:-26,py:-176,lean:.34,head:.14,nhx:50,nhy:40,fhx:108,fhy:24}),out],[.24,STANCE,both]],
};

/* Position of the headband knot behind the head */
export const tieAt=(s:Solved)=>{const x=-40,y=-61,c=cos(s.ha),n=sin(s.ha);return pt(s.head.x+x*c-y*n,s.head.y+x*n+y*c)};

export class Raito extends Fighter<RaitoMove>{
  private belt=[chain(8,12.5,-.2),chain(7,12.5,.3)];
  /* 0 = eyes closed, 1 = open. Only story scenes change this. */
  eyeOpen=1;
  band=[chain(9,12,-1),chain(8,11,-1)];

  constructor(){super(B,STANCE,MOVES)}

  /* What the player asks for: direction -1, 0 or 1, crouching and blocking */
  go={x:0,down:false,guard:false};
  /* Where the opponent's blow is coming from */
  threat:Threat='body';
  /* Place on the stage and the limits of walking */
  x=0;
  room:[number,number]=[0,0];
  private step=0;                  // distance walked in the current step, 0–STEP
  private stride=0;                // how much of the step shows, 0–1
  private heading=0;
  private low=0;                   // 0 = standing, 1 = crouching
  shield=0;                        // 0 = arms down, 1 = blocking
  private cover=GUARDS.body;
  private jolt=0;                  // push of a blocked blow, 1 → 0

  get crouching(){return this.low>.6}
  get blocking(){return this.shield>.6}
  private get hurt(){return this.move==='hurtHead'||this.move==='hurtBody'||this.move==='fall'}

  /* Does a blow at q touch the head, body or thighs? q is measured from RaitoZ's place. */
  touches(q:Pt){
    const s=this.pose,near=(a:Pt,b:Pt,r:number)=>{const x=b.x-a.x,y=b.y-a.y,k=clamp(((q.x-a.x)*x+(q.y-a.y)*y)/(x*x+y*y||1));return Math.hypot(a.x+x*k-q.x,a.y+y*k-q.y)<r};
    const top=pt(s.head.x+4+sin(s.ha)*60,s.head.y-cos(s.ha)*60);
    if(this.blocking&&(near(s.fe,s.fw,40)||near(s.ne,s.nw,40)))return true;
    return near(s.head,top,54)||near(s.pel,s.neck,66)||near(s.pel,s.nk,44)||near(s.pel,s.fk,44);
  }
  /* Takes a blow at q: the arms stop it when blocking, otherwise the reaction depends on where it lands */
  takeHit(q:Pt,light=false){
    if(this.blocking)this.jolt=light?.4:1;
    else if(this.move==='leap'&&this.mt>TAKE_OFF&&this.mt<LANDING)this.react('fall');
    else if(!light)this.react(q.y<this.pose.neck.y+24?'hurtHead':'hurtBody');
    else if(!this.move)this.react('tough');
  }

  protected posture(p:Pose,dt:number):Pose{
    const {go}=this,air=this.move==='leap'&&this.mt>TAKE_OFF&&this.mt<LANDING,walking=!this.move&&!go.down&&!go.guard&&this.low<.3;
    this.low=clamp(this.low+(go.down&&!this.move?dt:-dt)/.11);
    this.shield=clamp(this.shield+(go.guard&&!this.move?dt:-dt)/.09);
    this.cover=this.shield?blend(this.cover,GUARDS[this.threat],Math.min(1,dt*20)):GUARDS[this.threat];
    // a started step is finished before stopping, so the feet do not slide
    const finishing=walking&&!go.x&&this.step>0,dir=finishing?this.heading:walking||air?go.x:0;
    const x=clamp(this.x+dir*dt*(air?AIR:dir>0?FORWARD:BACK),...this.room),d=x-this.x;this.x=x;
    if(walking&&d){
      const s=this.step+d;this.heading=dir;
      this.stride=this.step?Math.min(1,this.stride+dt*10):1;
      this.step=finishing&&(s<=0||s>=STEP)?0:(s+STEP)%STEP;
    }else{this.stride=Math.max(0,this.stride-dt*10);if(!this.stride)this.step=0}
    if(this.hurt&&this.mt<.25)this.x=clamp(this.x-dt*300*(1-this.mt/.25),...this.room);      // the hit pushes back
    if(this.shield)p=blend(p,this.cover,both(this.shield));
    if(this.low)p=blend(p,CROUCH,both(this.low));
    if(this.jolt){
      this.x=clamp(this.x-dt*190*this.jolt,...this.room);
      p={...p,px:p.px-26*this.jolt,lean:p.lean-.12*this.jolt};this.jolt=Math.max(0,this.jolt-dt/.3);
    }
    return this.step?this.stepPose(p):p;
  }

  /* The front foot moves during the first half of a step and the rear foot during the second. The other one stays in place on the floor. */
  private stepPose(p:Pose):Pose{
    const u=this.step/STEP,k=this.stride,front=clamp(u*2),rear=clamp(u*2-1),lift=(v:number)=>16*k*sin(Math.PI*v);
    return{...p,py:p.py-(lift(front)+lift(rear))*.25,
      fax:p.fax+(both(front)-u)*STEP*k,fay:p.fay-lift(front),nax:p.nax+(both(rear)-u)*STEP*k,nay:p.nay-lift(rear)};
  }

  /* Point where the current attack hits */
  hitPoint(s:Solved){return this.move==='stepKick'?pt(s.na.x+34,s.na.y-6):pt(s.nw.x+40,s.nw.y-4)}

  protected cloth(s:Solved,time:number,h:number){
    const tie=tieAt(s),kn=s.knot,carry=this.move==='leap'?.95:.7;   // no tangles in a jump
    this.belt.forEach((c,i)=>simulate(c,kn.x+(i?5:-5),kn.y+6,time,h,i?70:-110,0,i*2,carry));
    this.band.forEach((c,i)=>simulate(c,tie.x,tie.y+i*4,time,h,-1250+i*250,650,i*1.7,carry));
  }

  /* ---------- Body parts ---------- */
  private torso(s:Solved){
    const g=this.g;
    const {yaw,hyaw}=s.p,T=B.torso+s.b*2,C=B.chest;
    const wd=(w:number,d:number,y:number)=>Math.hypot(w*cos(y),d*sin(y));
    const ch=wd(B.sw+8,B.sd+4,yaw)*(1+s.b*.018),wa=wd(44,37,lerp(yaw,hyaw,.5)),hp=wd(52,44,hyaw);
    const fx=sin(yaw)*.72*ch, wx=sin(hyaw)*.62*wa;        // centre line of the chest and waist
    this.at(s.pel,s.ln,()=>{
      // chest
      const t=new Path2D();t.moveTo(-wa,-20);t.bezierCurveTo(-wa-3,-60,-ch-2,-80,-ch,-C+6);
      t.quadraticCurveTo(-ch*.8,-C-18,-18,-T-7);t.lineTo(20,-T-5);t.quadraticCurveTo(ch*.8,-C-16,ch,-C+6);
      t.bezierCurveTo(ch+2,-80,wa+4,-60,wa,-20);t.closePath();
      this.shape(t,GI,()=>{
        this.poly(GI.mid,[-ch*.35,-T-10],[-ch*.75,-80,-wa*.35,-10],[wa+10,-10],[ch+10,-80],[ch+10,-T]);
        this.poly(GI.hi,[ch*.55,-C-20],[ch+6,-C-4],[ch+6,-92],[ch*.8,-96,ch*.86,-C+4]);
        this.line(INK,2.6,[-wa+4,-32],[-wa*.5,-44,-wa*.3,-62]);this.line(INK,2.4,[wa-4,-34],[wa*.7,-44,wa*.62,-58]);
      });
      // the neck stays inside the collar: back collar, neck, skin in the neckline, lapels on top
      const nx=fx*.35,top=-T-15;
      const lap=(a:[number,number],b:[number,number],c:[number,number],d?:number)=>{g.lineCap='round';for(const[col,w]of[[INK,20],['#353746',14]] as const){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.stroke()}
        if(d)this.line('#62667c',2,[a[0]+d,a[1]],[b[0]+d,b[1],c[0]+d,c[1]])};
      lap([nx-21,top],[nx,top-16],[nx+23,top]);
      const hx=s.head.x-s.pel.x,hy=s.head.y-s.pel.y,c=cos(s.ln),n=sin(s.ln);      // head in torso coordinates
      this.limb([[pt(nx,-T-4),18],[pt(hx*c+hy*n-2,hy*c-hx*n-16),20]],SKIN);
      g.save();const area=new Path2D(t);area.rect(nx-34,-T-40,70,48);g.clip(area);
      this.poly(SKIN.lo,[nx-17,-T-6],[nx+18,-T-6],[fx+2,-98]);
      this.poly(SKIN.mid,[nx-7,-T-8],[nx+18,-T-8],[fx+3,-106]);
      this.line(SKIN.lo,2.5,[nx+4,-T+8],[fx-2,-118]);
      lap([nx-21,top],[fx-16,-120],[wx+22,-22],4);
      lap([nx+23,top],[fx+10,-112],[wx-20,-22],4);
      g.restore();
      // red and white belt
      const bt=new Path2D(`M${-wa-4},-36 Q0,-24 ${wa+4},-36 L${wa+5},-13 Q0,0 ${-wa-5},-13 Z`);
      this.shape(bt,{lo:WHITE},()=>{
        const n=9;for(let i=0;i<n;i++){const u=(x:number)=>wx+(wa+12)*sin(Math.max(-1.57,Math.min(1.57,x))),a=(i-n/2)*.42,x0=u(a),x1=u(a+.42);if(x1-x0<3)continue;
          g.fillStyle=i%2?WHITE:RED;g.fillRect(x0,-44,x1-x0+.5,50);}
        this.poly('#3a0a1438',[-wa-8,-16],[0,-4,wa+8,-16],[wa+8,4],[-wa-8,4]);});
    });
    s.knot=pt(s.pel.x+wx*cos(s.ln)+18*sin(s.ln),s.pel.y-18*cos(s.ln)+wx*sin(s.ln));
  }
  private knot(s:Solved){
    this.at(s.knot,s.ln,()=>{const p=new Path2D('M-15,-9 Q0,-16 15,-9 L13,9 Q0,15 -13,9 Z');
      this.shape(p,{lo:RED},()=>{this.poly(WHITE,[-16,-14],[-3,-14],[6,16],[-16,16]);this.poly('#3a0a1433',[-16,4],[16,4],[16,16],[-16,16])},6);
      this.line(INK,2.2,[-3,-11],[6,11]);});
  }
  private head(s:Solved){
    const g=this.g,pain=this.hurt&&this.mt<.36;
    this.at(s.head,s.ha,()=>{
      const F=(c:string,d:string)=>{g.fillStyle=c;g.fill(new Path2D(d))},L=(c:string,w:number,d:string)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))};
      const BR='#6b3422';                                         // soft brush inside the face
      // hair: combed back, hairline under the headband
      const hair=new Path2D('M36,-66 C40,-80 36,-92 26,-97 C20,-103 8,-105 -2,-102 C-16,-101 -29,-93 -35,-81 C-41,-72 -41,-60 -39,-50 C-40,-41 -37,-32 -33,-24 L-35,-16 L-27,-19 L-25,-12 L-18,-17 C-12,-20 -8,-26 -6,-34 L0,-60 Z');
      this.shape(hair,{lo:'#16141c'},()=>{
        F('#2a2732','M36,-70 C38,-86 28,-95 12,-98 C-8,-100 -24,-92 -31,-76 C-18,-88 0,-90 14,-86 C24,-83 32,-78 36,-70 Z');
        L('#4a4757',2,'M28,-88 C12,-96 -8,-95 -20,-86');L('#4a4757',1.8,'M30,-81 C16,-88 -2,-88 -16,-80');
        L('#3a3745',1.8,'M-34,-52 C-34,-42 -31,-34 -26,-27');L('#3a3745',1.8,'M-27,-52 C-27,-43 -24,-35 -19,-29');},6);
      // three-quarter view of the face: centre line x = 27, nose between the eyes
      const f=new Path2D('M-8,-66 C-9,-50 -9,-38 -7,-27 C-6,-15 -3,-7 4,-2 C10,4 16,8 24,8 C31,8 35,3 37,-4 C38,-10 40,-17 41,-25 C42,-31 41,-36 39,-41 C40,-46 41,-52 40,-60 L39,-67 L-4,-62 Z');
      this.shape(f,SKIN,()=>{
        F(SKIN.mid,'M1,-78 C0,-56 2,-38 7,-25 C11,-14 19,-4 29,8 L50,8 L50,-78 Z');
        F('#e7a873','M9,-36 C12,-29 17,-27 22,-30 C21,-34 16,-37 9,-36 Z');
        F('#e7a873','M36,-37 C39,-37 41,-33 40,-28 C38,-28 36,-31 36,-37 Z');
        F('#e7a873','M22,-60 C26,-62 33,-62 37,-60 L36,-54 C32,-51 27,-51 24,-54 Z');
        // eye sockets
        F('#b9724a66','M6,-50 C12,-55 22,-53 25,-46 C22,-40 10,-38 6,-43 Z');F('#b9724a66','M30,-47 C33,-53 39,-53 41,-48 L40,-41 C36,-39 32,-41 30,-47 Z');
        // stubble follows the jawline, moustache and chin beard
        F('#5a382b73','M-10,-34 C-4,-28 2,-22 8,-19 C13,-17 16,-20 19,-23 C23,-25 32,-25 36,-22 C38,-20 40,-20 44,-24 L42,10 L2,10 L-12,-10 Z');
        F('#3e2a25c8','M18,-16.500 C20,-21 24,-22.500 28,-21.500 C32,-22.500 35,-21 37,-17 C34,-18.500 31,-18.500 28,-18 C25,-18.500 21,-18.500 18,-16.500 Z');
        F('#3e2a25c8','M19,-6 C22,-8 25,-7 28.500,-7 C31,-7 33,-7.500 35,-7 C36,-2 32,8 25,8 C19,7 17,0 19,-6 Z');
        L('#98908f',0.9,'M24,-3 L24.500,3');L('#98908f',0.9,'M28,-3 L28,4');L('#98908f',0.9,'M31.500,-4 L31,2');
      },6);
      // mouth
      if(pain)this.shape(new Path2D('M20,-15 C24,-19 33,-19 37,-15 C37,-8 33,-4 28,-4 C23,-4 20,-9 20,-15 Z'),{lo:'#4a1013'},()=>F('#f6f1e6','M18,-17 L39,-17 L38,-13 C32,-14 25,-14 20,-13 Z'),3.6);else{
      F('#b06a50','M21.500,-13 C25,-12.500 31,-12.500 35,-13.500 C33,-9.500 24,-9 21.500,-13 Z');
      L('#3b1a14',2,'M20,-13.500 C23,-13.800 26,-14.500 28.500,-13.800 C31,-14.500 33.500,-14.300 36,-14');
      }
      // lines: cheek, corner of the eye, under the eye
      L('#9a5a3c',1.5,'M20.500,-27 C17.500,-24 16.500,-21 16,-17');
      L('#9a5a3c',1.3,'M4,-45 L0,-47');L('#9a5a3c',1.3,'M4,-43 L0,-42');L('#9a5a3c',1.3,'M10,-37.500 C14,-35.500 18,-36 21,-38');
      // eyes
      const eye=(d:string,x:number,y:number,r:number)=>{const e=new Path2D(d);g.save();g.clip(e);F('#f6ecdf',d);g.fillStyle='#4a2817';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
        g.fillStyle='#120a09';g.beginPath();g.arc(x,y,r*.55,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+1,y-1.3,.9,0,TAU);g.fill();g.restore();};
      const eyeOpen=pain?0:this.eyeOpen;
      if(eyeOpen<.97){L('#9a5a3c',1.3,'M8,-45 C12,-49 18,-49 22.500,-45');L('#9a5a3c',1.2,'M32,-45 C34,-48.500 37,-48.500 39.500,-45.500');}
      g.save();g.translate(0,-41.500);g.scale(1,Math.max(.04,eyeOpen));g.translate(0,41.500);
      eye('M8,-43.500 C11,-48 18,-48.500 22.500,-43.500 C19,-40.500 12,-40.500 8,-43.500 Z',16.500,-44.300,3.3);
      eye('M31.500,-43.500 C33.500,-47.500 37.500,-47.500 39.500,-44 C38,-41 34,-41 31.500,-43.500 Z',36,-44.300,2.9);
      L(INK,2.2,'M7,-43.500 C11,-48.500 18,-49 23,-43.500');L(INK,2,'M31,-43.500 C33.500,-48 37.500,-48 40,-44.500');
      g.restore();
      L(BR,1.1,'M10,-41.500 C14,-40 18,-40 21.500,-42');L(BR,1.1,'M33,-41.700 C35,-40.500 37,-40.500 38.500,-41.700');
      // eyebrows
      F('#1d181c','M4,-50 C9,-56 17,-56 25,-50 L24.500,-47.500 C17,-52 10,-52.500 4,-50 Z');
      F('#1d181c','M30,-48 C32,-53 37,-55 41,-53 L40,-51 C36,-51.500 33,-49.500 30.500,-46.500 Z');
      // nose: soft shadow, bridge and tip
      F('#b9724a80','M25,-46 C25,-39 23,-34 22,-30 C23,-27 26,-26.500 28,-27 C26,-32 27,-39 28,-46 Z');
      F('#efb683','M28,-44 C29,-38 31,-34 32,-31 C31,-29 29,-29.500 28.500,-31 C27.500,-35 27.500,-40 28,-44 Z');
      L(BR,1.8,'M29.600,-39.500 C31,-36.500 34.400,-33.500 34.800,-30.500 C34.800,-28 32.500,-27 30.500,-27.200');
      L(BR,1.8,'M23.500,-31.500 C21.500,-29.500 22,-26.800 24.500,-26.800 C26,-27.300 27,-26 28.500,-26 C29.500,-26 30,-26.700 30.500,-27.200');
      // temple, sideburn and ear
      F('#1b181f','M-10,-66 L5,-66 C5,-58 3,-51 2,-44 C1,-37 -1,-32 -5,-29 L-11,-36 Z');
      for(const x of[-3,-.2,2.400])L('#8f8b93',1.2,`M${x},-57 L${x-1.800},${-43+x}`);
      const e=new Path2D('M-7,-47 C-11,-53 -18,-50 -17,-43 C-17,-36 -14,-30 -10,-29 C-6,-29 -6,-34 -5,-38 C-4,-42 -5,-45 -7,-47 Z');
      this.shape(e,{lo:SKIN.mid},()=>{},4.5);L('#9a5a3c',1.6,'M-9,-45 C-13,-47 -14,-43 -13,-39 C-10,-41 -9,-37 -11,-34');
      // headband
      const h=new Path2D('M-38,-68 Q0,-64 39,-77 L41,-63 Q2,-51 -38,-55 Z');
      this.shape(h,{lo:WHITE},()=>{this.poly(WHITELO,[-40,-60],[2,-56,42,-68],[42,-50],[-40,-50]);
        g.fillStyle=RED;g.beginPath();g.ellipse(27,-67,5.5,6,0,0,TAU);g.fill();},5.5);
      const n=new Path2D('M-45,-69 Q-36,-73 -34,-63 Q-34,-52 -43,-53 Q-49,-60 -45,-69 Z');this.shape(n,{lo:WHITELO},()=>{},5);
    });
  }
  protected paint(s:Solved){
    const g=this.g;
    // shadows on the floor
    g.fillStyle='#2b0f1255';g.beginPath();g.ellipse(s.pel.x,2,170,17,0,0,TAU);g.fill();
    g.fillStyle='#1d090d99';
    for(const[a]of[[s.na],[s.fa]]){const k=Math.max(0,1+(a.y+26)/170);if(k>0){g.beginPath();g.ellipse(a.x+16,1,46*k,8*k,0,0,TAU);g.fill();}}
    this.ribbon(this.band[1],9,13,[WHITELO],['#a08e80']);this.ribbon(this.band[0],10,15,[WHITE],[WHITELO]);
    this.giArm(s.fs,s.fe,s.fw,GIFAR,SKINFAR,true);
    this.giLeg(s.fh,s.fk,s.fa,s.p.fa,s.p.fl,GIFAR,SKINFAR);
    this.giLeg(s.nh,s.nk,s.na,s.p.na,s.p.nl,GI,SKIN);
    this.giSkirt(s,s.fh,s.fk,GIFAR);this.giSkirt(s,s.nh,s.nk,GI);
    this.torso(s);
    this.ribbon(this.belt[1],15,17,[WHITE,RED],[WHITELO,REDLO]);this.ribbon(this.belt[0],15,18,[RED,WHITE],[REDLO,WHITELO]);
    this.knot(s);this.head(s);
    this.giArm(s.ns,s.ne,s.nw,GI,SKIN);
  }
}
