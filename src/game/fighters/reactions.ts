/* What happens to an opponent: hits and RaitoZ's holds. The poses follow the opponent's own stance, leg length
   and distance, so every opponent gets them from here. */
import {both,inn,out} from './Fighter';
import type {Body,Keyframe,Pose} from './Fighter';
import type {Grip,Hurt} from './raitoMoves';

export type Held=`held-${Grip}`;
type Reaction=Hurt|Held;

const LEGS=284,SHOULDER=54,YAW=1.02;   // leg length, shoulder width and turn of the body the holds are drawn for
/* Taps the mat or the arm to give up */
const TAP=(a:Pose,b:Pose,n:number,d:number)=>Array.from({length:n},():Keyframe[]=>[[d,a,both],[d,b,inn]]).flat();

export function reactions(body:Body,stance:Pose,gap:number):Record<Reaction,Keyframe[]>{
  /* ---------- Hits: hip and feet as changes to the stance ---------- */
  const hurt=(px:number,py:number,nax:number,fax:number,q:Partial<Pose>):Pose=>({...stance,px:stance.px+px,py:stance.py+py,nax:stance.nax+nax,fax:stance.fax+fax,...q});
  const hurtBody:Keyframe[]=[                                    // folds over the hit
    [.08,hurt(-42,8,-26,-26,{lean:.4,yaw:.9,head:.3,nhx:92,nhy:52,fhx:112,fhy:62}),out],
    [.2,hurt(-68,18,-60,-54,{lean:.44,yaw:.85,head:.26,nhx:70,nhy:76,fhx:88,fhy:84,na:.5}),both],
    [.26,hurt(-36,10,-32,-30,{lean:.16,head:.1,nhx:50,nhy:40,fhx:98,fhy:44}),both],[.26,stance,both]];
  const hurtHead:Keyframe[]=[                                    // the head snaps back
    [.08,hurt(-18,2,0,0,{lean:-.16,yaw:.6,head:-.4,nhx:30,nhy:40,fhx:96,fhy:50}),out],
    [.17,hurt(-36,8,-28,0,{lean:-.24,yaw:.55,head:-.36,nhx:20,nhy:56,fhx:88,fhy:66,na:.5}),both],
    [.25,hurt(-26,8,-24,0,{lean:.08,head:.2,nhx:44,nhy:30,fhx:98,fhy:40}),both],[.26,stance,both]];
  const push:Keyframe[]=[                                        // flies back
    [.09,hurt(-60,14,-46,-50,{lean:.42,yaw:.9,head:.3,nhx:96,nhy:60,fhx:116,fhy:66}),out],
    [.24,hurt(-100,28,-96,-86,{lean:.4,yaw:.85,head:.24,nhx:80,nhy:80,fhx:96,fhy:86,na:.55}),out],
    [.28,hurt(-62,12,-58,-50,{lean:.14,head:.1,nhx:50,nhy:40,fhx:98,fhy:44}),both],[.3,stance,both]];

  /* ---------- Holds ---------- */
  /* X = place of the hip on the stage, n and f = ankles [forward, down] from the hip. Shorter legs stand lower, the feet stay on the floor. */
  const k=(body.thigh+body.shin)/LEGS;
  const OP=(X:number,py:number,n:[number,number],f:[number,number],q:Partial<Pose>={}):Pose=>{
    const px=gap/2-X,y=!q.rot&&py<-200?py+n[1]*(1-k):py;
    // hands are measured from the shoulders, so they stay in front of wide ones too
    const o={...stance,...q},wide=body.sw*Math.cos(o.yaw)-SHOULDER*Math.cos(q.yaw??YAW);
    return{...o,nhx:o.nhx-wide,fhx:o.fhx+wide,px,py:y,nax:px+n[0]*k,nay:y+n[1]*k,fax:px+f[0]*k,fay:y+f[1]*k,na:q.na??0,fa:q.fa??0};
  };
  const SEOIO:Keyframe[]=[
    [.17,OP(192,-274,[-76,238],[72,244],{lean:.08,nhx:60,nhy:10,fhx:120,fhy:0,na:.42}),both],
    [.13,OP(178,-274,[-76,234],[56,244],{lean:.22,nhx:70,nhy:20,fhx:130,fhy:-10,na:.5}),both],
    [.12,OP(150,-264,[-60,226],[30,234],{lean:.42,nhx:84,nhy:40,fhx:120,fhy:0,na:.7,fa:.3}),both],
    [.17,OP(104,-318,[-40,256],[-4,262],{rot:.8,lean:.2,nhx:90,nhy:40,fhx:120,fhy:0,na:.9,fa:.9}),both],
    [.13,OP(10,-392,[-26,262],[30,250],{rot:2.1,lean:.1,nhx:90,nhy:10,fhx:110,fhy:-60,na:.9,fa:.9}),t=>t],
    [.12,OP(-130,-292,[10,250],[56,240],{rot:3.55,lean:.1,nhx:60,nhy:-20,fhx:70,fhy:-120,na:.7,fa:.7}),t=>t],
    [.1,OP(-222,-50,[-18,216],[-20,262],{rot:4.712,lean:0,head:.1,nhx:-26,nhy:150,fhx:60,fhy:-130,na:1.57,fa:.4}),inn]];
  const DOWN=(q:Partial<Pose>={})=>OP(-222,-50,[-18,216],[-20,262],{rot:4.712,lean:0,head:.1,nhx:-28,nhy:160,ned:-1,fhx:60,fhy:-130,na:1.57,fa:.4,...q});
  const thrown:Keyframe[]=[...SEOIO,[.76,DOWN({head:.02}),both]];
  const locked:Keyframe[]=[...SEOIO,[.4,DOWN({head:.02}),both],[.22,DOWN({head:-.1,lean:-.06}),both],
    ...TAP(DOWN({head:-.14,lean:-.07,nhx:46,nhy:112}),DOWN({head:-.12,lean:-.07,nhx:-30,nhy:162}),4,.1)];   // the elbow stays on the mat, the forearm taps
  const PINNED=(q:Partial<Pose>={})=>OP(96,-48,[-20,196],[-22,216],{rot:-1.571,lean:.12,head:.2,nhx:60,nhy:-20,fhx:70,fhy:-10,na:1.57,fa:1.57,...q});
  const STRUCK=(q:Partial<Pose>={})=>PINNED({nhx:46,nhy:60,fhx:60,fhy:50,...q});
  const pinned:Keyframe[]=[
    [.16,OP(150,-268,[-96,232],[78,240],{lean:.12,yaw:.62,fhx:168,fhy:-10,nhx:40,nhy:20,na:.4}),out],
    [.17,OP(142,-266,[-84,232],[66,240],{lean:.26,yaw:.7,fhx:130,fhy:40,nhx:70,nhy:60,na:.5}),both],
    [.17,OP(172,-284,[20,246],[60,236],{rot:-.6,lean:.3,fhx:110,fhy:30,nhx:80,nhy:50,na:.4}),both],
    [.17,OP(104,-50,[90,210],[110,196],{rot:-1.571,lean:.1,head:.3,nhx:60,nhy:-60,fhx:80,fhy:-50,na:.6,fa:.6}),inn],
    [.3,PINNED(),both],[.16,PINNED({nhx:70,nhy:0}),both],
    [.28,STRUCK({head:.16}),both],[.06,STRUCK({head:-.16}),out],[.26,STRUCK({head:.14}),both],[.08,STRUCK({head:.14}),both],[.06,STRUCK({head:-.2}),out],[.3,STRUCK({head:.1}),both],[.5,STRUCK({head:.06}),both]];
  const SAT=(q:Partial<Pose>={})=>OP(114,-50,[206,24],[224,24],{lean:-.4,head:-.05,yaw:1.1,nhx:36,nhy:10,fhx:40,fhy:4,na:-.9,fa:-.9,...q});
  const choked:Keyframe[]=[
    [.18,OP(150,-268,[-96,232],[78,240],{lean:.12,yaw:.62,fhx:172,fhy:-10,nhx:40,nhy:20,na:.4}),out],
    [.2,OP(146,-268,[-92,232],[78,240],{lean:.14,yaw:.62,fhx:160,fhy:4,nhx:40,nhy:20,na:.4}),both],
    [.15,OP(150,-274,[-80,236],[70,246],{lean:.04,fhx:110,fhy:30,na:.4}),both],
    [.15,OP(152,-274,[-76,238],[66,246],{lean:-.06,nhx:30,nhy:-30,fhx:60,fhy:-20,na:.4}),both],
    [.16,OP(160,-268,[-50,236],[76,240],{lean:-.24,nhx:34,nhy:-24,fhx:50,fhy:-18,na:.3,fa:-.2}),both],
    [.34,SAT(),inn],[.2,SAT({lean:-.46}),both],[.2,SAT({lean:-.46}),both],...TAP(SAT({lean:-.46,tp:1}),SAT({lean:-.46,tp:0}),4,.1)];
  return{hurtHead,hurtBody,push,'held-throw':thrown,'held-lock':locked,'held-wrestle':pinned,'held-choke':choked};
}
