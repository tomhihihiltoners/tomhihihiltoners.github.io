import React from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import './style.css';

const works = [
  {id:'pulse',title:'Пульс города',author:'Иван Циулин',year:'2026',image:'/photos/pulse.webp',telegram:'https://t.me/vantuzphoto',note:"Эксперимент с длинной выдержкой и движением камеры в темноте. Огни фонарей превратились в резкие светящиеся линии, которые складываются в хаотичную графику на черном фоне."},
  {id:'rassvet',title:'Рассвет',author:'Дедова Николь',year:'2026',image:'/photos/rassvet.webp',telegram:'https://t.me/njka_jpg',note:"Обычное утро, пока вся комната вдруг не стала красной. Ради такого вида стоило задержаться у окна."},
  {id:'portal',title:'Портал',author:'Иван Циулин',year:'2026',image:'/photos/portal.webp',telegram:'https://t.me/vantuzphoto',note:"Темный хвойный лес и узкая тропинка, которая выводит прямо к просвету между деревьями. Весь кадр держится на контрасте глубоких теней и резкого пятна солнца в конце пути."},
  {id:'modnica',title:'Модница',author:'Иван Циулин',year:'2026',image:'/photos/modnica.webp',telegram:'https://t.me/vantuzphoto',note:"Поймал синицу в сосновом лесу, пока она на секунду замерла на ветке. Снимал на открытой диафрагме, чтобы отделить птицу от пестрого фона и собрать свет в мягкое боке."},
  {id:'bez-alternativy',title:'Без альтернатив',author:'Иван Циулин',year:'2026',image:'/photos/bezalt.webp',telegram:'https://t.me/vantuzphoto',note:"Изгиб железнодорожных путей, уходящий в глубь осеннего леса. Пасмурный свет убрал резкие тени и вытянул на первый план четкую геометрию рельсов на фоне приглушенной природы."},
  {id:'hod-korolevy',title:'Ход королевы',author:'Панасенко Василиса',year:'2026',image:'/photos/hod.webp',note:"люди часто пытаются увидеть в себе что-то большее, и сильно занижают свою самооценку, не видя своей уникальности, ведь пешка тоже прекрасная фигура. Эта фотография показывает что нужно ценить себя таким, какой ты есть."},
  {id:'matrica-doriana-greya',title:'Матрица от Дориана Грея',author:'Кулабухов Роман',year:'2026',image:'/photos/matrica.webp',note:"человек может быть красивым, а характер у него может быть плохим и грубым. Эта идея у меня родилась тогда когда я смотрел обычный референс в интернете."},
  {id:'zakoltsovannost',title:'Закольцованность',author:'Тарасова Варвара',year:'2026',image:'/photos/kolco.webp'},
  {id:'zazerkalie-ritma',title:'Зазеркалье ритма',author:'Саттарова Руслана',year:'2026',image:'/photos/zazerkalye.webp',note:"Чаще всего мы не смотрим на лица прохожих, но именно лужи помогают взглянуть на мир под другим углом."},
  {id:'luch-sveta',title:'Луч света',author:'Терешев Артем',year:'2026',image:'/photos/luch.webp',note:"Глядя на эти заросли, легко забыть, что это город."},
  {id:'klassika',title:'Классика',author:'Люльков Федор',year:'2026',image:'/photos/culture.webp',portfolio:'https://unkaiph.vigbo.gallery/gallery/portfolio/',note:"Эксперимент со вспышкой на прогулке в центре холодным зимним вечером."},
  {id:'legko',title:'Легко',author:'Люльков Федор',year:'2026',image:'/photos/legko.webp',portfolio:'https://unkaiph.vigbo.gallery/gallery/portfolio/',note:"Эксперимент со вспышкой после занятия."},
  {id:'tochka-peresecheniya',title:'Точка пересечения',author:'Терешев Артем',year:'2026',image:'/photos/tochka.webp',note:"У каждого свой уникальный путь."},
  {id:'pod-napryazheniem',title:'Под напряжением',author:'Дедова Николь',year:'2026',image:'/photos/podnapryazheniem.webp',telegram:'https://t.me/njka_jpg',note:"Хотелось показать непредсказуемость, ощущение хаоса и беспокойства неба."},
  {id:'skovannye-odnoy-tsepyu',title:'Скованные одной цепью',author:'Саттарова Руслана',year:'2026',image:'/photos/cep.webp',note:"Даже самый темный переход может стать самым лучшим укрытием от сильного дождя, ведь мы вместе."},
  {id:'regulirovshchik',title:'Регулировщик',author:'Золенко Виктория',year:'2026',image:'/photos/reg.webp'},
  {id:'esli-tebya-net',title:'Если тебя нет, то и меня нет',author:'Дедова Николь',year:'2026',image:'/photos/esli.webp',telegram:'https://t.me/njka_jpg',note:"Изменчивость и мимолетность природных явлений, которые мы редко замечаем."},
  {id:'vyshe-privychnogo',title:'Выше привычного',author:'Дедова Николь',year:'2026',image:'/photos/vyshe.webp',telegram:'https://t.me/njka_jpg',note:"Ощущение отстраненности и свободы, красота простого момента."},
  {id:'ozhidanie',title:'Ожидание',author:'Череменина Анна',year:'2026',image:'/photos/ozhidanie.webp'},
  {id:'schaste-v-prostom',title:'Счастье в простом',author:'Окунева София',year:'2026',image:'/photos/schaste1.webp',images:['/photos/schaste1.webp','/photos/schaste2.webp'],note:"Мгновения, в которых жизнь не требует ничего большего."}
];

