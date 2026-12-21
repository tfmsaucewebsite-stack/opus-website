/* Colour client logos (trimmed copies stored on this site) */
DATA.partners = Array.from({length:42},(_,i)=>`assets/clients/client-${String(i+1).padStart(2,'0')}.webp`); // trimmed colour logos
DATA.partnerNames[17] = `MCL`; DATA.partnerNames[24] = `Probashi Palli Group`; DATA.partnerNames[28] = `Siraj Bhorsha Group`;
DATA.faqs = [
  [`What does Opus Communications do?`,`We\u2019re a full-service marketing and communications agency. We help brands develop their strategy and bring it to life through branding, advertising, digital marketing, content production, events, and exhibitions.`],
  [`What types of clients do you work with?`,`We work with businesses and organizations across the corporate, financial, industrial, government, and consumer sectors. We support everything from brand launches to ongoing marketing and communications.`],
  [`Do you handle complete 360-degree campaigns?`,`Yes. We manage the full campaign, from strategy and creative concept through design, production, launch, and on-ground activation. We coordinate each stage so your brand message stays consistent across channels.`],
  [`Can you manage events and exhibitions?`,`Yes. We handle event planning, exhibition stall design and fabrication, venue branding, setup, and on-site coordination. We can also support product launches and brand activations.`],
  [`Do you provide branding and design services?`,`Yes. We develop brand strategies, logos, visual identities, and brand guidelines. We also design packaging, brochures, signage, and other marketing materials.`],
  [`Do you handle digital and social media marketing?`,`Yes. We plan social media content and create graphics, videos, and campaign assets tailored to your brand, audience, and platforms.`],
  [`Do you produce videos, OVCs, and motion graphics?`,`Yes. We produce online video commercials (OVCs), informational videos, and motion graphics. We also handle video editing and post-production for campaigns and events.`],
  [`How does a new project start?`,`Tell us about your business, audience, goals, and timeline. We’ll discuss what you need, agree on the scope and deliverables, and develop a creative direction for your approval.`],
  [`Can you support long-term brand communication?`,`Yes. We work with brands on an ongoing basis, helping plan campaigns, create digital content, and support events. We keep your messaging and visual identity consistent across channels.`],
  [`How can I contact you?`,`Email us at opusbd1@gmail.com, call +880 1711 387708 or 01753366771, or visit us at R-4, H-145 (4th floor), Mohakhali DOHS, Dhaka-1212.`]
];
/* Service cards, in display order */
DATA.services = [
  { name:`Branding, Packaging & Print`, short:`Brand strategy, logos, packaging, brochures, signage and corporate gifts.`,
    why:`A clear brand system gives every communication a stronger foundation, from first impression to long-term recognition.`,
    img:`assets/photos/service-brand.webp`,
    items:[`Brand strategy`,`Logos`,`Packaging`,`Brochures`,`Signage`,`Corporate gifts`] },
  { name:`Advertising & Digital Marketing`, short:`TV commercials (TVCs), online video ads (OVCs), motion graphics, social media content and digital campaigns.`,
    why:`Strong creative work turns brand messages into memorable campaigns that reach audiences on screen and online.`,
    img:`assets/photos/service-creative.webp`,
    items:[`TV commercials (TVCs)`,`Online video ads (OVCs)`,`Motion graphics`,`Social media content`,`Digital campaigns`] },
  { name:`3D Design & Visualization`, short:`3D design and realistic renders for products, interiors and building exteriors.`,
    why:`Realistic renders let you see and approve a product, space or building before anything is made.`,
    img:`assets/portfolio/3d/3d-01.webp`,
    items:[`Product renders`,`Interior visualization`,`Building exteriors`] },
  { name:`Events & Exhibition Stands`, short:`Event planning, stage design, exhibition stand design and fabrication, venue branding and on-site setup.`,
    why:`Live experiences make brands tangible, turning exhibitions and events into memorable extensions of the brand story.`,
    img:`assets/photos/service-events.webp`,
    items:[`Event planning`,`Stage design`,`Stand design & fabrication`,`Venue branding`,`On-site setup`] },
  { name:`Websites, Apps & Software`, short:`Business websites, landing pages, mobile and desktop apps, dashboards and technical support.`,
    why:`Reliable software helps teams work faster, serve customers better, and turn digital touchpoints into measurable business tools.`,
    img:`assets/photos/service-dev.webp`,
    items:[`Business websites`,`Landing pages`,`Mobile & desktop apps`,`Dashboards`,`Technical support`] }
];
/* Stats: third box now counts projects */
DATA.stats = DATA.stats.map(function(s){ return s[0] === '7' ? ['500+', 'Projects delivered for brands across Bangladesh.'] : s; });

