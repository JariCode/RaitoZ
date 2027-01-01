/* Match view: arena, Raito and the loop. */
import {Scene} from 'phaser';
import type {GameObjects,Textures} from 'phaser';
import {INK} from '../fighters/Fighter';
import type {Ctx} from '../fighters/Fighter';
import {Raito} from '../fighters/Raito';
import type {RaitoMove} from '../fighters/Raito';
import {LAMPS,LAYERS,MIST_BACK,MIST_FRONT,drawGlow,drawLamp,drawMist,lampAngle,lampGlow,mistAt,mistCount,rowShift} from '../arena';
import type {LayerName,Mist,View} from '../arena';

/* Game event that buttons and keys use to start a move */
export const ACTION='action';

const FX=-50;                      // Raito's position: room for the punch and kick on the right

interface Lamp{i:number;box:GameObjects.Container;glow:GameObjects.Image}

export class FightScene extends Scene{
  private raito!:Raito;
  private time0=0;
  private D=0;private S=1;private GX=0;private GY=0;
  private V:View={l:0,r:0,t:0,b:0};
  private img!:Record<LayerName|'raito',GameObjects.Image>;
  private mistBack!:GameObjects.Container;
  private lampBox!:GameObjects.Container;
  private mistFront!:GameObjects.Container;
  private lamps:Lamp[]=[];

  constructor(){super('FightScene')}

  create(){
    this.raito=new Raito();
    this.sprite('glow',256,256,drawGlow);
    this.sprite('mist',512,160,drawMist);
    this.sprite('lamp',200,280,drawLamp);

    // insertion order is drawing order
    const layer=(key:string)=>{this.canvas(key,1,1);return this.add.image(0,0,key).setOrigin(0)};
    const wall=layer('wall'),back=layer('back'),front=layer('front');
    this.mistBack=this.add.container();
    const stage=layer('stage');
    this.lampBox=this.add.container();
    const raito=layer('raito');
    this.mistFront=this.add.container();
    this.img={wall,back,front,stage,raito,shade:layer('shade')};

    this.layout();
    const act=(m:RaitoMove)=>this.raito.act(m);
    this.scale.on('resize',this.layout,this);
    this.game.events.on(ACTION,act);
    this.events.once('shutdown',()=>{
      this.scale.off('resize',this.layout,this);
      this.game.events.off(ACTION,act);
    });
  }

  update(_now:number,delta:number){
    const dt=Math.min(.05,delta/1000);this.time0+=dt;
    this.raito.update(dt,this.time0);
    this.moveArena(this.time0);
    this.drawRaito();
  }

  private canvas(key:string,w:number,h:number){
    if(!this.textures.exists(key)){
      // createCanvas would force CPU drawing (willReadFrequently), so the canvas is created here
      const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d');
      return this.textures.addCanvas(key,c)!;
    }
    const t=this.textures.get(key) as Textures.CanvasTexture;t.setSize(w,h);return t;
  }

  private sprite(key:string,w:number,h:number,draw:(k:Ctx)=>void){
    if(this.textures.exists(key))return;
    const t=this.canvas(key,w,h);draw(t.context);t.refresh();
  }

  private world(k:Ctx,fx=0){const q=this.D*this.S;k.setTransform(q,0,0,q,this.D*this.GX+fx*q,this.D*this.GY)}

  /* Fits everything to the screen. Layers are drawn only here: at start and when the size changes. */
  private layout(){
    const w=this.scale.width,h=this.scale.height,D=1/this.scale.zoom;
    const old=this.img.wall.texture.source[0];
    if(!w||!h||(D===this.D&&w===old.width&&h===old.height))return;
    const W=w/D,H=h/D;
    this.D=D;const S=this.S=Math.min(H/740,W/600);
    const GX=this.GX=W/2,GY=this.GY=H*(H>W?.71:.82);
    const V=this.V={l:-GX/S,r:(W-GX)/S,t:-GY/S,b:(H-GY)/S};

    for(const key of Object.keys(LAYERS) as LayerName[]){
      const t=this.canvas(key,w,h),k=t.context;
      k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,w,h);
      this.world(k);LAYERS[key](k,V);t.refresh();
      this.img[key].setTexture(key);
    }
    this.canvas('raito',w,h);this.img.raito.setTexture('raito');

    for(const box of [this.mistBack,this.lampBox,this.mistFront]){
      box.removeAll(true);box.setPosition(D*GX,D*GY).setScale(D*S);
    }
    this.fillMist(this.mistBack,MIST_BACK);this.fillMist(this.mistFront,MIST_FRONT);
    this.hangLamps();
  }

  private hangLamps(){
    const V=this.V;this.lamps=[];
    LAMPS.forEach(([x,y,s],i)=>{
      if(x<V.l-120||x>V.r+120)return;
      const top=V.t-20,len=y-top;
      const cord=this.add.rectangle(0,0,3,Math.max(0,len-48*s),parseInt(INK.slice(1),16)).setOrigin(.5,0);
      const glow=this.add.image(0,len,'glow').setDisplaySize(300*s,300*s);
      const lamp=this.add.image(0,len,'lamp').setDisplaySize(100*s,140*s);
      const box=this.add.container(x,top,[cord,glow,lamp]);
      this.lampBox.add(box);this.lamps.push({i,box,glow});
    });
  }

  private fillMist(box:GameObjects.Container,m:Mist){
    for(let i=mistCount(this.V,m);i--;)box.add(this.add.image(0,0,'mist').setOrigin(0).setDisplaySize(512*m.sc,160*m.sc).setAlpha(m.al));
  }

  private moveMist(box:GameObjects.Container,m:Mist,t:number){
    (box.list as GameObjects.Image[]).forEach((img,i)=>{const q=mistAt(this.V,m,i,box.length,t);img.setPosition(q.x,q.y)});
  }

  private moveArena(t:number){
    const [back,front]=rowShift(t),dy=(v:number)=>Math.round(v*this.D*this.S*4)/4;
    this.img.back.y=dy(back);this.img.front.y=dy(front);
    this.moveMist(this.mistBack,MIST_BACK,t);this.moveMist(this.mistFront,MIST_FRONT,t);
    for(const {i,box,glow} of this.lamps){box.rotation=lampAngle(t,i);glow.alpha=lampGlow(t,i)}
  }

  private drawRaito(){
    const t=this.canvas('raito',this.scale.width,this.scale.height),k=t.context;
    k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,t.width,t.height);
    this.world(k,FX);this.raito.draw(k);t.refresh();
  }
}