const posters = [
  ['1',['pulse']],['2',['rassvet']],['3',['portal','modnica','bez-alternativy']],
  ['4',['hod-korolevy','matrica-doriana-greya','zakoltsovannost']],['5',['zazerkalie-ritma','luch-sveta']],
  ['6',['klassika']],['7',['legko']],['8',['tochka-peresecheniya']],['9',['pod-napryazheniem']],
  ['10',['skovannye-odnoy-tsepyu','regulirovshchik']],
  ['11',['esli-tebya-net','vyshe-privychnogo','ozhidanie']],['12',['schaste-v-prostom']]
].map(([number,workIds])=>({number,workIds,works:workIds.map(id=>works.find(work=>work.id===id))}));

const exhibitionPath = '/exhibition/shki2026';
const catalog = '/#posters';
const posterPath = (poster) => exhibitionPath + '/poster/' + poster.number;
const workPath = (work) => exhibitionPath + '/photo/' + work.id;
const countLabel = (count) => count === 1 ? '1 работа' : count + ' работы';

function Header({ back }) {
  return (
    <header className="top frame">
      <a className="brand" href="/">
        <img src="/logo/logo.webp" alt="" width="34" height="34" />
        ШКИ «Легко.»
      </a>
      {back ? <a href={back.href}>← {back.label}</a> : <a href={catalog}>К плакатам <ArrowDown size={16} aria-hidden="true" /></a>}
    </header>
  );
}

function PosterCard({ poster }) {
  const first = poster.works[0];
  return (
    <a className="poster-card" href={posterPath(poster)}>
      <div className="preview"><img src={first.image.replace('/photos/', '/previews/')} alt="" loading="lazy" decoding="async" /></div>
      <div className="listing">
        <span className="index">{poster.number.padStart(2, '0')}</span>
        <div><h3>{poster.works.length === 1 ? first.title : 'Плакат ' + poster.number}</h3>
          <p>{poster.works.length === 1 ? first.author : countLabel(poster.works.length)}</p></div>
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>
    </a>
  );
}

function HomePage() {
  const opening = posters[0];
  const featured = opening.works[0];
  return (
    <>
      <Header />
      <main className="frame">
        <section className="intro" aria-labelledby="exhibition-title">
          <div className="intro-line"><p>Выставка Школы креативных индустрий</p><span className="index">2026</span></div>
          <h1 id="exhibition-title">Легко<span>.</span></h1>
          
          <a className="featured" href={posterPath(opening)}>
            <img src={featured.image} alt="" fetchPriority="high" />
            <div className="listing"><span className="index">01</span><div><h2>{featured.title}</h2><p>{featured.author}</p></div><ArrowUpRight size={20} aria-hidden="true" /></div>
          </a>
        </section>
        <section id="posters" aria-labelledby="posters-title">
          <div className="section-heading"><h2 id="posters-title">Плакаты выставки</h2><span className="index">{posters.length} плакатов</span></div>
          <div className="poster-grid">{posters.map((poster) => <PosterCard key={poster.number} poster={poster} />)}</div>
        </section>
      </main>
      <footer className="frame"><span>ШКИ «Легко.»</span><span>2026</span></footer>
    </>
  );
}