/* testimonial brand logos (by case slug) */
DATA.caseLogos = {
  'phenix-poultry-one-egg-a-day-ovc': 'assets/clients/phenix.webp',
  'omera-lpg-ovc-production': 'assets/clients/client-20.webp',
  'bridge-chemie-stall-fabrication-2024': 'assets/clients/client-10.webp',
  'bridge-chemie-exhibition-stall': 'assets/clients/client-10.webp',
  'nli-securities-brand-launch': 'assets/clients/client-19.webp'
};
/* contact details */
DATA.phones = ['+880 1711 387708', '+880 1753 366771'];
DATA.email = 'opusbd1@gmail.com';
DATA.email2 = '';
DATA.address = 'R-4, H-145 (4th floor), Mohakhali DOHS, Dhaka-1212';
DATA.mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('House 145, Road 4, Mohakhali DOHS, Dhaka 1212');
DATA.socials = (DATA.socials||[]).filter(function(s){ return s[1] && s[1] !== '#'; });

/* where each service tag goes */
DATA.tagLinks = {
  'Brand strategy':'#/work/nli-securities-brand-launch','Logos':'#/gallery/logos','Packaging':'#/gallery/packaging','Brochures':'#/gallery/reports','Signage':'#/gallery/production','Corporate gifts':'#/gallery/samples',
  'TV commercials (TVCs)':'#/work/phenix-poultry-one-egg-a-day-ovc','Online video ads (OVCs)':'#/work/omera-lpg-ovc-production','Motion graphics':'#/gallery/motion','Social media content':'#/gallery/graphic','Digital campaigns':'#/work/government-info-video-series',
  'Product renders':'#/gallery/3d','Interior visualization':'#/gallery/3d','Building exteriors':'#/gallery/3d',
  'Event planning':'#/gallery/events','Stage design':'#/gallery/events','Stand design & fabrication':'#/work/bridge-chemie-stall-fabrication-2024','Venue branding':'#/gallery/events','On-site setup':'#/work/bridge-chemie-exhibition-stall',
  'Business websites':'https://www.thegreensbd.com/','Landing pages':'https://kinetik-next.vercel.app/','Mobile & desktop apps':'https://coffee-nine-brown.vercel.app/','Dashboards':'#/contact','Technical support':'#/contact'
};

/* removed: NLI Securities case study */
DATA.cases = DATA.cases.filter(function(c){ return c.slug !== 'nli-securities-brand-launch'; });
DATA.tagLinks['Brand strategy'] = '#/gallery/logos';

