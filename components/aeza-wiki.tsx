'use client';
import {useState} from 'react';
import {BookOpen,Info,Search} from 'lucide-react';
import {articles} from '../app/docs';

export default function AezaWiki() {
  const [active,setActive]=useState(0),[query,setQuery]=useState('');
  const filtered=articles.map((article,index)=>({...article,index})).filter(article=>article.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const article=articles[active];
  return <div className="aeza-wiki">
    <aside className="aeza-wiki-nav"><div className="aeza-wiki-brand"><BookOpen size={20}/> KernelStudios <b>Wiki</b></div>
      <label className="aeza-wiki-search"><Search size={16}/><input aria-label="Поиск по справке" placeholder="Поиск" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <small>БАЗА ЗНАНИЙ</small>{filtered.map(item=><button key={item.title} className={active===item.index?'active':''} onClick={()=>setActive(item.index)}>{item.title}</button>)}
      {!filtered.length&&<p>Ничего не найдено</p>}
    </aside>
    <div className="aeza-wiki-article"><small>СПРАВКА / KERNELSTUDIOS.CC</small><h1>{active===0?'База знаний KernelStudios.cc':article.title}</h1>
      <p>Инструкции по работе с заказами, оплатой и результатами разработки.</p>
      <div className="aeza-wiki-tip"><Info size={18}/><span>Если не нашли ответ, напишите менеджеру в чате нужного заказа.</span></div>
      <h2 id="aeza-guide">Знакомство</h2><p>Создайте заявку с описанием задачи, e-mail для связи и IP для ручной выдачи результата. После оценки менеджер укажет стоимость и обсудит детали в чате.</p>
      <h2 id="aeza-steps">{article.title}</h2><ol>{article.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <div className="aeza-wiki-example"><small>{article.command}</small><pre>{article.example}</pre></div>
      <h2 id="aeza-more">Популярные статьи и инструкции</h2><div className="aeza-wiki-links">{articles.filter((_,i)=>i!==active).slice(0,4).map(item=><button key={item.title} onClick={()=>setActive(articles.indexOf(item))}>{item.title} →</button>)}</div>
    </div>
    <nav className="aeza-wiki-toc" aria-label="Содержание"><small>Содержание</small><a href="#aeza-guide">Знакомство</a><a href="#aeza-steps">{article.title}</a><a href="#aeza-more">Другие инструкции</a></nav>
  </div>;
}
