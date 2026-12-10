import {Bell, BookOpen, ChevronDown, CircleHelp, CreditCard, FileText, FolderOpen, Globe2, Headphones, Home, LayoutDashboard, Plus, Settings2, Users, Wallet} from 'lucide-react';

type Props = {
  name: string;
  avatar: string;
  balance: number;
  section: string;
  onNavigate: (section: string) => void;
  onProfile: () => void;
  onHelp: () => void;
};

export default function AezaSidebar({name,avatar,balance,section,onNavigate,onProfile,onHelp}: Props) {
  const links = [
    {id:'admin',label:'Дом',icon:Home},
    {id:'orders',label:'Мои услуги',icon:FolderOpen},
    {id:'domains',label:'Мои домены',icon:Globe2,disabled:true},
    {id:'wallet',label:'Финансы',icon:Wallet},
    {id:'referral',label:'Реф. система',icon:Users,disabled:true},
    {id:'aeza-tasks',label:'Администрирование',icon:LayoutDashboard},
    {id:'docs',label:'Поддержка',icon:Headphones},
  ];
  return <aside className="aeza-sidebar">
    <div className="aeza-identity">
      <button className="aeza-user" onClick={onProfile}><span className="aeza-avatar">{avatar?<img src={avatar} alt=""/>:name.slice(0,2).toUpperCase()}</span><strong>{name}</strong><Bell size={18}/></button>
      <button className="aeza-money" onClick={()=>onNavigate('wallet')}><b>{balance.toLocaleString('ru-RU')} ₽</b><span>Баланс</span></button>
    </div>
    <nav aria-label="Разделы кабинета">{links.map(({id,label,icon:Icon,...rest})=><button key={id} className={section===id?'active':''} disabled={'disabled' in rest} title={'disabled' in rest?'Этот раздел пока не подключён':undefined} onClick={()=>onNavigate(id)}><span>{label}</span><Icon size={19}/></button>)}</nav>
    <div className="aeza-sidebar-bottom">
      <button className="aeza-add" onClick={()=>onNavigate('orders')}>Все заявки <Plus size={16}/><ChevronDown size={15}/></button>
      <button onClick={onHelp}>База знаний <BookOpen size={19}/></button>
      <button onClick={onProfile}>Настройки <Settings2 size={19}/></button>
      <button onClick={()=>onNavigate('invoices')}>Счета <CreditCard size={19}/></button>
      <button onClick={()=>onNavigate('files')}>Файлы <FileText size={19}/></button>
      <button onClick={()=>onNavigate('history')}>История <CircleHelp size={19}/></button>
      <a className="aeza-standard" href="/">Обычный кабинет</a>
      <small>KernelStudios.cc</small>
    </div>
  </aside>;
}
