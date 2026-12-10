import {eq,desc,and,sql} from 'drizzle-orm';
import {getDb} from '../../../db';
import {accounts,orders,messages,credits} from '../../../db/schema';
import {adminAccounts} from '../../../lib/admin-accounts';
import {env} from 'cloudflare:workers';
const clean=(x:unknown,max:number)=>typeof x==='string'?x.trim().slice(0,max):'';
function validIp(value:string){
  const groups=value.split('.');
  if(groups.length===4)return groups.every(g=>/^(0|[1-9]\d{0,2})$/.test(g)&&Number(g)<=255);
  try{return !!value.includes(':')&&new URL(`http://[${value}]/`).hostname.startsWith('[')}catch{return false}
}
async function digest(key:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('')}
function fail(error:string,status=400){return Response.json({error},{status})}
function session(data:object,key:string,req:Request){const r=Response.json(data);r.headers.set('Set-Cookie','ks_session_v2='+key+'; Path=/; HttpOnly; SameSite='+(req.url.startsWith('https:')?'None':'Lax')+'; Max-Age='+(key?2592000:0)+(req.url.startsWith('https:')?'; Secure; Partitioned':''));return r}
export async function POST(req:Request){
 const origin=req.headers.get('origin');
 if(origin && origin!==new URL(req.url).origin && origin!=='https://studio.sonicwave.fun' && origin!=='https://kernelstudios-studio.kernelstudioscc.workers.dev' && origin!=='http://localhost:5174' && origin!=='http://127.0.0.1:5174')return fail('Источник запроса отклонён',403);
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail('Требуется JSON');
 const p=await req.json() as Record<string,any>,db=getDb();
 if(p.action==='register'){
 const name=clean(p.name,60);if(!name)return fail('Укажите имя');
 const key='ks_live_'+crypto.randomUUID().replaceAll('-','');await db.insert(accounts).values({digest:await digest(key),name});return session({key,name},key,req)
 }
 if(p.action==='logout')return session({},'',req);
 const key=p.action==='login'?clean(p.key,100):(req.headers.get('cookie')||'').match(/(?:^|; )ks_session_v2=([^;]+)/)?.[1]||'';
 const owner=await digest(key);
 const admins=adminAccounts();
 const configured=admins.find(a=>a.digest===owner);
 if(configured&&p.action==='login'){
 await db.insert(accounts).values({...configured,role:'admin'}).onConflictDoNothing();
 await db.update(accounts).set({role:'admin',title:configured.title,...(owner===env.ADMIN_BTC_DIGEST?{name:'btcreseller'}:{})}).where(eq(accounts.digest,owner));
 }
 const stored=(await db.select().from(accounts).where(eq(accounts.digest,owner)))[0];
 const user=stored;
 if(!user)return fail('Проверьте ключ доступа',401);
 const manager=!!configured && user.role==='admin';
 if(p.action==='login')return session({name:user.name,manager},key,req);
 const canCredit=!!env.ADMIN_BTC_DIGEST && owner===env.ADMIN_BTC_DIGEST;
 if(p.action==='wallet'){
 if(p.recipient && !manager)return fail('Недостаточно прав',403);
 const recipient=manager&&p.recipient?clean(p.recipient,64):owner;
 if(!/^[a-f0-9]{64}$/.test(recipient)||!(await db.select({id:accounts.digest}).from(accounts).where(eq(accounts.digest,recipient)))[0])return fail('Аккаунт не найден',404);
 const balance=(await db.select({value:sql<number>`coalesce(sum(${credits.amount}),0)`}).from(credits).where(eq(credits.recipient,recipient)))[0].value;
 const history=await db.select().from(credits).where(eq(credits.recipient,recipient)).orderBy(desc(credits.created));
 const clients=manager?await db.select({id:accounts.digest,name:accounts.name}).from(accounts).orderBy(accounts.name):[];
 return Response.json({recipient,balance,history,clients,canCredit,canDebit:manager});
 }
 if(p.action==='credit'||p.action==='debit'){
 const debit=p.action==='debit';
 if(debit?!manager:!canCredit)return fail(debit?'Списание доступно только менеджерам':'Начисления доступны btcreseller',403);
 const id=clean(p.requestId,64),recipient=clean(p.recipient,64),amount=Number(p.amount),note=clean(p.note,300);
 if(!/^[a-f0-9-]{36}$/.test(id)||!Number.isSafeInteger(amount)||amount<1||amount>1000000||!note)return fail('Проверьте сумму и комментарий');
 if(!(await db.select().from(accounts).where(eq(accounts.digest,recipient)))[0])return fail('Аккаунт не найден',404);
 const signedAmount=debit?-amount:amount;
 const previous=(await db.select().from(credits).where(eq(credits.id,id)))[0];
 if(previous)return previous.actor===owner&&previous.recipient===recipient&&previous.amount===signedAmount&&previous.note===note
   ?Response.json({}):fail('Повтор запроса с другими данными',409);
 if(debit){
   // The balance check and insertion happen in one SQLite write statement;
   // concurrent managers cannot both spend the same remaining funds.
   const result=await env.DB!.prepare(
     'INSERT INTO credits (id,recipient,actor,amount,note,created) '+
     'SELECT ?,?,?,?,?,? WHERE (SELECT coalesce(sum(amount),0) FROM credits WHERE recipient=?) >= ? '+
     'ON CONFLICT(id) DO NOTHING'
   ).bind(id,recipient,owner,signedAmount,note,Date.now(),recipient,amount).run();
   if(!result.meta.changes){
     const existing=(await db.select().from(credits).where(eq(credits.id,id)))[0];
     if(existing)return existing.actor===owner&&existing.recipient===recipient&&existing.amount===signedAmount&&existing.note===note
       ?Response.json({}):fail('Повтор запроса с другими данными',409);
     return fail('Недостаточно средств на балансе',409);
   }
 }else{
   await db.insert(credits).values({id,recipient,amount:signedAmount,note,actor:owner,created:Date.now()}).onConflictDoNothing();
   const inserted=(await db.select().from(credits).where(eq(credits.id,id)))[0];
   if(inserted.actor!==owner||inserted.recipient!==recipient||inserted.amount!==signedAmount||inserted.note!==note)return fail('Повтор запроса с другими данными',409);
 }
 return Response.json({});
 }
 if(p.action==='profile'){
 const name=clean(p.name,60);if(!name)return fail('Введите имя');
 let avatar=user.avatar;
 if(p.avatar!==undefined){avatar=clean(p.avatar,180000);if(avatar&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(avatar))return fail('Нужен PNG, JPEG или WebP до 130 КБ')}

 await db.update(accounts).set({name,avatar}).where(eq(accounts.digest,owner));return Response.json({name,avatar});
 }
  if(p.action==='list'){const rows=await db.select().from(orders).where(manager?undefined:eq(orders.owner,owner)).orderBy(desc(orders.created));return Response.json({name:user.name,manager,avatar:user.avatar,title:user.title,canCredit,aezaTheme:canCredit,workspace:owner.slice(0,24),orders:rows.map(({owner,...order})=>order)})}
  if(p.action==='create'){
  const brief=clean(p.brief,8000),name=clean(p.name,100),service=clean(p.service,50),contactEmail=clean(p.contactEmail,254).toLowerCase(),deliveryIp=clean(p.deliveryIp,45);
  if(!name||!brief||!['Minecraft-плагин','Сборка Minecraft','Discord-бот','Другой проект'].includes(service))return fail('Заполните бриф');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))return fail('Укажите корректный e-mail');
  if(!validIp(deliveryIp))return fail('Укажите корректный IPv4 или IPv6');
  const id=crypto.randomUUID();await db.insert(orders).values({id,owner,name,service,brief,contactEmail,deliveryIp,status:'На оценке',created:Date.now()});return Response.json({id})
 }
 const order=(await db.select().from(orders).where(eq(orders.id,clean(p.id,64))))[0];
 if(!order||(!manager&&order.owner!==owner))return fail('Заказ недоступен',404);
 if(p.action==='detail'){const {owner,...data}=order;return Response.json({order:data,messages:await db.select().from(messages).where(eq(messages.orderId,order.id)).orderBy(messages.id)})}
 if(p.action==='chat'){if(order.status==='Закрыт')return fail('Заявка закрыта',409);const body=clean(p.body,4000);if(!body)return fail('Введите сообщение');await db.insert(messages).values({orderId:order.id,body,role:manager?'Менеджер':'Клиент',created:Date.now()});return Response.json({})}
 if(p.action==='close'){
 if(!manager)return fail('Недостаточно прав',403);
 if(order.status==='Закрыт')return Response.json({});
 await db.update(orders).set({status:'Закрыт'}).where(eq(orders.id,order.id));return Response.json({});
 }
 if(p.action==='deliver'||p.action==='accept'||p.action==='revise'){
   const deliver=p.action==='deliver';
   if(manager!==deliver)return fail('Недостаточно прав',403);
   const expected=deliver?'В работе':'На проверке';
   if(order.status!==expected)return fail('Статус заказа изменился',409);
   const changes:{status:string,delivery?:string,revision?:string|null}={status:deliver?'На проверке':p.action==='accept'?'Завершён':'В работе'};
   if(deliver){
     try{const url=new URL(clean(p.url,2000));if(url.protocol!=='https:'||url.username||url.password)throw Error();changes.delivery=url.href}catch{return fail('Укажите HTTPS-ссылку на результат')}
   }else if(p.action==='revise'){
     changes.revision=clean(p.note,2000);
     if(!changes.revision)return fail('Опишите нужные правки');
   }
   const updated=await db.update(orders).set(changes).where(and(eq(orders.id,order.id),eq(orders.status,expected))).returning({id:orders.id});
   return updated.length?Response.json({}):fail('Обновите заказ',409);
 }
 if(!manager)return fail('Доступ только менеджеру',403);
 if(p.action==='quote'&&order.status==='На оценке'){
 const amount=Number(p.amount);let link;try{link=new URL(p.link)}catch{return fail('Введите ссылку на оплату')}
 if(!Number.isSafeInteger(amount)||amount<1||link.protocol!=='https:')return fail('Проверьте сумму и HTTPS-ссылку');
 await db.update(orders).set({amount,link:link.href,status:'Ожидает оплаты'}).where(and(eq(orders.id,order.id),eq(orders.status,'На оценке')));return Response.json({})}
 const next=order.status==='Ожидает оплаты'?'В работе':null;
 if(p.action==='advance'&&next&&p.status===order.status){await db.update(orders).set({status:next}).where(and(eq(orders.id,order.id),eq(orders.status,order.status)));return Response.json({})}
 return fail('Обновите заказ')
}
