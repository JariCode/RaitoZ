/* RaitoZ's measurements, poses and moves. */
import {PLAIN,both,inn,out} from './Fighter';
import type {Body,Keyframe,Pose} from './Fighter';

/* ---------- Measurements, poses and moves ---------- */
/* Holds: both fighters move together */
export type Grip='throw'|'lock'|'wrestle'|'choke';
export type RaitoMove='punch'|'hook'|'kick'|'side'|'round'|'jump'|Grip|'tough'|'leap'|'hurtHead'|'hurtBody'|'gut'|'gutFar'|'fall';
export const B:Body={torso:165,chest:142,sw:64,sd:42,hw:30,thigh:132,shin:126,upper:90,fore:84};

export const STANCE:Pose={px:-8,py:-236,lean:.1,yaw:.72,hyaw:.8,head:.02,
  nhx:46,nhy:12,fhx:130,fhy:-22, nax:-112,nay:-38,na:.38,nl:1, fax:92,fay:-25,fa:0,fl:1, ...PLAIN};
export const P=(o:Partial<Pose>):Pose=>({...STANCE,...o});
/* Player's crouch, held as long as the key is down */
export const CROUCH=P({px:-34,py:-158,lean:.72,head:-.1,nhx:62,nhy:-26,fhx:98,fhy:-46});
/* Walking: length of a full step and speeds, units per second */
export const STEP=80,FORWARD=300,BACK=250,AIR=330;
export const TAKE_OFF=.09,LANDING=.51;    // the feet are off the floor between these times of the jump

/* Blocking, held as long as the key is down. The arms go where the blow is coming from. */
export type Threat='body'|'head'|'above';
export const GUARDS:Record<Threat,Pose>={
  body:P({px:2,lean:.1,nhx:80,nhy:-4,fhx:98,fhy:-22}),
  head:P({px:2,lean:.08,nhx:66,nhy:-74,fhx:84,fhy:-96}),
  above:P({px:-2,py:-214,lean:.04,head:-.14,nhx:58,nhy:-112,fhx:84,fhy:-104})};   // arms crossed above the head

/* ---------- Strikes ---------- */
const PUNCH:Keyframe[]=[                                                     // straight right to the chin
  [.1,P({px:8,py:-230,lean:.04,yaw:.5,hyaw:.65,nhx:-6,nhy:22,fhx:116,fax:128,fay:-44}),both],
  [.085,P({px:112,py:-236,lean:.2,yaw:1.95,hyaw:1.5,head:-.06,nhx:196,nhy:-68,fhx:46,fhy:-16,nax:-40,nay:-46,na:.62,fax:166}),out],
  [.13,P({px:115,py:-235,lean:.21,yaw:2,hyaw:1.52,head:-.06,nhx:198,nhy:-68,fhx:44,fhy:-16,nax:-40,nay:-46,na:.62,fax:166}),both],
  [.16,P({px:40,py:-230,lean:.14,yaw:1.3,hyaw:1.1,nhx:96,nhy:-2,fhx:96,fhy:-28,nax:-80,nay:-46,na:.48,fax:120,fay:-38}),both],[.18,STANCE,both]];
const HOOK:Keyframe[]=[                                                      // left hook: elbow, forearm and fist swing on the same level with the hip
  [.14,P({px:44,py:-220,lean:.1,yaw:1.1,hyaw:1,nhx:44,nhy:-4,kw:.45,ex:10,ey:10,gx:62,gy:-6,fhx:92,fhy:0,nax:-60,nay:-42,na:.5,fax:150,fay:-36}),both],
  [.07,P({px:96,py:-238,lean:.08,yaw:.6,hyaw:.7,head:.03,nhx:14,nhy:-20,kw:1,ex:34,ey:-28,gx:66,gy:-4,fhx:110,fhy:-20,nax:-34,nay:-38,na:.4,fax:168,fay:-36,fa:.15,fl:.8}),t=>t],
  [.06,P({px:144,py:-250,lean:.11,yaw:.12,hyaw:.35,head:.04,nhx:-8,nhy:-30,kw:1,ex:52,ey:-42,gx:62,gy:-5,fhx:130,fhy:-30,nax:-6,nay:-34,na:.3,fax:200,fay:-36,fa:.3,fl:.6}),out],
  [.11,P({px:150,py:-250,lean:.12,yaw:-.1,hyaw:.2,head:.06,nhx:-16,nhy:-32,kw:1,ex:57,ey:-42,gx:48,gy:-4,fhx:130,fhy:-30,nax:-4,nay:-34,na:.3,fax:200,fay:-36,fa:.3,fl:.5}),t=>t],
  [.15,P({px:66,py:-230,lean:.1,yaw:.65,hyaw:.7,nhx:30,nhy:-10,kw:.4,ex:30,ey:30,gx:56,gy:-24,fhx:116,fhy:-20,nax:-50,nay:-42,na:.4,fax:150,fay:-37,fa:.1}),both],[.2,STANCE,both]];
