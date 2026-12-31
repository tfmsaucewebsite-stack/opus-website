/* ---------- helpers ---------- */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
const ARROW_L = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>`;
const pill = (href, label, solid=false) => `<a class="pill${solid?' pill-solid':''}" href="${href}">${esc(label)} ${ARROW}</a>`;
const tel = p => `tel:${p.replace(/\s/g,'')}`;
const PASTELS = ['var(--p1)','var(--p2)','var(--p3)','var(--p4)'];

/* srcset for a photo: phones get a small copy (assets/t/, made by tools/thumbs.py), big screens the full one */
const RS = (src, sizes) => { const m = /^\/assets\/((?:photos|work|portfolio|gallery)\/[^?]+\.webp)/.exec(src); return m ? ` srcset="/assets/t/480/${m[1]}?v=1 480w, /assets/t/960/${m[1]}?v=1 960w, ${src} 1600w" sizes="${sizes}"` : ''; };
const LAZY = ' loading="lazy" decoding="async"', FIRST = ' fetchpriority="high"';
const S_CARD = '(max-width:1099px) 46vw, 30vw', S_HALF = '(max-width:900px) 90vw, 45vw', S_WIDE = '92vw';

/* ---------- shared blocks ---------- */
function caseCard(c){
  return `<a class="case" href="/work/${c.slug}">
    <div class="case-bar"><span><i></i>${esc(c.name)}</span><span>${esc(c.date)}</span></div>
    <div class="case-img"><img src="${c.img}" alt="${esc(c.title)}"${RS(c.img,S_CARD)}${LAZY}></div>
    <div class="case-body"><h3>${esc(c.title)}</h3><div class="tags">${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></div>
  </a>`;
}
function partnersBlock(){
  return `<section class="section wrap dark" data-theme="dark" aria-labelledby="partners-h">
    <div class="partners-head">
      <h2 class="giant" id="partners-h"><span>Trusted</span><span>by</span></h2>
      <p class="muted">${esc(DATA.partnersText)}</p>
    </div>
    <div class="logos">${DATA.partners.map((src,i)=>`<img src="${src}" alt="${esc(DATA.partnerNames[i]||'Client logo')}" loading="lazy" decoding="async">`).join('')}</div>
  </section>`;
}
function faqList(items, idp){
  return `<div class="faq-list">${items.map(([q,a],i)=>`
    <div class="faq-item">
      <h3><button class="faq-q" aria-expanded="false" aria-controls="${idp}-${i}" id="${idp}-q${i}"><span class="plus" aria-hidden="true"></span><span>${esc(q)}</span></button></h3>
      <div class="faq-a" id="${idp}-${i}" role="region" aria-labelledby="${idp}-q${i}"><div><p>${esc(a)}</p></div></div>
    </div>`).join('')}</div>`;
}
function ctaBlock(title=DATA.cta.title, text=DATA.cta.text, theme='dark'){
  return `<section class="section wrap ${theme==='dark'?'dark':''}" ${theme==='dark'?'data-theme="dark"':''}>
    <div class="cta">
      <img src="${DATA.cta.img}" alt=""${RS(DATA.cta.img,S_WIDE)}${LAZY}>
      <h2 class="h2">${esc(title)}</h2>
      <p>${esc(text)}</p>
      ${pill('/contact','Start a project',true)}
    </div>
  </section>`;
}
function statCards(stats){
  return `<div class="stats">${stats.map(([n,t])=>`<div class="stat glass"><p class="stat-num">${esc(n)}</p><p>${esc(t)}</p></div>`).join('')}</div>`;
}

/* ---------- pages ---------- */
const PAGES = {};

PAGES.home = () => ({ title:`Opus Communications | Full-Service Marketing Agency in Dhaka`, html:`
  <section class="hero" id="hero">
    <p class="hero-type" aria-hidden="true">
      <span class="hero-line"><span>Thinking</span></span>
      <span class="hero-line"><span><span class="hero-o"><video muted loop playsinline preload="none" data-late="${DATA.heroVideo}" poster="${A('photos/hero-o.webp')}"></video></span>n a</span></span>
      <span class="hero-line"><span>large scale.</span></span>
    </p>
    <div class="hero-row">
      <ul class="hero-facts">
        <li><b>Since 2012</b>Founded 1 July 2012</li>
        <li><b>360°</b>Creative services</li>
        <li><b>Dhaka</b>Mohakhali DOHS</li>
      </ul>
      <h1 class="sr-only">${esc(DATA.tagline)}</h1>
    </div>
  </section>

  <section class="section wrap" aria-labelledby="who-h">
    <div class="who-top">
      <h2 class="h2" id="who-h">Building brand stories that connect organizations with their audiences.</h2>
      <p class="lead">${esc(DATA.who)}</p>
    </div>
    ${statCards(DATA.stats)}
  </section>

  <section class="section wrap" aria-labelledby="svc-h" style="padding-top:0">
    <div class="svc-head">
      <h2 class="giant" id="svc-h"><span>Our</span><span>services</span></h2>
      <svg class="diag" viewBox="0 0 100 100" fill="none" stroke-width="3" aria-hidden="true"><path d="M90 10 12 88M12 30v58h58"/></svg>
    </div>
    <div class="stack" id="stack">
      ${DATA.services.map((s,i)=>`
      <article class="svc-card" style="top:calc(var(--hdr) + 8px + ${i*14}px)">
        <div class="copy">
          <h3>${esc(s.name)}</h3>
          <div class="tags">${s.items.map(t=>{const u=(DATA.tagLinks&&DATA.tagLinks[t])||'/services';const ext=/^https?:/.test(u);return `<a class="tag tag-btn" href="${u}"${ext?' target="_blank" rel="noopener"':''}>${esc(t)}${ext?' ↗':''}</a>`;}).join('')}</div>
          <p>${esc(s.short)}</p>
          ${pill('/services/'+s.slug,'Find out more')}
        </div>
        <div class="svc-media"><img src="${s.img}" alt="${esc(s.name)}"${RS(s.img,S_HALF)}${LAZY}></div>
        <div class="veil"></div>
      </article>`).join('')}
    </div>
  </section>


  <section class="section wrap dark" data-theme="dark" aria-labelledby="work-h">
    <div class="work-head">
      <h2 class="giant" id="work-h"><span>Our</span><span>work</span></h2>
      <div><p class="h2">Creative work across brands.</p><p class="muted">Discover selected brand, exhibition, production, and communication projects from Opus.</p></div>
    </div>
    <div id="booth3d"></div>
    <div class="work-grid">${DATA.cases.slice(0,8).map(caseCard).join('')}</div>
    <div class="work-more">${pill('/work','View all case studies')}</div>
  </section>

  <section class="section wrap" aria-labelledby="mi-h">
    <div class="mission glass">
      <h2 class="h2" id="mi-h">${esc(DATA.mission.title)}</h2>
      <div class="mission-copy"><p>${esc(DATA.mission.text)}</p>${pill('/about','Meet Opus',true)}</div>
    </div>
  </section>

  ${partnersBlock()}



  ${ctaBlock()}
`});

PAGES.services = () => ({ title:`Services | Opus Communications`, html:`
  <section class="page-hero">
    <h1 class="page-title">Our services.</h1>
    <div class="row"><p class="lead">${esc(DATA.heroText)}</p>${pill('/contact','Start a project',true)}</div>
  </section>
  <section class="wrap"><div class="wide-img" style="margin:0 0 clamp(16px,2vw,28px)"><img src="${A('photos/services-hero.webp')}" alt="Opus Communications creative services"${RS(A('photos/services-hero.webp'),S_WIDE)}${FIRST}></div></section>
  <section class="wrap" style="padding-bottom:clamp(88px,11vw,170px)">
    <div class="svc-rows">
      ${DATA.services.map(s=>`
      <article class="svc-row">
        <div class="copy">
          <h2><a href="/services/${s.slug}">${esc(s.name)}</a></h2>
          <div><h3>Why it matters</h3><p>${esc(s.why)}</p></div>
          <div><h3>What's included</h3><ul class="check">${s.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
          <div>${pill('/services/'+s.slug,'See this service')}</div>
        </div>
        <div class="svc-media"><img src="${s.img}" alt="${esc(s.name)}"${RS(s.img,S_HALF)}${LAZY}></div>
      </article>`).join('')}
    </div>
  </section>
  <section class="section wrap dark" data-theme="dark" aria-labelledby="sw-h">
    <div class="work-head">
      <h2 class="giant" id="sw-h"><span>Our</span><span>works</span></h2>
      <div><p class="h2">Our success stories.</p><p class="muted">Explore selected branding, exhibition, production, and communication work from Opus.</p></div>
    </div>
    <div class="work-grid">${DATA.cases.slice(0,3).map(caseCard).join('')}</div>
    <div class="work-more">${pill('/work','View more case studies')}</div>
  </section>
  ${partnersBlock()}
  ${ctaBlock()}
`});

PAGES.service = (slug) => {
  const s = DATA.services.find(x=>x.slug===slug);
  if(!s) return PAGES.notfound();
  const cases = s.cases.map(k=>DATA.cases.find(c=>c.slug===k)).filter(Boolean);
  const shots = s.gallery.flatMap(id=>{const g=GAL_CATS.find(c=>c.id===id); return g.items.slice(0,s.gallery.length>1?4:8).map((it,k)=>({g,it:typeof it==='string'?{src:it}:it,k}));}).slice(0,8);
  return { html:`
  <section class="page-hero">
    <a class="back" href="/services">${ARROW} All services</a>
    <h1 class="page-title svc-title">${esc(s.h1)}</h1>
    <div class="row"><p class="lead">${esc(s.intro)}</p>${pill('/contact','Start a project',true)}</div>
  </section>
  <section class="wrap" style="padding-bottom:clamp(56px,7vw,110px)">
    <article class="svc-row">
      <div class="copy">
        <h2>What's included</h2>
        <ul class="check">${s.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
        <div><h3>Why it matters</h3><p>${esc(s.why)}</p></div>
      </div>
      <div class="svc-media"><img src="${s.img}" alt="${esc(s.name)} by Opus Communications, Dhaka"${RS(s.img,S_HALF)}${FIRST}></div>
    </article>
    <div class="svc-text">${s.body.map(([h,t])=>`<div><h2 class="h3">${esc(h)}</h2><p>${esc(t)}</p></div>`).join('')}</div>
  </section>
  ${cases.length||shots.length?`<section class="section wrap dark" data-theme="dark" aria-labelledby="sv-w">
    <h2 class="h2" id="sv-w" style="margin-bottom:clamp(24px,3vw,44px)">Selected work</h2>
    ${cases.length?`<div class="work-grid">${cases.map(caseCard).join('')}</div>`:''}
    ${shots.length?`<div class="svc-shots">${shots.map(({g,it,k})=>`<a href="/gallery#${g.id}"><img src="${it.poster||it.src}" alt="${esc(g.alt||g.name)}, sample ${k+1}"${RS(it.poster||it.src,"(max-width:900px) 46vw, 23vw")}${LAZY}></a>`).join('')}</div>`:''}
    <div class="work-more">${s.gallery.length?pill('/gallery#'+s.gallery[0],'See more in the gallery'):pill('/work','View all case studies')}</div>
  </section>`:''}
  <section class="section wrap" aria-labelledby="sv-q">
    <div class="faq-wrap"><h2 class="h2" id="sv-q">Questions</h2>${faqList(s.faq.map(i=>DATA.faqs[i]),'sf')}</div>
  </section>
  <nav class="wrap svc-other" aria-label="Other services"><h2 class="h3">Other services</h2><div class="tags">${DATA.services.filter(x=>x!==s).map(x=>`<a class="tag" href="/services/${x.slug}">${esc(x.name)}</a>`).join('')}</div></nav>
  ${ctaBlock()}
`};
};

PAGES.about = () => ({ title:`About Us | Opus Communications`, html:`
  <section class="page-hero">
    <h1 class="page-title">Who we are.</h1>
    <div class="about-intro">
      <p class="lead">${esc(DATA.about.lead)}</p>
      <div class="body"><p>${esc(DATA.about.history)}</p><p>${esc(DATA.about.closing)}</p><a class="aaab-badge" href="https://aaabangladesh.org/" target="_blank" rel="noopener" aria-label="Member of the Advertising Agencies Association of Bangladesh (AAAB)"><svg class="aaab-mark" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#e1251b" stroke-width="2.4" stroke-linejoin="miter"><path d="M5 37 L20 4 L35 37"/><path d="M11 37 L20 17 L29 37"/><path d="M16 37 L20 28 L24 37"/></g></svg><span><small>Official member</small><b>AAAB</b><em>Advertising Agencies Association of Bangladesh</em></span></a></div>
    </div>
    <div class="wide-img"><img src="${A('photos/about-meeting-room.webp')}" alt="Opus team workshop"${RS(A('photos/about-meeting-room.webp'),S_WIDE)}${FIRST}></div>
  </section>
  <section class="wrap" aria-label="Opus in numbers">${statCards(DATA.about.stats)}</section>
  <section class="section wrap" aria-label="Mission and vision">
    <div class="mv">
      <div class="glass"><p class="kicker">Our mission</p><h2 class="h3">${esc(DATA.about.missionTitle)}</h2>${DATA.about.mission.map(p=>`<p>${esc(p)}</p>`).join('')}${pill('/services','View our services',true)}</div>
      <div class="glass"><p class="kicker">Our vision</p><p class="h3">${esc(DATA.about.vision)}</p></div>
    </div>
  </section>
  <section class="section wrap dark" data-theme="dark" aria-labelledby="tm-h">
    <div class="team-head"><h2 class="giant" id="tm-h"><span>Our</span><span>teams</span></h2><div><p class="h3" style="margin-bottom:16px">The people behind the work.</p><p class="muted measure">${esc(DATA.about.teamsIntro)}</p></div></div>
    <div class="teams">${DATA.about.teams.map(([t,d])=>`<div class="team"><h3>${esc(t)}</h3><p class="muted">${esc(d)}</p></div>`).join('')}</div>
  </section>
  ${ctaBlock()}
`});

PAGES.work = () => ({ title:`Case Studies & Portfolio | Opus Communications`, html:`
  <section class="page-hero">
    <h1 class="page-title">Our success stories.</h1>
    <p class="lead">Discover selected brand, exhibition, production, and communication projects from Opus.</p>
    <div class="wide-img"><img src="${A('photos/case-studies-hero.webp')}" alt="Opus team at work"${RS(A('photos/case-studies-hero.webp'),S_WIDE)}${FIRST}></div>
  </section>
  <section class="section wrap dark" data-theme="dark" aria-label="Case studies">
    <div class="work-grid">${DATA.cases.map(caseCard).join('')}</div>
  </section>
  ${partnersBlock()}
  ${ctaBlock()}
`});

PAGES.case = (slug) => {
  const i = DATA.cases.findIndex(c=>c.slug===slug);
  if(i<0) return PAGES.notfound();
  const c = DATA.cases[i], next = DATA.cases[(i+1)%DATA.cases.length];
  return { title:`${c.name} | Opus Communications`, html:`
  <section class="page-hero" style="padding-bottom:clamp(40px,5vw,72px)">
    <a class="back" href="/work">${ARROW} All case studies</a>
    <h1 class="cs-title">${esc(c.title)}</h1>
    <div class="tags">${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
    <dl class="cs-meta">
      <div><dt>Service</dt><dd>${esc(c.service)}</dd></div>
      <div><dt>Client</dt><dd>${esc(c.client)}</dd></div>
      <div><dt>Duration</dt><dd>${esc(c.duration)}</dd></div>
      <div><dt>Date</dt><dd>${esc(c.date)}</dd></div>
    </dl>
  </section>
  <section class="wrap"><div class="cs-img"><img src="${c.img}" alt="${esc(c.title)}"${RS(c.img,S_WIDE)}${FIRST}></div></section>
  ${c.quote?`<section class="section wrap">
    <figure><blockquote class="pull">“${esc(c.quote[0])}”</blockquote><figcaption class="pull-by"><b>${esc(c.quote[1])}</b>${esc(c.quote[2])}</figcaption></figure>
  </section>`:''}
  <section class="wrap" style="padding-bottom:clamp(88px,11vw,170px)">
    <div class="two">
      <div><p class="kicker">The challenge</p><h2 class="h3">${esc(c.challengeTitle)}</h2></div>
      <p class="lead">${esc(c.challenge)}</p>
    </div>
  </section>
  <section class="section wrap" style="padding-top:0">
    <p class="kicker">Our approach</p><h2 class="h2" style="max-width:20ch">${esc(c.approachTitle)}</h2>
    <ol class="steps">${c.steps.map(([t,pts],k)=>`<li class="step"><span class="step-n">${k+1}</span><h3>${esc(t)}</h3><ul>${pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></li>`).join('')}</ol>
  </section>
  <section class="section wrap dark" data-theme="dark">
    <div class="two">
      <div><p class="kicker">The results</p><h2 class="h2">${esc(c.resultsTitle)}</h2></div>
      <ul class="check">${c.results.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
    </div>
  </section>
  ${c.testimonial?`<section class="section wrap">
    <figure class="cs-testi" style="background:${PASTELS[i%4]}"><blockquote class="pull">“${esc(c.testimonial[0])}”</blockquote><figcaption class="pull-by"><b>${esc(c.testimonial[1])}</b>${esc(c.testimonial[2])}</figcaption></figure>
  </section>`:''}
  <section class="wrap" style="padding-bottom:clamp(88px,11vw,170px)">
    <a class="next-case" href="/work/${next.slug}"><div><span>Next case study</span><strong>${esc(next.title)}</strong></div><span class="round" aria-hidden="true">${ARROW}</span></a>
  </section>
  ${ctaBlock(c.ctaTitle, c.ctaText)}
`};
};

PAGES.gallery = () => { const PREV=8; return { title:`Gallery | Opus Communications`, html:`
  <section class="page-hero gal-hero">
    <h1 class="page-title">Gallery.</h1>
    <p class="lead">Our work, sorted by discipline. Jump to a section or scroll through them all.</p>
  </section>
  <nav class="gal-jump" aria-label="Gallery sections"><div class="gal-jump-in">
    ${GAL_CATS.map(c=>`<a class="tab" href="/gallery#${c.id}" data-f="${c.id}">${esc(c.name)} <span class="cnt">${c.items.length}</span></a>`).join('')}
  </div></nav>
  <div class="wrap gal-sections" id="galGroups">
    ${GAL_CATS.map(c=>`
    <section class="gal-sec gal-group" id="gal-${c.id}" data-g="${c.id}" aria-labelledby="galh-${c.id}">
      <header class="gal-sec-head">
        <div><h2 class="h2" id="galh-${c.id}">${esc(c.name)}</h2><p>${esc(c.desc)}</p></div>
        <span class="gal-count">${c.items.length} ${c.items.length===1?'piece':'pieces'}</span>
      </header>
      <div class="gal-grid">${c.items.map((it,k)=>{const o=typeof it==='string'?{src:it}:it; const more=k>=PREV?' gal-more':''; return o.video?`<button class="gal-item gal-photo gal-video${more}" data-video="${o.src}" data-src="${o.poster}" data-cap="${esc(c.name)} · ${k+1} of ${c.items.length}" aria-label="Play ${esc(c.name)} video ${k+1}"><video src="${o.src}" poster="${o.poster.replace('/assets/','/assets/t/480/')}" muted loop playsinline preload="none" aria-hidden="true"></video><span class="gal-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></button>`:`<button class="gal-item${o.photo?' gal-photo':''}${more}" data-src="${o.src}" data-cap="${esc(c.name)} · ${k+1} of ${c.items.length}" aria-label="Open ${esc(c.name)} image ${k+1}"><img src="${o.src}" alt="${esc(c.alt||c.name)}, sample ${k+1}"${RS(o.src,"(max-width:640px) 46vw, 260px")}${LAZY}></button>`}).join('')}</div>
      ${c.items.length>PREV?`<button class="pill gal-toggle" type="button" aria-expanded="false" data-more="${c.items.length-PREV}">Show all ${c.items.length}</button>`:''}
    </section>`).join('')}
  </div>
`};};

PAGES.faqs = () => ({ title:`FAQs | Opus Communications`, html:`
  <section class="page-hero">
    <h1 class="page-title">Frequently asked questions.</h1>
    <p class="lead">Answers to common questions about Opus.</p>
  </section>
  <section class="section wrap dark" data-theme="dark">
    <div class="faq-wrap">
      <h2 class="h2">Questions</h2>
      ${faqList(DATA.faqs,'pf')}
    </div>
  </section>
  ${ctaBlock()}
`});

PAGES.contact = () => ({ title:`Contact Us | Opus Communications`, html:`
  <section class="page-hero" style="padding-bottom:clamp(88px,11vw,170px)">
    <div class="contact">
      <div>
        <h1 class="page-title" style="font-size:clamp(3rem,6.4vw,6.6rem);margin-bottom:28px">${esc(DATA.contact.title)}</h1>
        <p class="lead measure" style="margin-bottom:48px">${esc(DATA.contact.text)}</p>
        <dl class="contact-info">
          <div><dt>Phone</dt><dd>${DATA.phones.map(p=>`<a href="${tel(p)}">${esc(p)}</a>`).join('<br>')}</dd></div>
          <div><dt>Email</dt><dd><a href="mailto:${DATA.email}">${esc(DATA.email)}</a>${DATA.email2?`<br><a href="mailto:${DATA.email2}">${esc(DATA.email2)}</a>`:''}</dd></div>
          <div><dt>Office</dt><dd><a href="${DATA.mapUrl}" target="_blank" rel="noopener">${esc(DATA.address)}</a></dd></div>
        </dl>
      </div>
      <form class="form glass" id="contactForm" novalidate>
        <h2>Tell us about your project</h2>
        <div class="row2">
          <div class="field"><label for="cf-name">Your name</label><input id="cf-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="cf-company">Company</label><input id="cf-company" name="company" autocomplete="organization"></div>
        </div>
        <div class="row2">
          <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="cf-phone">Phone</label><input id="cf-phone" name="phone" type="tel" autocomplete="tel"></div>
        </div>
        <fieldset class="field"><legend>What do you need help with?</legend>
          <div class="chips">${DATA.services.map((s,i)=>`<label class="chip"><input type="checkbox" name="svc" value="${esc(s.name)}"><span>${esc(s.name)}</span></label>`).join('')}</div>
        </fieldset>
        <div class="field"><label for="cf-msg">Project details</label><textarea id="cf-msg" name="message" required></textarea></div>
        <div><button class="pill pill-solid" type="submit">Send by email ${ARROW}</button></div>
        <p class="form-note" id="cfNote" aria-live="polite">This opens your email app with your message addressed to ${esc(DATA.email)}.</p>
      </form>
    </div>
  </section>
`});

PAGES.notfound = () => ({ title:`Page not found | Opus Communications`, html:`
  <section class="notfound"><h1 class="page-title">Page not found.</h1><p class="lead">The page you're looking for isn't here.</p>${pill('/','Back to home',true)}</section>`});


/* ---------- footer + menu (rendered once) ---------- */
function renderChrome(){
  $('#menuNav').innerHTML = [...NAV,[`/contact`,`Contact`]].map(([h,l])=>`<a href="${h}">${l}</a>`).join('');
  $('#footer').innerHTML = `
    <div class="ft-top">
      <img src="/assets/logo-white.png" alt="Opus Communications" width="190" height="56">
      <div class="ft-mail"><a href="mailto:opusbd1@gmail.com">opusbd1@gmail.com</a>
        <button class="round copy-btn" id="copyMail" aria-label="Copy email address"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg><span class="done">Copied</span></button>
      </div>
    </div>
    <div class="ft-grid">
      <div><p class="ft-about">${esc(DATA.footerAbout)}</p></div>
      <nav aria-label="Footer"><h2>Menu</h2><ul>${[[`/`,`Home`],...NAV,[`/contact`,`Contact`]].map(([h,l])=>`<li><a href="${h}">${l}</a></li>`).join('')}</ul></nav>
      ${DATA.socials.length?`<div><h2>Socials</h2><ul>${DATA.socials.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div>`:''}
      <div><h2>Contact</h2><ul>${DATA.phones.map(p=>`<li><a href="${tel(p)}">${esc(p)}</a></li>`).join('')}<li><a href="mailto:${DATA.email}">${esc(DATA.email)}</a></li>${DATA.email2?`<li><a href="mailto:${DATA.email2}">${esc(DATA.email2)}</a></li>`:''}<li><a href="${DATA.mapUrl}" target="_blank" rel="noopener">${esc(DATA.address)}</a></li></ul></div>
    </div>
    <div class="ft-sectors"><span>Sectors we work with:</span>${DATA.sectors.map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div>
    <div class="ft-bottom"><p>© ${new Date().getFullYear()} Opus Communications</p><p>${esc(DATA.web)}</p></div>`;
  $('#copyMail').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText("opusbd1@gmail.com"); } catch(_) {}
    b.classList.add('copied'); setTimeout(()=>b.classList.remove('copied'), 1600);
  });
}