function FeedbackForm({ work }) {
  const [busy, setBusy] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState('');
  const inputId = React.useId();
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = String(new FormData(form).get('message') || '').trim();
    if (busy) return;
    if (message.length < 3) { setError('Напишите хотя бы 3 символа.'); return; }
    setBusy(true);
    setError('');
    try {
      const base = import.meta.env.VITE_FEEDBACK_API_URL || 'https://macgateway.tail6f1679.ts.net';
      const response = await fetch(base + '/api/wishes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId: work.id, message }),
        signal: AbortSignal.timeout(25000)
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'Не удалось отправить отклик.');
      setSent(true);
      form.reset();
    } catch (failure) {
      setError(failure instanceof TypeError || failure.name === 'TimeoutError'
        ? 'Сервис временно недоступен. Попробуйте позже.'
        : failure.message || 'Не удалось отправить отклик.');
    } finally { setBusy(false); }
  }
  return <section className="feedback" aria-labelledby={inputId + '-title'}>
    <h2 id={inputId + '-title'}>Оставить отклик автору</h2>
    {sent ? <p role="status">Спасибо! Отклик доставлен автору в Telegram.</p> :
      <form onSubmit={submit}>
        <label htmlFor={inputId}>Ваше впечатление</label>
        <textarea id={inputId} name="message" placeholder="Что вам запомнилось в этой работе?" minLength={3} maxLength={1000} required disabled={busy} />
        <small>До 1000 символов. Отклик придёт автору в Telegram и не появится на сайте.</small>
        <button type="submit" disabled={busy}>{busy ? 'Отправляем…' : 'Отправить отклик'}</button>
        {error && <p className="feedback-error" role="alert">{error}</p>}
      </form>}
  </section>;
}

function WorkPage({ work, poster, fromPoster = false }) {
  const images = work.images ?? [work.image];
  const back = poster && poster.works.length > 1 && !fromPoster
    ? { href: posterPath(poster), label: 'Плакат ' + poster.number }
    : { href: catalog, label: 'Все плакаты' };
  return (
    <>
      <Header back={back} />
      <main className="frame detail">
        <header className="work-info">
          {poster && <p className="index">Плакат {poster.number} / {work.year}</p>}
          <h1>{work.title}</h1>
          <p className="byline">{work.author}</p>
          {work.note && <p>{work.note}</p>}
          {work.portfolio ? <a className="author-link" href={work.portfolio} target="_blank" rel="noreferrer">Посмотреть портфолио <ArrowUpRight size={16} aria-hidden="true" /></a> : work.telegram && <a className="author-link" href={work.telegram} target="_blank" rel="noreferrer">Канал автора <ArrowUpRight size={16} aria-hidden="true" /></a>}
          <FeedbackForm key={work.id} work={work} />
        </header>
        <div className="work-images">
          {images.map((image, index) => (
            <figure key={image}><img src={image} alt={images.length === 1 ? work.title : work.title + ' — фото ' + (index + 1)} loading={index === 0 ? 'eager' : 'lazy'} /></figure>
          ))}
        </div>
      </main>
    </>
  );
}

function PosterPage({ poster }) {
  if (poster.works.length === 1) return <WorkPage work={poster.works[0]} poster={poster} fromPoster />;
  return (
    <>
      <Header back={{ href: catalog, label: 'Все плакаты' }} />
      <main className="frame poster-page">
        <div className="section-heading"><h1>Плакат {poster.number}</h1><span className="index">{countLabel(poster.works.length)}</span></div>
        <div className="work-grid">
          {poster.works.map((work) => (
            <a key={work.id} href={workPath(work)} className="work-link">
              <div className="preview"><img src={work.image} alt="" decoding="async" /></div>
              <div className="listing"><div><h2>{work.title}</h2><p>{work.author}</p></div><ArrowUpRight size={20} aria-hidden="true" /></div>
            </a>
          ))}
        </div>
      </main>
    </>
  );
}

function App() {
  const parts = location.pathname.split('/').filter(Boolean);
  const slug = parts.at(-1);
  const poster = parts.includes('poster') && posters.find((item) => item.number === slug);
  if (poster) return <PosterPage poster={poster} />;
  const workId = slug === 'schaste-v-prostom-2' ? 'schaste-v-prostom' : slug;
  const work = works.find((item) => item.id === workId);
  if (work) return <WorkPage work={work} poster={posters.find((item) => item.workIds.includes(workId))} />;
  return <HomePage />;
}

createRoot(document.getElementById('root')).render(<App />);