/* On screen the near leg is RaitoZ's right: side and round kick. The far one is his left: front and jump kick. bk = back to the viewer, head in profile */
const LF=(q:Partial<Pose>)=>P({yaw:.8,hyaw:.7,nl:.9,fl:.8,...q});
const FRONT:Keyframe[]=[                                                     // knee up, the hip pushes, hits with the ball of the foot, toes up
  [.17,LF({px:44,py:-250,lean:-.1,head:.08,nhx:18,nhy:40,fhx:92,fhy:4,fax:160,fay:-206,fa:-.35,nax:16,nay:-30,na:.2}),both],
  [.085,LF({px:54,py:-256,lean:-.3,head:.18,nhx:8,nhy:48,fhx:64,fhy:58,fax:326,fay:-330,fa:-1.72,fl:.7,nax:14,nay:-32,na:.2}),out],
  [.12,LF({px:55,py:-256,lean:-.32,head:.18,nhx:8,nhy:48,fhx:64,fhy:58,fax:328,fay:-331,fa:-1.72,fl:.7,nax:14,nay:-32,na:.2}),both],
  [.14,LF({px:46,py:-250,lean:-.1,head:.08,nhx:18,nhy:40,fhx:92,fhy:4,fax:168,fay:-204,fa:-.35,nax:24,nay:-30,na:.2}),both],[.14,P({px:30,py:-236,nax:-40,nay:-36,na:.3,fax:130,fay:-32}),both],[.2,STANCE,both]];
const ST=P({px:36,py:-246,lean:.02,yaw:1.95,hyaw:1.9,head:.03,nhx:44,nhy:34,fhx:66,fhy:-2,nax:30,nay:-108,na:.3,nl:.8,fax:56,fay:-27,fa:.05,fl:-.4,bk:1}),   // the turn: head and eyes lead
  SC=P({px:36,py:-280,lean:-.34,yaw:2.7,hyaw:2.7,head:.12,nhx:60,nhy:46,fhx:40,fhy:-20,nax:168,nay:-286,na:0,fax:26,fay:-26,fa:0,fl:-.9,bk:1}),
  SK=P({px:42,py:-303,lean:-.76,yaw:2.35,hyaw:2.95,head:.34,nhx:96,nhy:40,fhx:30,fhy:-20,nax:330,nay:-312,na:0,fax:26,fay:-26,fa:0,fl:-1,bk:1});
/* side kick: body sideways, leg and foot level, heel first */
const SIDE:Keyframe[]=[[.13,ST,both],[.14,SC,both],[.08,SK,out],[.19,{...SK,lean:-.78},both],[.15,SC,both],[.13,ST,both],[.2,STANCE,both]];
const RC=P({px:56,py:-256,lean:-.02,yaw:1.6,hyaw:1.7,head:.06,nhx:10,nhy:60,fhx:84,fhy:4,fk:.75,ta:1.35,te:-.35,sa:2.75,se:-.5,nax:-20,nay:-110,na:.9,nl:.8,fax:96,fay:-28,fa:.12,fl:.35,bk:1}),
  RM=P({px:88,py:-272,lean:-.18,yaw:2.05,hyaw:2.2,head:.14,nhx:-2,nhy:80,fhx:66,fhy:0,fk:1,ta:1.0,te:.25,sa:2.45,se:-.25,nax:30,nay:-250,fax:116,fay:-27,fa:.05,fl:-.3,bk:1}),
  RS=P({px:110,py:-282,lean:-.32,yaw:2.4,hyaw:2.6,head:.24,nhx:-24,nhy:98,fhx:58,fhy:-8,fk:1,ta:.38,te:.5,sa:1.25,se:-.5,nax:200,nay:-330,fax:126,fay:-28,fa:.05,fl:-.8,bk:1}),
  RK=P({px:122,py:-286,lean:-.42,yaw:2.6,hyaw:2.85,head:.32,nhx:-44,nhy:104,fhx:56,fhy:-14,fk:1,ta:0,te:.56,sa:0,se:.56,nax:344,nay:-428,fax:128,fay:-28,fa:.05,fl:-1,bk:1});
