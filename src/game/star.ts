/* Comic-style impact star. t = time since the hit. */
import {INK,TAU,clamp,out} from './fighters/Fighter';
import type {Ctx} from './fighters/Fighter';
import {RED} from './fighters/Raito';

export function star(g:Ctx,x:number,y:number,r:number,t:number){
  const k=out(clamp(t/.09))*(1-clamp((t-.14)/.1));if(k<=0)return;
  for(const[q,c]of[[1.16,INK],[1,'#fff1d2'],[.62,RED]] as const){g.fillStyle=c;g.beginPath();
    for(let i=0;i<18;i++){const a=i/18*TAU+.2,v=r*k*q*(i%2?.48:1+.22*Math.sin(i*5));g.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)}g.closePath();g.fill();}
}
