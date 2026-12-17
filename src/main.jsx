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
  {id:'schaste-v-prostom',title:'Счастье в простом',author:'Окунева София',year:'2026',image:'/photos/schaste1.webp',images:['/photos/schaste1.webp','/photos/schaste2.webp']}
];

const posters = [
  ['1',['pulse']],['2',['rassvet']],['3',['portal','modnica','bez-alternativy']],
  ['4',['hod-korolevy','matrica-doriana-greya','zakoltsovannost']],['5',['zazerkalie-ritma','luch-sveta']],
  ['6',['klassika']],['7',['legko']],['8',['tochka-peresecheniya']],['9',['pod-napryazheniem']],
  ['10',['skovannye-odnoy-tsepyu','regulirovshchik']],
  ['11',['esli-tebya-net','vyshe-privychnogo','ozhidanie']],['12',['schaste-v-prostom']]
].map(([number,workIds])=>({number,workIds,works:workIds.map(id=>works.find(work=>work.id===id))}));

function GlitchSwitch({enabled,onToggle}){return <button className="glitch-toggle" type="button" onClick={onToggle} aria-pressed={enabled}><span className="glitch-led"/>GLITCH {enabled?'ON':'OFF'}</button>}
function WorkPage({work,glitch,onToggle}){const images=work.images||[work.image];return <main className="work-page"><div className="detail-toolbar"><a className="back" href="/">← Все плакаты</a><GlitchSwitch enabled={glitch} onToggle={onToggle}/></div>{images.map((image,index)=><img className="hero-image" src={image} alt={images.length>1?`${work.title} — фото ${index+1}`:work.title} key={image}/>)}<div className="work-info"><div><p className="eyebrow">РАБОТА · {work.year}</p><h1 data-glitch-text={work.title}>{work.title}</h1><p className="byline">{work.author}</p>{work.note&&<p className="note">{work.note}</p>}{work.telegram&&<a className="author-link" href={work.telegram} target="_blank" rel="noreferrer">Канал автора <ArrowUpRight size={16}/></a>}</div></div></main>}
function PosterPage({poster,glitch,onToggle}){if(poster.works.length===1)return <WorkPage work={poster.works[0]} glitch={glitch} onToggle={onToggle}/>;return <main className="work-page"><div className="detail-toolbar"><a className="back" href="/">← К выставке</a><GlitchSwitch enabled={glitch} onToggle={onToggle}/></div><p className="eyebrow">ПЛАКАТ {poster.number} · СТРАНИЦА {poster.number} PDF</p><h1 data-glitch-text="Выберите работу">Выберите работу</h1><section className="grid">{poster.works.map(work=><a className="card" href={`/exhibition/shki2026/photo/${work.id}`} key={work.id}><div className="photo"><img src={work.image} alt={work.title}/></div><div className="caption"><div><h3>{work.title}</h3><p>{work.author}</p></div></div></a>)}</section></main>}
function App(){const [glitch,setGlitch]=React.useState(()=>new URLSearchParams(location.search).get('glitch')==='1');function toggleGlitch(){const next=!glitch;const url=new URL(location.href);if(next)url.searchParams.set('glitch','1');else url.searchParams.delete('glitch');history.replaceState(null,'',url);setGlitch(next)}const parts=location.pathname.split('/').filter(Boolean);const slug=decodeURIComponent(parts.at(-1)||'');const poster=parts.includes('poster')?posters.find(item=>item.number===slug):null;const work=works.find(x=>x.id===slug)||(slug==='schaste-v-prostom-2'?works.find(x=>x.id==='schaste-v-prostom'):null);let page;if(poster)page=<PosterPage poster={poster} glitch={glitch} onToggle={toggleGlitch}/>;else if(work)page=<WorkPage work={work} glitch={glitch} onToggle={toggleGlitch}/>;else page=<><header className="top"><a className="brand" href="/"><span className="brand-mark"><Camera size={17}/></span> ШКИ ЛЕГКО</a><div className="top-actions"><a href="#about" className="top-link">О выставке <ArrowUpRight size={15}/></a><GlitchSwitch enabled={glitch} onToggle={toggleGlitch}/></div></header><main><section className="intro"><p className="eyebrow">ШКИ ЛЕГКО · 2026</p><h1 data-glitch-text="Фото- и видеопроизводство.">Фото- и<br/><em>видеопроизводство.</em></h1><div className="intro-bottom"><p>Выставка работ студийцев<br/>Фото- и видеопроизводства.</p><a href="#posters" className="round-link" aria-label="Перейти к плакатам"><ArrowDown/></a></div></section><section id="posters" className="gallery-head"><div><p className="eyebrow">12 ПЛАКАТОВ · 2026</p><h2>Плакаты выставки</h2></div><span>{posters.length} плакатов <i>↘</i></span></section><section className="grid">{posters.map(poster=><a className="card" href={`/exhibition/shki2026/poster/${poster.number}`} key={poster.number}><div className="photo poster-card"><span className="poster-number">{String(poster.number).padStart(2,'0')}</span><span className="open"><ArrowUpRight size={18}/></span></div><div className="caption"><div><h3>Плакат {poster.number}</h3><p>{poster.works.length} {poster.works.length===1?'работа':poster.works.length<5?'работы':'работ'}</p></div><span>PDF · {poster.number}</span></div></a>)}</section><section className="about" id="about"><div><p className="eyebrow">О ВЫСТАВКЕ</p><h2>ШКИ ЛЕГКО</h2></div><p>Выставка работ студийцев Фото- и видеопроизводства. Названия и авторство указаны участниками выставки.</p></section></main><footer><a className="brand" href="/"><span className="brand-mark"><Camera size={16}/></span> ШКИ ЛЕГКО</a><span>Выставка · 2026</span></footer></>;return <div className={glitch?'glitch-mode':''}>{page}</div>}

createRoot(document.getElementById('root')).render(<App/>);