DATA.partnerNames.push(`Janata Bank`,`Dhaka Best Foods`,`True Onyx`,`Reliance Finance Limited`,`NTV`);
DATA.partnerNames.push(`Greens BD`,`Spiggle & Theis`,`Paragon Hotel and Resort`,`re:tune`,`Hotel Star Pacific`,`Noorjahan Grand`,`Realterm`);
(function(){var i=DATA.partnerNames.indexOf('Greens BD');if(i>-1){DATA.partnerNames.splice(i,1);DATA.partners.splice(i,1);}})();
DATA.cases.push(
 { slug:`bridge-chemie-stall-fabrication`, name:`Bridge Chemie`, client:`Bridge Chemie`, tags:[`Stall Fabrication`,`Exhibitions`],
   title:`Designed and built Bridge Chemie's stall at DTG 2024.`,
   summary:`Opus fabricated Bridge Chemie's exhibition stall at DTG – Dhaka International Textile & Garment Machinery Exhibition, held at International Convention City Bashundhara (ICCB), Dhaka.`,
   img:`${A('work/bridge-chemie-stall-fabrication.webp')}`,
   service:`Exhibition & Stall Fabrication`, duration:`DTG 2024, ICCB Dhaka`, date:`2024`,
   challengeTitle:`A machinery stall that stands out on a busy exhibition floor`,
   challenge:`Bridge Chemie needed a stall at DTG that could display working machinery, products and certifications while keeping the brand clearly visible to visitors across the hall.`,
   approachTitle:`A branded, lit open stall built around the machines`,
   steps:[[`Design`,[`Planned an open layout with room for machinery demos and visitor flow.`,`Used Bridge Chemie's orange and white with illuminated brand signage.`]],
          [`Fabrication`,[`Built curved fascia, display shelving, a lit reception counter and LED floor edging.`,`Installed product shelves and certificate walls inside the stall.`]],
          [`On-site setup`,[`Installed and finished the stall at ICCB for the exhibition days.`]]],
   resultsTitle:`A clear brand presence at DTG`,
   results:[`Fabricated Bridge Chemie's stall at DTG 2024, ICCB Dhaka.`,`Gave machinery, products and certifications a clean, branded setting.`,`Made the brand visible from across the exhibition floor.`],
   ctaTitle:`Planning an exhibition stall?`, ctaText:`Opus designs, fabricates and installs exhibition stalls that put your brand and products in front of visitors.` },
 { slug:`orion-footwear-stall-decoration`, name:`Orion Footwear`, client:`Orion Footwear`, tags:[`Stall Decoration`,`Trade Fair`],
   title:`Built Orion Footwear's giant-shoe pavilion at DITF 2015.`,
   summary:`Opus decorated Orion Footwear's pavilion at the Dhaka International Trade Fair 2015, with a giant shoe forming the entrance.`,
   img:`${A('work/orion-footwear-stall-decoration.webp')}`,
   service:`Exhibition & Stall Fabrication`, duration:`Dhaka International Trade Fair`, date:`2015`,
   challengeTitle:`Getting noticed at the country's biggest trade fair`,
   challenge:`At the Dhaka International Trade Fair, hundreds of pavilions compete for attention. Orion Footwear needed a pavilion visitors would remember and want to walk into.`,
   approachTitle:`Turning the product into the entrance`,
   steps:[[`Concept`,[`Made a giant shoe the centrepiece and doorway of the pavilion.`]],
          [`Fabrication`,[`Built the oversized shoe structure with lighting for evening visits.`,`Finished the pavilion in Orion's blue with brand signage.`]],
          [`Launch`,[`Prepared the pavilion for its ribbon-cutting opening at the fair.`]]],
   resultsTitle:`A landmark pavilion`,
   results:[`Built Orion Footwear's pavilion at DITF 2015.`,`Created a walk-in giant shoe entrance as the pavilion's landmark.`,`Gave the brand a memorable presence day and night.`],
   ctaTitle:`Want a pavilion people remember?`, ctaText:`Opus creates trade-fair pavilions and stall decorations that draw visitors in.` }
);
DATA.cases = DATA.cases.filter(function(c){ return c.slug !== 'bridge-chemie-exhibition-stall'; });
DATA.cases.push({ slug:`benson-hedges-golden-line-av`, name:`Benson & Hedges`, client:`Benson & Hedges`, tags:[`Event AV`,`Creative Editing`],
  title:`Produced the Golden Line opening event AV for Benson & Hedges.`,
  summary:`Opus Communications produced an audio-visual presentation for Benson & Hedges' event celebrating the opening of the Golden Line filter, combining creative editing and visuals into a polished event experience.`,
  img:`${A('work/benson-hedges-golden-line-av.webp')}`,
  service:`Creative Advertising & Content Production`, duration:`Event AV`, date:``,
  challengeTitle:`An opening-event AV that matches a premium launch`,
  challenge:`Benson & Hedges needed an audio-visual piece for the Golden Line filter opening event that felt premium and held the audience's attention on the day.`,
  approachTitle:`Creative editing and visuals built around the Golden Line`,
  steps:[[`Direction`,[`Directed by Rayhanur Kabir, with art direction by Arif Haque.`]],
         [`Visuals`,[`Built a rich gold-and-black look around craftsmanship and detail.`]],
         [`Editing`,[`Edited the visuals into a polished presentation for the event.`]]],
  resultsTitle:`A polished event presentation`,
  results:[`Produced the Golden Line opening event AV for Benson & Hedges.`,`Combined creative editing and visuals into one presentation.`,`Delivered an engaging piece for the event audience.`],
  ctaTitle:`Need an AV for your event?`, ctaText:`Opus produces event audio-visuals that make launches and openings feel polished and memorable.` });
