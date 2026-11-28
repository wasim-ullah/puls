import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReserveUsername from '../components/ReserveUsername';
import { Loader, WorkCard } from '../components/ui';
import { publicUrl } from '../lib/media';
import { supabase } from '../lib/supabase';
import type { Category, WorkCard as WorkCardData } from '../lib/types';
import { clientLabel, useTitle } from '../lib/util';

const STATS: [string, string][] = [
  ['Price', 'Free in early access'],
  ['Set up', 'About ten minutes'],
  ['Your link', 'laud.pro/@you'],
  ['Confidential clients', 'Results shown, names hidden'],
  ['Verification', 'Reviewed by the Laud team'],
  ['Remote jobs', 'Marketing roles, refreshed often'],
];

const WHY: [string, string, string][] = [
  ['why-result', 'Lead with the result', 'Every piece of work shows its strongest number on the card, so people see the impact before they click.'],
  ['why-confidential', 'Keep clients confidential', 'Show the work and the numbers while the brand name stays private.'],
  ['why-team', 'Credit the whole team', 'Name the people who made it, from the strategist to the editor.'],
  ['why-verified', 'Get verified', 'A red tick from the Laud team after we review the person behind the profile.'],
  ['why-covers', 'Covers made for you', 'No design skills needed. Laud can build a clean cover from your title and top result.'],
];

// Card colours for categories: [card, icon outer, icon inner]
const PALETTE: [string, string, string][] = [
  ['#D9461E', '#F2A23A', '#3B3F9E'],
  ['#3B3F9E', '#6B70C9', '#F2D7A0'],
  ['#1F2A8A', '#3C4BC0', '#F2C230'],
  ['#0F6E7A', '#4FA3A5', '#1E3B3F'],
  ['#2C7FB8', '#7FB8DE', '#F28C38'],
  ['#1E6B3A', '#0F4A27', '#2E5BB8'],
  ['#6FA86C', '#2F6B2C', '#F2B84B'],
  ['#E0794A', '#B8532A', '#F7D9B0'],
  ['#7A2E1F', '#B8532A', '#F2B84B'],
  ['#E8636A', '#3B3F9E', '#E8C4A0'],
];

const FAQ: [string, string][] = [
  ['What is Laud?', 'Laud is a portfolio platform for marketers. You get a page at laud.pro/@you to show your campaigns with the results, the story and the team behind them.'],
  ['Is it free?', 'Yes. Claiming your username and publishing your work is free while Laud is in early access.'],
  ['Can I show work without naming the client?', 'Yes. Mark a piece of work as confidential and describe the client in your own words, such as “a regional skincare brand”. Laud never publishes the name.'],
  ['How does the red tick work?', 'The Laud team reviews profiles and marks real, active marketers as verified. Verified results, where the numbers themselves are checked, are coming next.'],
  ['Do I need to design covers?', 'No. Upload your own image, or let Laud build a clean cover from your title and your top result.'],
  ['Where do the jobs come from?', 'Remote marketing roles come from trusted public job boards. Every listing credits its source, and you apply on the original site.'],
];

function Arrows({ rail }: { rail: React.RefObject<HTMLDivElement> }) {
  const go = (dir: number) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 700), behavior: 'smooth' });
  };
  return (
    <div className="hm-arrows">
      <button type="button" aria-label="Previous" onClick={() => go(-1)}>←</button>
      <button type="button" aria-label="Next" onClick={() => go(1)}>→</button>
    </div>
  );
}