/* round kick to the head: hip and knee lead, the shin follows from below the knee and the top of the foot hits */
const ROUND:Keyframe[]=[[.13,RC,both],[.1,RM,t=>t],[.09,RS,t=>t],[.07,RK,t=>t],[.15,{...RK,lean:-.44},both],[.12,RS,both],[.1,RM,t=>t],[.11,RC,t=>t],[.18,STANCE,both]];
const JUMP:Keyframe[]=[                                                      // takes off from the right foot, kicks with the left in the air
  [.16,P({px:30,py:-186,lean:.3,nhx:20,nhy:50,fhx:80,fhy:40,nax:-80,fax:100}),both],
  [.15,LF({px:88,py:-300,lean:-.02,head:.04,nhx:16,nhy:30,fhx:96,fhy:0,fax:184,fay:-250,fa:-.3,fl:.9,nax:40,nay:-104,na:.8}),out],
  [.085,LF({px:82,py:-318,lean:-.34,head:.22,nhx:-20,nhy:80,fhx:60,fhy:50,fax:350,fay:-396,fa:-1.75,nax:58,nay:-160,na:.9}),out],
  [.1,LF({px:91,py:-310,lean:-.34,head:.22,nhx:-20,nhy:80,fhx:60,fhy:50,fax:360,fay:-384,fa:-1.75,nax:66,nay:-150,na:.9}),both],
  [.15,P({px:120,py:-212,lean:.2,nhx:40,nhy:20,fhx:110,nax:20,nay:-34,na:.3,fax:206}),inn],[.14,P({px:70,py:-230,lean:.1,nax:-20,nay:-50,na:.5,fax:150,fay:-40}),both],[.22,STANCE,both]];

/* ---------- Holds ---------- */
/* While holding, RaitoZ's place is always -GRIP_X. X = place of the hip on the stage, n and f = ankles [forward, height] from the hip */
export const GRIP_X=200;
const RZ=(X:number,py:number,n:[number,number],f:[number,number],q:Partial<Pose>={}):Pose=>{const d=q.dir||1,px=(X+GRIP_X)*d;return{...STANCE,px,py,nax:px+n[0],nay:n[1],fax:px+f[0],fay:f[1],na:0,fa:0,...q}};
/* Shoulder throw (seoi-nage): grip, turn in with bent knees, lift and throw forward */
const SEOI:Keyframe[]=[
  [.17,RZ(-96,-224,[-96,-40],[84,-25],{lean:.14,yaw:.75,nhx:120,nhy:-6,fhx:150,fhy:-20,na:.36}),both],
  [.13,RZ(8,-214,[46,-30],[-40,-34],{lean:.06,yaw:.12,hyaw:.1,nhx:70,nhy:-10,fhx:118,fhy:-20,nl:.5,fl:.5}),both],
  [.12,RZ(72,-168,[-34,-26],[30,-26],{dir:-1,lean:.3,yaw:1,hyaw:1,nhx:62,nhy:-22,fhx:70,fhy:-34,lk:1}),out],
  [.17,RZ(74,-206,[-24,-26],[38,-26],{dir:-1,lean:.78,yaw:1.1,hyaw:1.1,nhx:66,nhy:36,fhx:84,fhy:30,lk:1}),both],
  [.13,RZ(78,-214,[-24,-26],[40,-26],{dir:-1,lean:1.12,yaw:1.1,hyaw:1.1,nhx:70,nhy:84,fhx:92,fhy:78,lk:1}),t=>t],
  [.12,RZ(96,-204,[-26,-26],[42,-26],{dir:-1,lean:1.08,yaw:1.1,hyaw:1.1,nhx:44,nhy:112,fhx:62,fhy:112,lk:1}),t=>t],
  [.1,RZ(112,-190,[-28,-26],[44,-26],{dir:-1,lean:.6,yaw:1.1,hyaw:1.1,nhx:66,nhy:70,fhx:84,fhy:74,lk:1}),inn]];
