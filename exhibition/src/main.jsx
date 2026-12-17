import React from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Camera } from 'lucide-react';
import './style.css';

const works = [
  {id:'pulse',title:'Пульс большого города',author:'Иван Циулин',year:'2026',image:'/photos/pulse.webp',telegram:'https://t.me/vantuzphoto'},
  {id:'rassvet',title:'Рассвет',author:'Дедова Николь',year:'2026',image:'/photos/rassvet.webp',telegram:'https://t.me/njka_jpg'},
  {id:'portal',title:'Портал',author:'Иван Циулин',year:'2026',image:'/photos/portal.webp',telegram:'https://t.me/vantuzphoto'},
  {id:'modnica',title:'Модница',author:'Иван Циулин',year:'2026',image:'/photos/modnica.webp',telegram:'https://t.me/vantuzphoto'},
  {id:'bez-alternativy',title:'Без альтернативы',author:'Иван Циулин',year:'2026',image:'/photos/bezalt.webp',telegram:'https://t.me/vantuzphoto'},
  {id:'hod-korolevy',title:'Ход королевы',author:'Панасенко Василиса',year:'2026',image:'/photos/hod.webp'},
  {id:'matrica-doriana-greya',title:'Матрица от Дориана Грея',author:'Кулабухов Роман',year:'2026',image:'/photos/matrica.webp'},
  {id:'zakoltsovannost',title:'Закольцованность',author:'Тарасова Варвара',year:'2026',image:'/photos/kolco.webp'},
  {id:'zazerkalie-ritma',title:'Зазеркалье ритма',author:'Саттарова Руслана',year:'2026',image:'/photos/zazerkalye.webp'},
  {id:'luch-sveta',title:'Луч света',author:'Терешев Артем',year:'2026',image:'/photos/luch.webp'},
  {id:'klassika',title:'Классика',author:'Люльков Федор',year:'2026',image:'/photos/culture.webp',telegram:'https://t.me/unkai_jpg'},
  {id:'legko',title:'Легко',author:'Люльков Федор',year:'2026',image:'/photos/legko.webp',telegram:'https://t.me/unkai_jpg'},
  {id:'tochka-peresecheniya',title:'Точка пересечения',author:'Терешев Артем',year:'2026',image:'/photos/tochka.webp'},
  {id:'pod-napryazheniem',title:'Под напряжением',author:'Дедова Николь',year:'2026',image:'/photos/podnapryazheniem.webp',telegram:'https://t.me/njka_jpg'},
  {id:'skovannye-odnoy-tsepyu',title:'Скованные одной цепью',author:'Саттарова Руслана',year:'2026',image:'/photos/cep.webp'},
  {id:'regulirovshchik',title:'Регулировщик',author:'Золенко Виктория',year:'2026',image:'/photos/reg.webp'},
  {id:'esli-tebya-net',title:'Если тебя нет, то и меня нет',author:'Дедова Николь',year:'2026',image:'/photos/esli.webp',telegram:'https://t.me/njka_jpg'},
  {id:'vyshe-privychnogo',title:'Выше привычного',author:'Дедова Николь',year:'2026',image:'/photos/vyshe.webp',telegram:'https://t.me/njka_jpg'},
  {id:'ozhidanie',title:'Ожидание',author:'Череменина Анна',year:'2026',image:'/photos/ozhidanie.webp'},
  {id:'schaste-v-prostom',title:'Счастье в простом',author:'Окунева София',year:'2026',image:'/photos/schaste1.webp'},
  {id:'schaste-v-prostom-2',title:'Счастье в простом 2',author:'Окунева София',year:'2026',image:'/photos/schaste2.webp'}
];

function WorkPage({work}){return <main className="work-page"><a className="back" href="/">← Все работы</a><img className="hero-image" src={work.image} alt={work.title}/><div className="work-info"><div><p className="eyebrow">РАБОТА {String(works.indexOf(work)+1).padStart(2,'0')} · {work.year}</p><h1>{work.title}</h1><p className="byline">{work.author}</p>{work.note&&<p className="note">{work.note}</p>}{work.telegram&&<a className="author-link" href={work.telegram} target="_blank" rel="noreferrer">Канал автора <ArrowUpRight size={16}/></a>}</div></div></main>}
function App(){const slug=decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1)||'');const work=works.find(x=>x.id===slug);if(work)return <WorkPage work={work}/>;return <><header className="top"><a className="brand" href="/"><span className="brand-mark"><Camera size={17}/></span> ФОТО- И ВИДЕОПРОИЗВОДСТВО</a><a href="#about" className="top-link">О выставке <ArrowUpRight size={15}/></a></header><main><section className="intro"><p className="eyebrow">ВЫСТАВКА · 2026</p><h1>Фото- и<br/><em>видеопроизводство.</em></h1><div className="intro-bottom"><p>Выставка работ студийцев<br/>Фото- и видеопроизводства.</p><a href="#works" className="round-link" aria-label="Перейти к работам"><ArrowDown/></a></div></section><section id="works" className="gallery-head"><div><p className="eyebrow">ВЫСТАВКА · 2026</p><h2>Работы студийцев</h2></div><span>{works.length} работ <i>↘</i></span></section><section className="grid">{works.map((w,i)=><a className={`card card-${i+1}`} href={`/exhibition/spring-2027/photo/${w.id}`} key={w.id}><div className="photo"><img src={w.image} alt={w.title}/><span className="number">{String(i+1).padStart(2,'0')}</span><span className="open"><ArrowUpRight size={18}/></span></div><div className="caption"><div><h3>{w.title}</h3><p>{w.author}</p></div><span>{w.year}</span></div></a>)}</section><section className="about" id="about"><div><p className="eyebrow">О ВЫСТАВКЕ</p><h2>Фото- и видеопроизводство.</h2></div><p>Выставка работ студийцев Фото- и видеопроизводства. Названия, авторы и фотографии предоставлены участниками.</p></section></main><footer><a className="brand" href="/"><span className="brand-mark"><Camera size={16}/></span> ФОТО- И ВИДЕОПРОИЗВОДСТВО</a><span>Выставка · 2026</span></footer></>}

createRoot(document.getElementById('root')).render(<App/>);
