'use client';
import {useEffect,useRef,useState} from 'react';

export const projects=[
 {title:'Мистрал',service:'Сборка Minecraft',kind:'MINECRAFT',color:'#b8f77e',subtitle:'Сервер выживания',brief:'Собрать сервер выживания на Paper. Нужны спавн с порталами, приваты, экономика и меню варпов. Настроить права для игроков и модераторов.',amount:18500,dialog:['Можно добавить отдельную шахту для новичков?','Да. Включили шахту и сброс ресурсов в оценку.']},
 {title:'Prism Core',service:'Minecraft-плагин',kind:'PLUGIN',color:'#b9a7ff',subtitle:'Плагин заданий',brief:'Разработать плагин ежедневных заданий для Paper. Добавить меню прогресса, серии наград, настройку через YAML и поддержку PlaceholderAPI.',amount:7800,dialog:['Нужен отдельный пул заданий для выходных.','Добавим два расписания и команду перезагрузки конфигурации.']},
 {title:'Orbit',service:'Discord-бот',kind:'DISCORD',color:'#83d9f2',subtitle:'Бот сообщества',brief:'Создать Discord-бота с тикетами поддержки, ролями по кнопке и журналом модерации. Добавить панель настройки каналов.',amount:9600,dialog:['Сможем назначать ответственного за тикет?','Да. У модераторов будет кнопка «Взять в работу».']}
];