const THROW:Keyframe[]=[...SEOI,[.16,RZ(118,-204,[-32,-26],[46,-26],{dir:-1,lean:.4,yaw:1.1,hyaw:1.1,nhx:66,nhy:62,fhx:84,fhy:66,lk:1}),out],[.6,RZ(118,-206,[-32,-26],[46,-26],{dir:-1,lean:.38,yaw:1.1,hyaw:1.1,nhx:66,nhy:60,fhx:84,fhy:64,lk:1}),both]];
/* Arm lock after the throw: knee down, the arm straight against the chest, elbow over the thigh */
const LOCK=(q:Partial<Pose>={})=>RZ(80,-152,[-112,-20],[112,-27],{dir:-1,lean:.14,yaw:1.15,hyaw:1.1,nhx:64,nhy:96,fhx:70,fhy:76,na:1.2,lk:1,...q});
const ARMLOCK:Keyframe[]=[...SEOI,[.1,RZ(108,-196,[-30,-26],[46,-26],{dir:-1,lean:.44,yaw:1.1,hyaw:1.1,nhx:66,nhy:66,fhx:84,fhy:70,lk:1}),out],[.3,LOCK(),both],[.22,LOCK({lean:-.14,nhx:106,nhy:98,fhx:104,fhy:72}),both],[.8,LOCK({lean:-.18,nhx:110,nhy:98,fhx:108,fhy:72}),both]];
/* Wrestling: double leg takedown under a punch, then astride the opponent: one leg on each side, sitting on the stomach */
const MOUNT=(q:Partial<Pose>={})=>RZ(138,-130,[-34,-20],[-6,-66],{lean:.28,yaw:1,hyaw:1,nhx:80,nhy:90,fhx:100,fhy:84,na:1.35,fa:1.35,pk:1,...q});
const WRESTLE:Keyframe[]=[
  [.16,RZ(-130,-178,[-96,-40],[90,-25],{lean:.5,nhx:60,nhy:10,fhx:104,fhy:0,na:.4}),both],
  [.17,RZ(8,-126,[-140,-22],[76,-25],{lean:.82,yaw:.9,hyaw:.9,nhx:110,nhy:60,fhx:120,fhy:50,na:1.1,gk:1,head:-.5}),out],
  [.17,RZ(30,-176,[-96,-42],[84,-25],{lean:.72,yaw:.9,hyaw:.9,nhx:110,nhy:40,fhx:120,fhy:30,na:.5,gk:1,head:-.4}),both],
  [.17,RZ(112,-148,[-50,-24],[-4,-62],{lean:.62,yaw:.9,hyaw:.9,nhx:100,nhy:60,fhx:110,fhy:50,na:1.1,fa:1,head:-.2}),inn],
  [.3,MOUNT({py:-156}),both],[.16,MOUNT(),both],
  // two punches from the top: right, then left, the other hand presses the chest
  [.2,MOUNT({lean:.1,yaw:1.2,un:1,nhx:-34,nhy:46}),both],[.08,MOUNT({lean:.6,yaw:.6,un:1,hn:1,nhx:-34,nhy:46}),inn],[.08,MOUNT({lean:.63,yaw:.6,un:1,hn:1,nhx:-34,nhy:46}),both],
  [.24,MOUNT({lean:.1,yaw:.7,uf:1,fhx:112,fhy:-6}),both],[.08,MOUNT({lean:.6,yaw:1.3,uf:1,hf:1,fhx:112,fhy:-6}),inn],[.08,MOUNT({lean:.63,yaw:1.3,uf:1,hf:1,fhx:112,fhy:-6}),both],
  [.24,MOUNT(),both],[.5,MOUNT({lean:.32}),both]];
/* Choke from behind: under the punch to the back, arm below the chin, sits down, legs hooked in */
const HUG=(q:Partial<Pose>={})=>RZ(246,-74,[150,-58],[140,-50],{dir:-1,lean:.0,yaw:1.5,hyaw:1.1,nhx:60,nhy:0,fhx:60,fhy:-50,na:-.5,fa:-.5,ck:1,head:.1,...q});
const CHOKE:Keyframe[]=[
  [.18,RZ(-118,-166,[-90,-40],[86,-25],{lean:.56,nhx:60,nhy:-10,fhx:96,fhy:-20,na:.4}),both],
  [.2,RZ(70,-162,[70,-25],[-70,-44],{lean:.6,nhx:60,nhy:0,fhx:90,fhy:-10,fa:.5}),t=>t],
  [.15,RZ(224,-214,[-50,-40],[56,-26],{lean:.16,yaw:.2,hyaw:.2,nhx:-30,nhy:40,fhx:40,fhy:50,na:.3,fl:.6}),both],
  [.15,RZ(238,-234,[-56,-34],[40,-26],{dir:-1,lean:.14,yaw:1.4,hyaw:1,nhx:70,nhy:-20,fhx:70,fhy:-50,na:.3,ck:1}),out],
  [.16,RZ(250,-230,[-56,-34],[40,-26],{dir:-1,lean:-.08,yaw:1.5,hyaw:1,nhx:70,nhy:-20,fhx:70,fhy:-50,na:.3,ck:1}),both],
  [.34,HUG(),inn],[.2,HUG({lean:-.1}),both],[.9,HUG({lean:-.14}),both]];

