import {useState} from 'react';
import {ArrowRight, ArrowUpRight, Bell, CreditCard, FileText, FolderOpen, MessageSquare, Plus, Search} from 'lucide-react';

type Order = {id:string,name:string,service:string,status:string,deliveryIp:string|null,amount:number|null};
type Props = {orders:Order[], onNavigate:(section:string)=>void,onOrder:(id:string)=>void};

export function AezaDashboard({orders,onNavigate,onOrder}:Props) {
  return <div className="aeza-home">
    <div className="aeza-headline"><span>ДОМ</span><h1>МОИ УСЛУГИ</h1></div>
    <div className="aeza-table-wrap"><table className="aeza-table"><thead><tr><th>Имя</th><th>Услуга</th><th>IP для выдачи</th><th>Цена</th><th>Состояние</th><th/></tr></thead>
      <tbody>{orders.slice(0,5).map(o=><tr key={o.id} onClick={()=>onOrder(o.id)} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')onOrder(o.id)}}>
        <td><strong>{o.name}</strong></td><td>{o.service}</td><td>{o.deliveryIp||'—'}</td><td>{o.amount?`${o.amount.toLocaleString('ru-RU')} ₽`:'На оценке'}</td><td><span className="aeza-status"><i/>{o.status}</span></td><td><ArrowUpRight size={17}/></td>
      </tr>)}</tbody></table>{!orders.length&&<div className="aeza-no-orders">Заявок пока нет. Новые заказы появятся здесь.</div>}</div>
    <div className="aeza-promo-grid">
      <button onClick={()=>onNavigate('orders')}><FolderOpen size={35}/><strong>Заказы студии</strong><span>Заявки, этапы и общение по проектам</span><em>Открыть <ArrowRight size={19}/></em></button>
      <button onClick={()=>onNavigate('wallet')}><CreditCard size={35}/><strong>Финансы</strong><span>Баланс и история операций</span><em>Перейти <ArrowRight size={19}/></em></button>
      <button onClick={()=>onNavigate('files')}><FileText size={35}/><strong>Файлы проектов</strong><span>Переданные результаты работ</span><em>Открыть <ArrowRight size={19}/></em></button>
      <button onClick={()=>onNavigate('docs')}><MessageSquare size={35}/><strong>Поддержка</strong><span>Информация о работе студии</span><em>Подробнее <ArrowRight size={19}/></em></button>
    </div>
  </div>;
}

export function AezaTasks({orders,onNavigate,onOrder}:Props) {
  const tasks=[
    {title:'Оценка заявок',description:'Проверьте новые запросы и выставьте счёт',target:'orders',count:orders.filter(o=>o.status==='На оценке').length,icon:Bell},
    {title:'Подтверждение оплаты',description:'Проверьте счета перед началом работы',target:'invoices',count:orders.filter(o=>o.status==='Ожидает оплаты').length,icon:CreditCard},
    {title:'Проекты в работе',description:'Сдача результата и обсуждение правок',target:'orders',count:orders.filter(o=>o.status==='В работе').length,icon:FolderOpen},
    {title:'Управление балансом',description:'Проверка, начисления и списания',target:'wallet',count:null,icon:Plus},
  ];
  return <div className="aeza-tasks"><h1>Администрирование</h1><div className="aeza-task-grid">{tasks.map(({title,description,target,count,icon:Icon})=><button key={title} onClick={()=>onNavigate(target)}><Icon size={18}/><span><strong>{title}</strong><small>{description}</small></span>{count!==null&&<em>{count}</em>}</button>)}</div>
    <h2>Последние заявки</h2>{orders.slice(0,6).map(o=><button className="aeza-task-order" key={o.id} onClick={()=>onOrder(o.id)}><span>{o.name}<small>{o.service}</small></span><span>{o.status}</span></button>)}{!orders.length&&<p>Новых заявок нет.</p>}</div>;
}

export function AezaOrders({orders,onOrder}:Pick<Props,'orders'|'onOrder'>){
  const [query,setQuery]=useState(''),[status,setStatus]=useState('Все статусы');
  const filtered=orders.filter(o=>(status==='Все статусы'||o.status===status)&&`${o.name} ${o.service}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <div className="aeza-orders"><h1>Мои услуги</h1><p>Заявки студии и их текущие этапы.</p>
    <div className="aeza-orders-tools"><label><Search size={18}/><input aria-label="Поиск по заказам" placeholder="Поиск по заявкам" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <select aria-label="Фильтр по статусу" value={status} onChange={e=>setStatus(e.target.value)}>{['Все статусы','На оценке','Ожидает оплаты','В работе','На проверке','Завершён','Закрыт'].map(s=><option key={s}>{s}</option>)}</select></div>
    <div className="aeza-table-wrap"><table className="aeza-table"><thead><tr><th>Название</th><th>Услуга</th><th>IP для выдачи</th><th>Стоимость</th><th>Состояние</th><th/></tr></thead>
      <tbody>{filtered.map(o=><tr key={o.id} onClick={()=>onOrder(o.id)} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')onOrder(o.id)}}><td><strong>{o.name}</strong></td><td>{o.service}</td><td>{o.deliveryIp||'—'}</td><td>{o.amount?`${o.amount.toLocaleString('ru-RU')} ₽`:'—'}</td><td><span className="aeza-status"><i/>{o.status}</span></td><td><ArrowUpRight size={17}/></td></tr>)}</tbody></table>
      {!filtered.length&&<div className="aeza-no-orders">{orders.length?'Ничего не найдено':'Заявок пока нет.'}</div>}</div></div>;
}

export function AezaReferral(){
  return <div className="aeza-referral"><h1>Реферальная программа</h1><div className="aeza-referral-grid">
    <section><strong>Программа пока не подключена</strong><p>Реферальные ссылки, начисления и вывод средств появятся здесь после запуска программы.</p><span>Нет доступных операций</span></section>
    <section><strong>История</strong><p>Когда реферальная система появится, в этом разделе можно будет просмотреть её операции.</p></section>
  </div></div>;
}