function Featured({ works }: { works: WorkCardData[] }) {
  const picks = works.filter((w) => w.headline_value).slice(0, 4);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (picks.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % picks.length), 7000);
    return () => clearInterval(t);
  }, [picks.length]);
  if (picks.length === 0) return null;
  const w = picks[Math.min(i, picks.length - 1)];
  const cover = publicUrl('work-media', w.cover_path);
  const by = [w.display_name || (w.username ? `@${w.username}` : ''), clientLabel(w)].filter(Boolean).join(' · ');
  return (
    <section className="wrap hm-sec">
      <div className="hm-sh"><div><h2>Featured campaigns</h2><p>Results worth a second look.</p></div></div>
      <div className="hm-slide">
        <div className="im">{cover ? <img src={cover} alt="" /> : null}</div>
        <div className="tx">
          <span className="eyebrow" style={{ color: '#DDD' }}>{[w.category_name, w.is_sample ? 'Sample' : ''].filter(Boolean).join(' · ')}</span>
          <h3>{w.title}</h3>
          <span className="big">{w.headline_value}</span>
          <span className="meta">{w.headline_metric}{by ? ` · ${by}` : ''}</span>
          <Link to={`/@${w.username}/${w.slug}`} className="btn btn-white" style={{ alignSelf: 'flex-start', marginTop: 10 }}>View case study <span className="ar">→</span></Link>
          {picks.length > 1 && (
            <div className="hm-dots">
              {picks.map((p, n) => <button key={p.id} type="button" className={n === i ? 'on' : ''} aria-label={`Show ${p.title}`} onClick={() => setI(n)} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useTitle('');
  const [works, setWorks] = useState<WorkCardData[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const whyRail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from('work_cards').select('*').eq('status', 'published').order('published_at', { ascending: false }).limit(10)
      .then(({ data }) => setWorks((data as WorkCardData[] | null) ?? []));
    supabase.from('categories').select('*').order('sort').then(({ data }) => setCats((data as Category[] | null) ?? []));
  }, []);

  return (
    <>
      <section className="hm-hero">
        <div className="hm-grid">
          <div className="rv">
            <h1 className="display">The marketing portfolio to earn credibility.</h1>
            <p className="hm-sub">Show the campaigns you’re proud of, with the results and the team behind them.</p>
            <div style={{ maxWidth: 520 }}><ReserveUsername /></div>
          </div>
          <div className="hm-vid rv" style={{ ['--d' as string]: '.15s' }}>
            <img src="/home/hero.jpg" alt="A marketer presenting campaign results to a team" width={1600} height={1067} />
            <div className="hm-lt"><b>Your work, with the numbers</b><span>One link for every client and recruiter</span></div>
          </div>
        </div>
        <div className="hm-stats">
          {STATS.map(([k, v]) => <div key={k}><span className="k">{k}</span><span className="v">{v}</span></div>)}
        </div>
      </section>

      <section className="wrap hm-sec">
        <div className="hm-sh"><h2>Why marketers choose Laud</h2><Arrows rail={whyRail} /></div>
        <div className="hm-rail" ref={whyRail}>
          {WHY.map(([img, h, p]) => (
            <Link key={img} to="/how-it-works" className="hm-why">
              <img src={`/home/${img}.jpg`} alt="" loading="lazy" />
              <div className="in"><h3>{h}</h3><p>{p}</p><span className="vbtn">View more</span></div>
            </Link>
          ))}
        </div>
      </section>

      {works && <Featured works={works} />}

      <section className="wrap hm-sec">
        <div className="hm-sh">
          <div><h2>Latest campaigns</h2><p>Fresh from marketers on Laud.</p></div>
          <Link to="/explore" className="btn btn-outline">Explore all work</Link>
        </div>
        {works === null ? <Loader /> : works.length === 0 ? (
          <div className="empty">
            <b style={{ fontSize: 20 }}>Be the first to publish</b>
            <span className="muted">The gallery fills up as marketers add their work.</span>
            <Link to="/new" className="btn btn-primary">Add your first piece</Link>
          </div>
        ) : (
          <div className="grid-cards tight">{works.slice(0, 8).map((w) => <WorkCard key={w.id} w={w} />)}</div>
        )}
      </section>

      {cats.length > 0 && (
        <section className="wrap hm-sec">
          <div className="hm-sh"><h2>Browse by discipline</h2></div>
          <div className="hm-disc">
            {cats.map((c, n) => {
              const [bg, o, inner] = PALETTE[n % PALETTE.length];
              return (
                <Link key={c.id} to={`/explore?category=${c.slug}`} className="hm-dc" style={{ background: bg }}>
                  <span className="hm-ico" style={{ background: o }}><i style={{ background: inner }}><i style={{ background: bg }} /></i></span>
                  <h3>{c.name}</h3>
                  <span className="vbtn">View campaigns</span>
                </Link>
              );
            })}
          </div>
          <div className="hm-cta"><span>Claim your page and show your best campaign.</span><Link to="/login?mode=signup" className="btn btn-primary">Claim your page</Link></div>
        </section>
      )}

      <section className="wrap hm-sec">
        <div className="hm-sh"><h2>How Laud works</h2></div>
        <div className="hm-tiles">
          <div className="hm-tile" style={{ background: '#F5C518', color: '#161616' }}>
            <h4>What you can show</h4>
            <div className="hm-tl">
              {['Campaigns', 'Case studies', 'Results and KPIs', 'The brief', 'Team credits', 'Galleries', 'Video', 'Confidential clients', 'Markets', 'Your role', 'Skills', 'Contact links'].map((t) => <span key={t}>{t}</span>)}
            </div>
          </div>
          <div className="hm-tile" style={{ background: '#1E8A3E' }}>
            <h4>Four steps</h4>
            <div className="hm-stp">
              <div><b>01 Claim</b><span>Pick laud.pro/@you.</span></div>
              <div><b>02 Add</b><span>Write up the brief, the work and the team.</span></div>
              <div><b>03 Prove</b><span>Lead with the result.</span></div>
              <div><b>04 Share</b><span>One link for every client and recruiter.</span></div>
            </div>
          </div>
          <div className="hm-tile hm-who" style={{ background: '#2D3A8C' }}>
            <h4>Built for</h4>
            <div><b>Freelancers</b><span>Win the next client</span></div>
            <div><b>In-house marketers</b><span>Prove your impact</span></div>
            <div><b>Agency teams</b><span>Credit everyone</span></div>
            <div><b>Hiring teams</b><span>Find proven talent</span></div>
          </div>
        </div>
        <div className="hm-cta"><span>Ready in about ten minutes.</span><Link to="/login?mode=signup" className="btn btn-primary">Claim your page</Link></div>
      </section>

      <section className="hm-cmp">
        <h2>A better way to show your marketing work</h2>
        <div className="hm-ctab">
          <div className="hm-ccol a">
            <h5>A CV or a slide deck</h5>
            <p className="lead">Lists job titles and hopes someone asks for more.</p>
            {['Results buried in bullet points', 'The team goes uncredited', 'Confidential work left out', 'A new file for every application', 'Hard for hiring teams to find'].map((t) => <div key={t} className="row-l">{t}</div>)}
          </div>
          <div className="hm-ccol b">
            <h5>Laud Pro</h5>
            <p className="lead">A page at laud.pro/@you that leads with the result.</p>
            <span className="price">Free</span>
            {['Every campaign leads with its result', 'The whole team credited', 'Confidential clients supported', 'One link, always up to date', 'Searchable by discipline'].map((t) => <div key={t} className="row-l">{t}</div>)}
            <Link to="/login?mode=signup" className="btn">Claim your page</Link>
          </div>
        </div>
      </section>

      <section className="wrap hm-sec">
        <div className="hm-sh"><h2>Frequently asked questions</h2></div>
        {FAQ.map(([q, a], n) => (
          <details key={q} className="hm-fq" open={n === 0}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <div className="hm-sticky"><span>Claim your username before someone else does.</span><Link to="/login?mode=signup" className="btn btn-white">Claim your page</Link></div>
    </>
  );
}
