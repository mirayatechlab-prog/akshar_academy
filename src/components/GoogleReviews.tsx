import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star, X } from 'lucide-react';
import { parseGoogleReviews, type Review } from '../lib/googleReviews';
import './GoogleReviews.css';

const source = '/assets/data/google-reviews.json';
function MapsLink({url, children}: {url: string; children: string}) {
  return url ? <a className="gr-link" href={url} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={16}/><span className="sr-only"> (opens in a new tab)</span></a> : null;
}

function Stars({value}: {value: number | null}) {
  if (value === null) return null;
  return <span role="img" aria-label={`Rated ${value} out of 5 stars`} className="gr-stars">
    {[1,2,3,4,5].map(i => <Star aria-hidden="true" key={i} size={16} fill={i <= Math.round(value) ? 'currentColor' : 'none'}/>)}
  </span>;
}

function Author({r}: {r: Review}) {
  const [failed, setFailed] = useState(false);
  const initials = r.author.split(/\s+/u).slice(0,2).map(w => Array.from(w)[0]).join('');
  const hue = Array.from(r.author).reduce((sum,c) => sum + c.codePointAt(0)!, 0) % 360;
  return <div className="gr-author"><span aria-hidden="true" className="gr-avatar" style={{backgroundColor:`hsl(${hue} 40% 91%)`}}>
    {r.photo && !failed ? <img src={r.photo} alt="" loading="lazy" onError={() => setFailed(true)}/> : initials}
  </span><div><strong>{r.profile ? <a href={r.profile} target="_blank" rel="noopener noreferrer">{r.author}</a> : r.author}</strong>
    <small>Google Maps{r.date && ' · ' + r.date}</small></div></div>;
}

function Card({r, open}: {r: Review; open: (r: Review) => void}) {
  const preview = useRef<HTMLQuoteElement>(null);
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const el = preview.current!;
    const measure = () => setClipped(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [r.text]);
  return <article className="gr-card">
    <div className="gr-meta"><Stars value={r.rating}/><Quote size={24} aria-hidden="true"/></div>
    <blockquote ref={preview}>{r.text}</blockquote>
    <div className="gr-more">{clipped && <button onClick={() => open(r)}>Read more<span className="sr-only"> by {r.author}</span></button>}</div>
    <Author r={r}/>
  </article>;
}

function ReviewDialog({r, maps, close}: {r: Review; maps: string; close: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    const trigger = document.activeElement as HTMLElement | null;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; trigger?.focus({preventScroll:true}); };
  }, []);
  return <dialog className="gr-dialog" ref={ref} aria-labelledby="gr-detail" onCancel={close} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]');
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }}>
    <header><h3 id="gr-detail">Review by {r.author}</h3><button className="gr-icon" aria-label="Close review" autoFocus onClick={close}><X/></button></header>
    <Author r={r}/><Stars value={r.rating}/><blockquote>{r.text}</blockquote><MapsLink url={maps}>Read reviews on Google</MapsLink>
  </dialog>;
}

export function GoogleReviews() {
  const [data, setData] = useState<ReturnType<typeof parseGoogleReviews>>();
  const [selected, setSelected] = useState<Review | null>(null);
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState('');
  const track = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({visible: 1, page: 0});
  useEffect(() => {
    const controller = new AbortController();
    fetch(source, {signal:controller.signal}).then(async res => {
      if (!res.ok) throw Error();
      setData(parseGoogleReviews(await res.json()));
    }).catch(() => { if (!controller.signal.aborted) setData(parseGoogleReviews(null)); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const el = track.current;
    if (!el || !data?.reviews.length || all) return;
    const measure = () => {
      const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
      const visible = Math.max(1, Math.round((el.clientWidth + 16) / step));
      const end = el.scrollLeft > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      const page = end ? Math.ceil(data.reviews.length / visible)-1 : Math.round(el.scrollLeft / step / visible);
      setLayout(last => last.visible === visible && last.page === page ? last : {visible,page});
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    el.addEventListener('scroll',measure,{passive:true});
    return () => {observer.disconnect(); el.removeEventListener('scroll',measure);};
  }, [data, all]);
  const reviews = data?.reviews || [];
  const pages = Math.ceil(reviews.length / layout.visible);
  function go(page: number) {
    const el = track.current;
    if (!el?.firstElementChild) return;
    el.scrollTo({left: page * layout.visible * ((el.firstElementChild as HTMLElement).offsetWidth + 16),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  const matches = reviews.filter(r => (r.author+' '+r.text).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section id="reviews" className="gr-section" aria-labelledby="google-reviews">
    <div className="gr-wrap"><div className="gr-heading"><div>
      <p className="gr-eyebrow">Real experiences. Real impact.</p><h2 id="google-reviews">Trusted by Students &amp; Parents</h2>
      <p>Discover what our students and parents have to say about their learning journey at Akshar Academy.</p>
    </div><aside><strong>Google Reviews</strong>
      {data?.rating != null && <div>{data.rating} <Stars value={data.rating}/></div>}
      {data?.count != null && <small>{data.count.toLocaleString()} Google ratings</small>}
      {data?.rating == null && data?.count == null && <small>Discover our community's experiences on Google</small>}
      <MapsLink url={data?.maps || ''}>Read Reviews on Google</MapsLink>
    </aside></div>
    {reviews.length > 0 ? <>
      {all ? <div id="gr-collection"><h3>Selected testimonials</h3><label>Search reviews<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Reviewer name or review text"/></label>
        <div className="gr-grid">{matches.map(r => <Card key={r.id} r={r} open={setSelected}/>)}</div>
        {!matches.length && <p role="status">No reviews match your search.</p>}</div> :
        <div role="region" aria-roledescription="carousel" aria-label="Selected testimonials">
          <div ref={track} className="gr-track" tabIndex={0} aria-label="Scroll through testimonials">{reviews.map(r => <Card key={r.id} r={r} open={setSelected}/>)}</div>
          <div className="gr-controls"><button className="gr-icon" disabled={!layout.page} aria-label="Previous testimonials" onClick={() => go(layout.page-1)}><ArrowLeft/></button>
          <span>Page {layout.page+1} of {pages}</span><button className="gr-icon" disabled={layout.page >= pages-1} aria-label="Next testimonials" onClick={() => go(layout.page+1)}><ArrowRight/></button></div>
        </div>}
      <div className="gr-actions"><button className="gr-primary" aria-expanded={all} onClick={() => {setAll(!all); setQuery(''); document.getElementById('google-reviews')?.scrollIntoView({block:'start'});}}>{all ? 'Back to carousel' : 'View All Testimonials'}</button>
      <MapsLink url={data!.maps}>Read All Reviews on Google</MapsLink></div>
    </> : <p role="status">{data ? 'Selected testimonials are currently unavailable.' : 'Loading testimonials…'}</p>}
    {data?.maps && <div className="gr-share"><div><h3>Share Your Akshar Academy Experience</h3><p>Your feedback helps other students and parents make informed decisions about their education.</p></div><MapsLink url={data.maps}>Visit us on Google Maps</MapsLink></div>}
    {/* {data?.updated && <small className="gr-updated">Review collection updated {data.updated}</small>} */}
    </div>{selected && <ReviewDialog r={selected} maps={data!.maps} close={() => setSelected(null)}/>}</section>;
}
