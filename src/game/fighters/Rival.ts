/* Shared base for opponents: a fighter that also has an introduction before the match. */
import {Fighter} from './Fighter';
import type {Ctx,Pose,Pt,Solved} from './Fighter';
import type {RaitoMove} from './Raito';

/* One blow: it can land between at and until (seconds), size = impact star */
export interface Strike{at:number;until?:number;size:number}
/* reach = how far the blow lands from the attacker. high = at head height, passes over a crouching fighter.
   above = comes down from above. light = barely hurts.
   raito = RaitoZ is the attacker and does this move, the opponent takes the hit. */
export interface Exchange{strikes:Strike[];reach?:number;high?:boolean;above?:boolean;light?:boolean;raito?:RaitoMove}

export abstract class Rival extends Fighter<string>{
  /* Distance between the fighters in the match */
  readonly gap:number=366;
  /* How each move hits */
  readonly exchanges:Record<string,Exchange>={};
  /* Point where the current attack hits */
  hitPoint(s:Solved):Pt{return s.nw}
  /* The attacker can be drawn in front of RaitoZ */
  get inFront(){return false}
  /* Motion trail of an attack, drawn behind both fighters */
  drawTrail(_g:Ctx,_s:Solved){}

  /* Pose and distance from the spotlight when t seconds have passed in the introduction */
  abstract entrance(t:number):{pose:Pose;x:number};
  /* Times of the impact stars in the introduction, in seconds, and their centre */
  readonly impacts:readonly number[]=[];
  impactPoint(s:Solved):Pt{return s.chest}
  /* Pose and background colours on the split screen: centre, middle, edge and rays */
  abstract readonly versusPose:Pose;
  abstract readonly colors:readonly [string,string,string,string];
}