/* Hard hit to the body: winded, folds and slides back. k = how far. */
const gut=(k=1):Keyframe[]=>[
  [.07,P({px:-52*k,py:-216,lean:.4,yaw:.8,hyaw:.8,head:.3,nhx:52,nhy:60,fhx:96,fhy:54,nax:-130,fax:74}),out],
  [.2,P({px:-96*k,py:-204,lean:.46,yaw:.8,hyaw:.8,head:.26,nhx:44,nhy:82,fhx:76,fhy:82,nax:-196*k,na:.4,fax:14}),out],
  [.28,P({px:-80*k,py:-214,lean:.26,head:.14,nhx:46,nhy:60,fhx:90,fhy:40,nax:-190*k,na:.4,fax:20}),both],[.34,STANCE,both]];

export const MOVES:Record<RaitoMove,Keyframe[]>={
  punch:PUNCH,hook:HOOK,kick:FRONT,side:SIDE,round:ROUND,jump:JUMP,throw:THROW,lock:ARMLOCK,wrestle:WRESTLE,choke:CHOKE,
  leap:[                                            // straight jump: push off, knees up, land softly
    [TAKE_OFF,P({py:-176,lean:.26,nhx:34,nhy:44,fhx:104,fhy:26}),both],
    [.21,P({px:0,py:-412,lean:.06,nhx:52,nhy:-6,fhx:122,fhy:-34,nax:-74,nay:-236,na:.7,fax:76,fay:-222,fa:.3}),out],
    [LANDING-TAKE_OFF-.21,P({px:0,py:-232,lean:.12,nax:-100,nay:-34,na:.3}),inn],
    [.08,P({py:-184,lean:.26,nhx:44,nhy:24,fhx:116,fhy:0}),out],
    [.15,STANCE,both]],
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
  gut:gut(),gutFar:gut(1.15),
  fall:[                                            // hit in the air or swept: drops down off balance
    [.26,P({px:-30,py:-204,lean:-.12,head:-.24,nhx:6,nhy:36,fhx:118,fhy:8,nax:-112,nay:-36}),inn],
    [.1,P({px:-26,py:-176,lean:.34,head:.14,nhx:50,nhy:40,fhx:108,fhy:24}),out],[.24,STANCE,both]],
};

/* ---------- Where the strikes land ---------- */
/* at = time of the hit, size = impact star, part = ankle or wrist that hits and the contact point from it, to = aimed at, does = what it does to the opponent */
export type Zone='head'|'body';
export type Hurt='hurtHead'|'hurtBody'|'push';
export interface Hit{at:number;size:number;part:'nw'|'fw'|'na'|'fa';from:[number,number];to:Zone;does:Hurt}
export const HITS:Partial<Record<RaitoMove,Hit>>={
  punch:{at:.17,size:54,part:'nw',from:[40,-4],to:'head',does:'hurtHead'},
  hook:{at:.25,size:54,part:'fw',from:[40,-4],to:'head',does:'hurtHead'},
  kick:{at:.25,size:58,part:'fa',from:[34,-6],to:'body',does:'hurtBody'},
  side:{at:.34,size:64,part:'na',from:[30,-6],to:'body',does:'push'},
  round:{at:.385,size:60,part:'na',from:[42,-10],to:'head',does:'hurtHead'},
  jump:{at:.38,size:66,part:'fa',from:[34,-6],to:'body',does:'push'}};
/* Where the head and body of the opponent are in the original drawings of the strikes, measured from RaitoZ.
   Strikes are shifted by the difference to the real opponent. */
export const AIMED:Record<Zone,[number,number]>={head:[383.8,-479.9],body:[402.1,-338.1]};
export const REACH_EXTRA=40;              // RaitoZ can step this much further than in the drawings
const GRIPS:readonly string[]=['throw','lock','wrestle','choke'];
export const isGrip=(m:string|null):m is Grip=>m!==null&&GRIPS.includes(m);