type Block={x:number,y:number,z:number,w:number,d:number,h:number,color:string};
function draw(canvas:HTMLCanvasElement,index:number){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const s=2;canvas.width=600*s;canvas.height=415*s;ctx.scale(s,s);
 const objects:Block[]=[];
 const block=(x:number,y:number,z:number,w:number,d:number,h:number,color:string)=>objects.push({x,y,z,w,d,h,color});
 const rand=(x:number,y:number)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
 const shade=(color:string,k:number)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
 if(index===0){
 for(let y=0;y<16;y++)for(let x=0;x<18;x++){
 const n=rand(x,y), edge=((x-8.5)/9.1)**2+((y-7.5)/8.2)**2;
 if(edge>1+n*.12)continue;
 const mountain=Math.max(0,4.4-Math.hypot((x-6)*.75,(y-4)*.96)) + Math.max(0,2.4-Math.hypot(x-12,y-3));
 const stream=Math.abs(x-10-2*Math.sin(y*.45))<1.6;
 const h=stream?.18:Math.floor((1-edge)*2+mountain*1.75+n*.7)*.61+.62;
 const bottom=-.7-(1-edge)*3.9-n*1.2;
 block(x,y,bottom,1,1,h-bottom-.28,shade('#525768',.69+n*.38));
 block(x,y,h-.28,1,1,.28,stream?shade('#438995',.9+n*.21):mountain>2.8?shade('#b6c4b7',.86+n*.25):shade('#85a56a',.75+n*.35));
 if(!stream&&n>.74&&edge<.86&&mountain<3.3){
 const tree=.77+n*.45;block(x+.4,y+.4,h,.22,.22,1,'#5b4235');
 for(let t=0;t<4;t++){const w=(1.55-t*.33)*tree;block(x+.5-w/2,y+.5-w/2,h+.48+t*.58*tree,w,w,.70*tree,shade('#497654',.76+t*.1))}
 }
 }
 }else if(index===1){
 for(let x=0;x<7;x++)for(let y=0;y<7;y++)for(let z=0;z<7;z++){
 if(x!==6&&y!==6&&z!==6)continue;
 const n=rand(x+z,y-z),glow=(x===3&&y===6)||(z===3&&(x===6||y===6))||(z===6&&y===3);
 block(x*1.07,y*1.07,z*1.07,.99,.99,.99,glow?'#d5aeff':shade('#9281bc',.68+n*.5));
 }
 for(let t=0;t<11;t++){let a=t*.57;block(3+5.8*Math.cos(a),3+5.8*Math.sin(a),3.7+Math.sin(a)*1.2,.26,.26,.26,'#c4b0fb')}
 }else{
 block(1,1,1,5,3,3,'#52687b');block(.5,.4,4,6,4,4,'#c2cfcd');block(.2,4.2,4.7,6.6,.45,2.6,'#2b3846');
 block(1.1,4.65,5.55,1.3,.23,.75,'#7ffbea');block(4.3,4.65,5.55,1.3,.23,.75,'#7ffbea');
 block(3,2,8,.28,.28,1.1,'#617e8f');block(2.78,1.8,9,.7,.7,.7,'#84eadd');
 block(0,1,0,2.4,3.6,1.25,'#788e9d');block(4.7,1,0,2.4,3.6,1.25,'#788e9d');
 block(-.6,2,1.75,1.5,1.65,1.9,'#8ea4af');block(6.1,2,1.75,1.5,1.65,1.9,'#8ea4af');
 }
 const unit=index===0?13.8:23,center=index===0?[9,8]:[3.6,3.6],cy=index===0?181:276;
 const project=(x:number,y:number,z:number)=>[300+(x-center[0]-y+center[1])*unit,cy+((x-center[0]+y-center[1])*.49-z)*unit];
 function face(points:number[][],color:string){ctx!.beginPath();points.forEach(([x,y],i)=>i?ctx!.lineTo(x,y):ctx!.moveTo(x,y));ctx!.closePath();ctx!.fillStyle=color;ctx!.fill();ctx!.strokeStyle=color;ctx!.lineWidth=.5;ctx!.stroke()}
 objects.sort((a,b)=>(a.x+a.w/2+a.y+a.d/2+a.z*.68)-(b.x+b.w/2+b.y+b.d/2+b.z*.68));
 objects.forEach(({x,y,z,w,d,h,color})=>{
 const a=project(x,y,z+h),b=project(x+w,y,z+h),c=project(x+w,y+d,z+h),e=project(x,y+d,z+h),f=project(x+w,y,z),g=project(x+w,y+d,z),j=project(x,y+d,z);
 face([e,c,g,j],shade(color,.71));face([b,f,g,c],shade(color,.48));face([a,b,c,e],color);
 })
}
export function Showcase({index,setIndex,onOpen}:{index:number,setIndex:(n:number)=>void,onOpen:()=>void}){
 const ref=useRef<HTMLCanvasElement>(null);const p=projects[index];useEffect(()=>{if(ref.current)draw(ref.current,index)},[index]);
 return <aside className="showcase" style={{'--accent':p.color} as React.CSSProperties}><div className="showtop"><span><i/> ВИТРИНА ПРОЕКТОВ</span><b>KS / DEV</b></div><div className="scene"><div className="orbitgrid"/><canvas ref={ref} aria-label={p.subtitle}/></div><div className="showfoot"><span className="category">{p.kind}</span><h2>{p.title}</h2><p>{p.subtitle}</p><button className="case-link" onClick={onOpen}>Посмотреть пример <span>＋</span></button><div className="tabs">{projects.map((q,i)=><button key={q.title} aria-pressed={i===index} onClick={()=>setIndex(i)}>{q.kind}</button>)}</div></div></aside>
}
export function Example({index,close,choose}:{index:number,close:()=>void,choose:()=>void}){const [tab,T]=useState(0),p=projects[index];const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{ref.current?.showModal()},[]);return <dialog className="example" ref={ref} onCancel={close}><div className="heading"><small>Пример заказа · {p.service}</small><button onClick={close} aria-label="Закрыть пример">×</button></div><h2>{p.title}</h2><div className="tabs">{['Бриф','Чат','Счёт'].map((s,i)=><button aria-pressed={tab===i} key={s} onClick={()=>T(i)}>{s}</button>)}</div><div className="samplebody">{tab===0?<p>{p.brief}</p>:tab===1?p.dialog.map((s,i)=><p key={s}><small>{i?'Менеджер':'Клиент'}</small>{s}</p>):<><strong>{p.amount.toLocaleString('ru-RU')} ₽</strong><p>Пример оценки. Стоимость вашего проекта менеджер рассчитает по брифу.</p></>}</div><button className="primary" onClick={choose}>Использовать этот бриф</button></dialog>}
