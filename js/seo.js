/* Titles, descriptions and structured data for every page. Used in the browser and by tools/build.mjs. */
const SITE = 'https://opusbd.com';
const SEO = (() => {
  const B = ' | Opus Communications';
  const P = {
    '/': ['Opus BD: Opus Communications, Advertising Agency in Dhaka', 'Opus BD (Opus Communications) is a full-service advertising agency in Dhaka since 2012: branding, TVC and OVC, digital marketing, events, stalls and 3D.'],
    '/about': ['About Opus BD: Dhaka Advertising Agency Since 2012'+B, 'Opus Communications (Opus BD) is a Dhaka advertising agency founded on 1 July 2012 and a member of AAAB. Meet the teams behind our strategy, creative and production.'],
    '/services': ['Branding, Advertising, Events & 3D Services'+B, 'Branding, packaging, advertising, digital marketing, 3D visualization, exhibition stands, events, websites and apps from one full-service agency in Dhaka.'],
    '/work': ['Our Work: Campaigns, Stalls & Videos'+B, 'Case studies from Opus Communications: Phenix Poultry, Omera LPG, Bridge Chemie, Orion Footwear, Benson & Hedges and government info videos.'],
    '/gallery': ['Gallery: Design, Packaging, Events & 3D Work'+B, 'Browse our graphic design, logos, packaging, 3D renders, videos, exhibition stalls, printing and corporate gifts made for brands in Bangladesh.'],
    '/faqs': ['FAQs: Working With Our Agency'+B, 'Answers about our services, clients, 360-degree campaigns, exhibition stalls, video production and how to start a project with Opus Communications.'],
    '/contact': ['Contact Opus BD in Mohakhali DOHS, Dhaka'+B, 'Contact Opus BD (Opus Communications): +880 1711 387708, opusbd1@gmail.com, or visit R-4, H-145 (4th floor), Mohakhali DOHS, Dhaka-1212.'],
    '/services/branding-packaging-print': ['Branding, Logo & Packaging Design in Dhaka'+B, 'Logo design, brand identity, packaging, brochures, annual reports, signage and corporate gifts in Dhaka, with printing and in-house production.'],
    '/services/advertising-digital-marketing': ['TVC, OVC & Digital Marketing Agency, Dhaka'+B, 'TV commercials, online video ads, motion graphics, social media content and 360-degree campaigns for brands in Bangladesh.'],
    '/services/3d-visualization': ['3D Visualization & Rendering in Dhaka'+B, 'Realistic 3D renders of products, interiors, building exteriors and exhibition stands in Dhaka. See and approve your design before it is built.'],
    '/services/events-exhibition-stands': ['Exhibition Stall Design & Fabrication, Dhaka'+B, 'Exhibition stall design, fabrication and setup in Dhaka, plus event planning, stage design and venue branding. Stalls built for DTG at ICCB and DITF.'],
    '/services/websites-apps-software': ['Website & App Development in Dhaka'+B, 'Business websites, landing pages, mobile and desktop apps, dashboards and technical support from Opus Communications in Dhaka.'],
    '/work/government-info-video-series': ['Government Info Video Series'+B],
    '/work/phenix-poultry-one-egg-a-day-ovc': ['Phenix Poultry "One Egg a Day" OVC'+B],
    '/work/omera-lpg-ovc-production': ['Omera LPG Event OVC Production'+B],
    '/work/bridge-chemie-stall-fabrication-2024': ['Bridge Chemie DTG 2024 Stall Fabrication'+B],
    '/work/bridge-chemie-stall-fabrication': ['Bridge Chemie Exhibition Stall at ICCB'+B],
    '/work/orion-footwear-stall-decoration': ['Orion Footwear Pavilion, DITF 2015'+B],
    '/work/benson-hedges-golden-line-av': ['Benson & Hedges Golden Line Event AV'+B]
  };
  const clip = t => t.length <= 158 ? t : t.slice(0, 157).replace(/[\s,;:]+\S*$/, '') + '…';
  const ORG = SITE + '/#organization';
  const org = () => ({ '@type':['Organization','ProfessionalService'], '@id':ORG, name:'Opus Communications', alternateName:['Opus BD','opusbd','Opus Communications Bangladesh'], url:SITE+'/', logo:SITE+'/assets/fav/icon-512.png', image:SITE+'/assets/og.jpg',
    description:DATA.footerAbout, email:DATA.email, telephone:DATA.phones.map(p => p.replace(/\s/g,'')), foundingDate:'2012-07-01', hasMap:DATA.mapUrl,
    address:{ '@type':'PostalAddress', streetAddress:'R-4, H-145 (4th floor), Mohakhali DOHS', addressLocality:'Dhaka', postalCode:'1212', addressCountry:'BD' },
    areaServed:{ '@type':'Country', name:'Bangladesh' },
    memberOf:{ '@type':'Organization', name:'Advertising Agencies Association of Bangladesh (AAAB)', url:'https://aaabangladesh.org/' },
    hasOfferCatalog:{ '@type':'OfferCatalog', name:'Services', itemListElement:DATA.services.map(s => ({ '@type':'Offer', itemOffered:{ '@type':'Service', name:s.name, url:SITE+'/services/'+s.slug } })) } });
  const crumbs = list => ({ '@type':'BreadcrumbList', itemListElement:[['Home','/'], ...list].map(([n,u],i) => ({ '@type':'ListItem', position:i+1, name:n, item:SITE+u })) });
  const faq = list => ({ '@type':'FAQPage', mainEntity:list.map(([q,a]) => ({ '@type':'Question', name:q, acceptedAnswer:{ '@type':'Answer', text:a } })) });
  const names = { '/about':'About', '/services':'Services', '/work':'Work', '/gallery':'Gallery', '/faqs':'FAQs', '/contact':'Contact' };
  const paths = () => ['/', ...Object.keys(names), ...DATA.services.map(s => '/services/'+s.slug), ...DATA.cases.map(c => '/work/'+c.slug)];
  function get(path){
    const known = paths().includes(path);
    if(!known) return { title:'Page not found'+B, desc:'', image:SITE+'/assets/og.jpg?v=2', url:null, graph:[org()] };
    const c = path.startsWith('/work/') && DATA.cases.find(x => '/work/'+x.slug === path);
    const s = path.startsWith('/services/') && DATA.services.find(x => '/services/'+x.slug === path);
    const m = P[path] || [], url = SITE + path, desc = m[1] || clip(c.summary), title = m[0] || c.title.replace(/\.$/,'') + B;
    const slug = (c || s || {}).slug, image = slug ? SITE+'/assets/og/'+slug+'.jpg' : SITE+'/assets/og.jpg?v=2';
    const graph = [org(), { '@type':'WebSite', '@id':SITE+'/#website', url:SITE+'/', name:'Opus Communications', alternateName:['Opus BD','opusbd.com'], publisher:{ '@id':ORG }, inLanguage:'en' },
      { '@type': path==='/about' ? 'AboutPage' : path==='/contact' ? 'ContactPage' : ['/work','/gallery','/services'].includes(path) ? 'CollectionPage' : 'WebPage', '@id':url+'#page', url, name:title, description:desc, isPartOf:{ '@id':SITE+'/#website' }, about:{ '@id':ORG }, primaryImageOfPage:image, inLanguage:'en' }];
    if(names[path]) graph.push(crumbs([[names[path], path]]));
    if(s){ graph.push(crumbs([['Services','/services'],[s.name,path]]), { '@type':'Service', name:s.name, serviceType:s.name, description:s.intro, url, image, provider:{ '@id':ORG }, areaServed:{ '@type':'Country', name:'Bangladesh' } }); }
    if(c){ graph.push(crumbs([['Work','/work'],[c.name,path]]), Object.assign({ '@type':'CreativeWork', name:c.title, description:c.summary, url, image, creator:{ '@id':ORG }, keywords:c.tags.join(', ') }, c.date ? { dateCreated:c.date } : {})); }
    if(path === '/faqs') graph.push(faq(DATA.faqs));
    return { title, desc, image, url, graph };
  }
  return { get, paths };
})();
