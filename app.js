const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const aboutLayer = document.querySelector('#about-layer');
let mountedHash, mountedTitle;
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const icons = {
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  ne:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  edit:'<path d="m4 16-1 5 5-1L20 8l-4-4Zm10-10 4 4"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  file:'<path d="M5 3h9l5 5v13H5ZM14 3v6h5"/>',
  shortdown:'<path d="m5 9 7 7 7-7"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>'
};
const icon = key => drawIcon(key, 'icon');
const brandMark = '<img class="brand-mark" src="assets/split-star.svg?v=71" alt="">';
let draft = clone(samplePortfolio), published = clone(staticPublishedPortfolio), revision = 0;
let dirty = false, busy = false, storageReady = false, ownerPage = socialGallery.id, panel = 'details';
let toastTimer, channel, phonePreview = false;
const framedPreview = window.parent !== window && location.hash.startsWith('#preview');
window.readPortfolioPreview = () => {
  if (!onOwnerPage || !ownerSession?.email) throw new Error('Owner sign-in required.');
  return {draft:clone(draft), urls:[...assetURLs]};
};
function announce(message) {
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>notice.classList.remove('visible'),3500);
}
function route(hash=location.hash) {
  const parts = hash.slice(1).split('/');
  const preview = parts[0] === 'preview';
  if (preview) parts.shift();
  return {page:onOwnerPage && !preview ? 'owner' : parts[0] || 'home', id:parts[1], brandId:parts[2], preview};
}
const linkTo = page => '#'+(route().preview ? 'preview/' : '')+page;
const siteTitle = profile => profile.siteName || profile.name || 'Portfolio';
function brand(profile, mark=brandMark) {
  return '<a class="brand" href="'+linkTo('home')+'">'+mark+'<span>'+esc(siteTitle(profile))+'</span></a>';
}
function navigationLinks(style, showContact=true) {
  const cover = style==='cover';
  const arrow = style==='pixel' ? workIcon('open') : icon('ne');
  return `<nav aria-label="Site navigation">
    <a class="nav-pill" aria-haspopup="dialog" aria-controls="about-layer" href="${linkTo('about')}">${cover?workIcon('profile'):''}About Me</a>
    ${showContact ? `<a class="nav-pill contact-nav" href="${linkTo('contact')}">Contact${arrow}</a>` : ''}
  </nav>`;
}
function publicNav(profile, page) {
  if(page==='work'||page==='cv'||page==='contact'||page==='gallery') {
    return '<header class="top shell work-nav">'+brand(profile)+navigationLinks('pixel', page!=='contact')+'</header>';
  }
  return '<header class="top shell">'+brand(profile)+navigationLinks()+'</header>';
}
function previewStrip() {
  return '<aside class="preview-strip"><span>'+icon('eye')+' Draft preview</span><div class="preview-sizes" aria-label="Preview size"><button data-device="desktop" aria-pressed="'+!phonePreview+'">Desktop</button><button data-device="phone" aria-pressed="'+phonePreview+'">Phone</button></div><a href="/owner">Back to editor '+icon('arrow')+'</a></aside>';
}
function artwork(project, attrs='') {
  if(project.media==='video') {
    const first = galleryItems(project)[0];
    return first?.asset.thumbnail ? '<img '+attrs+' src="'+esc(first.asset.thumbnail)+'" alt="">' : workIcon('motion');
  }
  const cover = project.layout==='gallery' ? galleryItems(project)[0]?.asset : project.cover;
  const src = cover?.thumbnail || assetSource(cover);
  return src ? '<img '+attrs+' src="'+esc(src)+'" alt="'+esc(cover.alt || cover.name || project.title)+'">' : '<div class="no-cover">'+icon('grid')+'</div>';
}
const workIcon = key => drawIcon(key, 'work-icon');
function workCategory(category) {
  const label=category.trim().toLowerCase();
  return Object.keys(workCategories).find(key=>workCategories[key].toLowerCase()===label) || 'other';
}
function projectThumbnail(project) {
  return `<figure class="category-art">${sectionIcon(workCategory(project.category))}</figure>`;
}
function projectRow(project) {
  const href=linkTo('project/'+encodeURIComponent(project.id));
  const key=workCategory(project.category);
  const label=project.layout==='gallery'?galleryCount(project):project.category;
  return '<a class="work-entry" data-art="'+key+'" href="'+href+'">'+projectThumbnail(project)+
    '<div class="entry-description"><span class="entry-category">'+(project.category.trim()?workIcon(key):'')+esc(label)+'</span>'+
    '<h2>'+esc(project.title || 'Untitled project')+'</h2><p>'+esc(project.subtitle)+'</p></div>'+
    '<span class="entry-open">'+workIcon('open')+'</span></a>';
}
function portfolioCategories(data) {
  const categories = new Map(Object.values(workCategories).map(label => [label.toLowerCase(), label]));
  for (const project of data.projects) {
    const label = project.category.trim();
    if (label && !categories.has(label.toLowerCase())) categories.set(label.toLowerCase(), label);
  }
  return [...categories.values()];
}
function workFilterPath(category) {
  return category ? 'work/' + encodeURIComponent(category) : 'work';
}
function filterBar(categories, activeFilter) {
  return ['', ...categories].map(category => {
    const key = category ? workCategory(category) : 'all';
    const selected = category === activeFilter;
    return `<a class="filter${selected ? ' on' : ''}" data-art="${key}"
      href="${linkTo(workFilterPath(category))}"${selected ? ' aria-current="page"' : ''}>
      ${workIcon(key)}<span>${esc(category || 'All')}</span></a>`;
  }).join('');
}
function projectRows(data, activeFilter, videoFilter) {
  const label = activeFilter.toLowerCase();
  const projects = data.projects.filter(project => !label || project.category.trim().toLowerCase() === label);
  if (activeFilter === workCategories.video) {
    const videoGallery = projects.find(project => project.id === motionGallery.id);
    if (videoGallery) {
      const filtering = videoCategories(videoGallery).some(label=>encodeURIComponent(label)===videoFilter);
      return galleryGrid(videoGallery, videoFilter, workFilterPath(activeFilter))+
        (filtering ? '' : projects.filter(project=>project!==videoGallery).map(projectRow).join(''));
    }
  }
  if (label && projects.length === 1 && projects[0].layout === 'gallery') return galleryGrid(projects[0]);
  if (projects.length) return projects.map(projectRow).join('');
  return label
    ? '<p class="empty">No projects in ' + esc(activeFilter) + ' yet.</p>'
    : '<p class="empty">Projects will appear here.</p>';
}
function phoneLink(phone) {
  const number = phone?.replace(/[^+0-9]/g,'');
  return number ? `<a class="phone-link" href="tel:${number}">${workIcon('phone')}${esc(phone)}</a>` : '';
}
function socialNetwork(p) {
  const phone = p.phone?.replace(/[^+0-9]/g, '');
  const items = [
    ['youtube', 'YouTube', p.youtube || 'https://youtube.com/@pencileverse?si=eaSIjbDN5dqTt2QC', true],
    ['instagram', 'Instagram', 'assets/instagram-qr.png', true, 'Instagram QR code'],
    ['mail', 'Email', p.email && 'mailto:' + encodeURI(p.email)],
    ['hub'],
    ['tiktok', 'TikTok', p.tiktok || 'https://www.tiktok.com/@thet.aung.cho._.9?is_from_webapp=1&sender_device=pc', true],
    ['linkedin', 'LinkedIn', isLinkedInProfile(p.linkedin) && p.linkedin, true],
    ['phone', 'Phone', phone && 'tel:' + phone]
  ];
  return `<nav class="dash-panel dash-social" aria-label="Connect">
    <div class="social-network">
      ${items.map(([key, label, href, newTab, accessibleName]) => {
        if (key === 'hub') return '<span class="social-node network-hub" data-node="hub" aria-hidden="true">'+brandMark+'</span>';
        if (!href) return '';
        return `<a class="social-node" data-node="${key}" href="${esc(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}${accessibleName ? ` aria-label="${accessibleName}"` : ''}>
          ${sectionIcon(key)}<span class="social-name">${label}</span>
        </a>`;
      }).join('')}
    </div>
  </nav>`;
}
function home({profile:p, projects}) {
  const name = p.name || siteTitle(p);
  const featured = [
    [socialGallery.id,workCategories.social,'social'],
    ['logo-and-brand-identity',workCategories.brand,'brand'],
    [motionGallery.id,workCategories.video,'video'],
    ['phase-shift',workCategories.cube,'cube']
  ];
  return `<main id="content" class="portfolio-home">
    <section class="dashboard-wrap" aria-label="Profile and portfolio">
      <div class="portfolio-dashboard">
        <div class="dashboard-left">
          <section class="dash-panel dash-intro">
            <p class="dash-role">${esc(p.headline || p.role)}</p>
            <h1>Hello!<br>I’m ${esc(name)}</h1>
            <div class="dash-bio">
              <p>${esc(p.about)}</p>
              <ul class="dash-tags">${cvLines(p.cvSkills).map(skill=>`<li>${esc(skill)}</li>`).join('')}</ul>
              <a href="${linkTo('about')}" aria-haspopup="dialog" aria-controls="about-layer">About me ${icon('ne')}</a>
            </div>
          </section>
          ${p.location ? `<div class="dash-panel dash-location"><span class="location-map" aria-hidden="true"><img src="assets/location-map.png" alt=""></span><span>${esc(p.location)}</span></div>` : ''}
          <nav class="dash-panel dash-actions" aria-label="Profile links">
            <a href="${linkTo('contact')}" class="dash-primary">Contact me</a><a href="${linkTo('cv')}" class="dash-secondary">CV</a>
          </nav>
        </div>
        <section class="dash-panel pass-stage" aria-label="Portrait card">
          <button class="pass-button" type="button" aria-label="Turn digital pass over" aria-pressed="false">
            <span class="digital-pass">
              <span class="pass-face pass-front"><img class="pass-portrait" src="assets/profile-portrait-bw.png" alt="Portrait of ${esc(name)}" width="1122" height="1402"><strong>${esc(name)}</strong><small>${esc(p.role)}</small></span>
              <span class="pass-face pass-back" aria-hidden="true"></span>
            </span>
          </button>
        </section>
        <div class="dashboard-right">
          ${socialNetwork(p)}
          <section class="dash-panel dash-projects">
            <h2><a href="${linkTo('work')}">${icon('grid')} All work</a></h2>
            ${featured.map(([id,label,key])=>{
              const project = projects.find(item=>item.id === id);
              return `<a class="dash-project" href="${linkTo(project ? 'project/'+encodeURIComponent(id) : workFilterPath(label))}">
                <span class="dash-thumb">${sectionIcon(key)}</span>
                <span><strong>${esc(label)}</strong><small>${project?.layout === 'gallery' ? esc(galleryCount(project)) : esc(project?.title || '')}</small></span>${icon('ne')}</a>`;
            }).join('')}
            <div class="dash-more">
              ${servicesPanel()}
            </div>
          </section>
        </div>
      </div>
    </section>
  </main>`;
}

app.addEventListener('click',event=>{
  const button = event.target.closest('.pass-button');
  if (!button) return;
  const turned = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!turned));
  button.querySelector('.pass-front').setAttribute('aria-hidden', String(!turned));
  button.querySelector('.pass-back').setAttribute('aria-hidden', String(turned));
});
app.addEventListener('pointermove',event=>{
  const button = event.target.closest('.pass-button');
  if (!button || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = button.getBoundingClientRect();
  button.style.setProperty('--tilt-x', (0.5 - (event.clientY-rect.top)/rect.height)*19+'deg');
  button.style.setProperty('--tilt-y', ((event.clientX-rect.left)/rect.width-0.5)*23+'deg');
});
app.addEventListener('pointerout',event=>{
  const button = event.target.closest('.pass-button');
  if (!button || button.contains(event.relatedTarget)) return;
  button.style.removeProperty('--tilt-x');
  button.style.removeProperty('--tilt-y');
});

function portfolioPage(data, filterId, videoFilter) {
  const categories = portfolioCategories(data);
  if (filterId === encodeURIComponent(videoLabels[0]) || filterId === 'Short%20Reel') {
    videoFilter = filterId === 'Short%20Reel' ? encodeURIComponent(videoLabels[1]) : filterId;
    filterId = encodeURIComponent(workCategories.video);
  }
  const activeFilter = categories.find(category => encodeURIComponent(category) === filterId) || '';
  return `<main id="content" class="shell folder-page work-page">
    <a class="back" href="${linkTo('home')}">${workIcon('back')} Home</a>
    <header class="folder-title">
      <h1>
        Portfolio
        
      </h1>
      <nav class="filters" aria-label="Portfolio categories">${filterBar(categories, activeFilter)}</nav>
    </header>
    <div class="work-list" aria-live="polite">${projectRows(data, activeFilter, videoFilter)}</div>
  </main>`;
}
function showAbout(profile) {
  document.querySelector('#about-profile').innerHTML =
    '<div class="sheet-identity">'+
      '<div><h3>'+esc(profile.name || siteTitle(profile))+'</h3>'+
      (profile.role?'<p class="sheet-role">'+esc(profile.role)+'</p>':'')+
      '</div></div>'+
    (profile.about?'<p class="sheet-bio">'+esc(profile.about)+'</p>':'')+
    (profile.location?'<p class="sheet-location">'+workIcon('location')+esc(profile.location)+'</p>':'');
  if (!aboutLayer.open) aboutLayer.showModal();
  document.title='About Me — '+siteTitle(profile);
}
function downloadLink(asset,label) {
  return asset && assetSource(asset)?'<a class="download" href="'+esc(assetSource(asset))+'" download="'+esc(asset.name)+'">'+icon('file')+esc(label || asset.name)+icon('down')+'</a>':'';
}
function isLinkedInProfile(url) {
  return /^https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/[^/?#\s]+\/?(?:[?#]\S*)?$/i.test(url);
}
function contact(p, standalone=false) {
  const heading = standalone ? `
    <h1 class="contact-heading">
      Let’s talk.
      
    </h1>` : '<h2>Let’s <em>talk.</em></h2>';
  return `<section class="contact-row" id="contact">
    <div><p class="kicker">Contact</p>${heading}</div>
    <div class="contact-details">
      ${phoneLink(p.phone)}
      ${p.email ? `<div class="email-actions">
        <a class="email" href="mailto:${esc(encodeURI(p.email))}">${standalone?workIcon('mail'):''}<span>${esc(p.email)}</span>${standalone?workIcon('open'):icon('ne')}</a>
        <button data-action="copy-email" title="Copy email address" aria-label="Copy email address">${standalone?workIcon('copy'):icon('copy')}</button>
      </div>` : ''}
      ${standalone && isLinkedInProfile(p.linkedin) ? `
        <a class="linkedin-link" href="${esc(p.linkedin)}" target="_blank" rel="noopener noreferrer">
          ${workIcon('linkedin')}LinkedIn${workIcon('open')}
        </a>` : ''}
    </div>
  </section>`;
}
function renderBlock(b) {
  if(b.type==='text') return b.text?'<p class="story-text">'+esc(b.text)+'</p>':'';
  if(!b.asset || !assetSource(b.asset))return '';
  if(b.type==='file')return downloadLink(b.asset,b.caption || b.asset.name);
  const src=esc(assetSource(b.asset));
  const medium = b.type==='image'?'<img loading="lazy" src="'+src+'" alt="'+esc(b.caption || b.asset.name)+'">':'<video controls playsinline preload="metadata" src="'+src+'"></video>';
  return '<figure class="case-media">'+medium+(b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':'')+'</figure>';
}
function returnHome() {
  return '<a class="back" href="'+linkTo('home')+'">'+icon('back')+' Home</a>';
}
function cvLines(value) {
  return (value || '').split('\n').map(line=>line.trim()).filter(Boolean);
}
function cvSoftwareRow(line) {
  const match=line.match(/^(.+?)\s*[—–-]?\s*(\d{1,3})\s*%$/);
  if(!match || Number(match[2])>100) return '<li>'+esc(line)+'</li>';
  const percent=Number(match[2]);
  return `<li><div class="cv-pair"><span>${esc(match[1])}</span><strong>${percent}%</strong></div>
    <div class="cv-meter" aria-hidden="true"><span style="width:${percent}%"></span></div></li>`;
}
function cvPage({profile:p}) {
  const duties=cvLines(p.cvDuties), software=cvLines(p.cvSoftware);
  const skills=cvLines(p.cvSkills), languages=cvLines(p.cvLanguages);
  const job=[p.cvPosition,p.cvEmployer].filter(Boolean).map(esc).join(' <span>|</span> ');
  const list=items=>items.map(item=>'<li>'+esc(item)+'</li>').join('');
  const section=(icon,title,body)=>body ? `<section class="cv-section cv-section-${icon}">
    <h3>${workIcon(icon)}${title}</h3>${body}</section>` : '';
  const experience=job || p.cvDuration || duties.length ? `
    <div class="cv-job"><h4>${job}</h4>${p.cvDuration?'<span>'+esc(p.cvDuration)+'</span>':''}</div>
    ${duties.length ? '<ul class="cv-duties">'+list(duties)+'</ul>' : ''}` : '';
  const languageRows=languages.map(line=>{
    const [language,level]=line.split(/\s+[—–-]\s+/,2);
    return `<li class="cv-pair"><span>${esc(language)}</span><strong>${esc(level)}</strong></li>`;
  }).join('');
  return `<main id="content" class="shell folder-page cv-page">
    <a class="back" href="${linkTo('home')}">${workIcon('back')} Home</a>
    <header class="folder-title">
      <h1>CV</h1>
      ${downloadLink(p.cv || {src:'assets/Thet-Aung-Cho-CV.pdf', name:'Thet-Aung-Cho-CV.pdf'},'Download CV')}
    </header>
    <article class="cv-sheet">
      <header class="cv-intro">
        <div class="cv-identity">
          <h2>${esc(p.name || siteTitle(p))}</h2>
          <p class="cv-role">${esc(p.role)}</p>
          ${p.location?`<p class="cv-line">${workIcon('location')}${esc(p.location)}</p>`:''}
          ${p.email?`<a class="cv-line" href="mailto:${esc(encodeURI(p.email))}">${workIcon('mail')}${esc(p.email)}</a>`:''}
        </div>
        ${p.about?`<div class="cv-summary"><h3>${workIcon('profile')}Profile</h3><p>${esc(p.about)}</p></div>`:''}
      </header>
      <div class="cv-columns">
        ${section('briefcase','Work Experience',experience)}
        ${section('software','Software Skills',software.length && '<ul class="cv-software">'+software.map(cvSoftwareRow).join('')+'</ul>')}
        ${section('education','Education',p.cvEducation && '<p>'+esc(p.cvEducation)+'</p>')}
        ${section('language','Languages',languageRows && '<ul class="cv-languages">'+languageRows+'</ul>')}
      </div>
      ${section('spark','Personal Skills',skills.length && '<ul class="cv-skills">'+list(skills)+'</ul>')}
    </article>
  </main>`;
}
function libraryPage(data) {
  const groups=[];
  for (const project of data.projects) {
    const blocks = project.cover ? [{type:'image',asset:project.cover,caption:project.cover.alt || project.cover.name},...project.blocks] : project.blocks;
    const items = blocks.map(renderBlock).filter(Boolean);
    if (!items.length) continue;
    const href=linkTo('project/'+encodeURIComponent(project.id));
    groups.push('<section class="library-group"><div class="library-project"><p>'+esc([project.category,project.year].filter(Boolean).join(' / '))+
      '</p><h2><a href="'+href+'">'+esc(project.title || 'Untitled project')+' '+icon('ne')+'</a></h2></div><div class="library-assets">'+
      items.map(item=>'<div class="library-item">'+item+'</div>').join('')+'</div></section>');
  }
  return '<main id="content" class="shell folder-page">'+returnHome()+'<header class="folder-title"><h1>Content<span>.</span></h1></header>'+
    (groups.length?groups.join(''):'<p class="library-empty">Published project content will appear here.</p>')+'</main>';
}
function casePage(data, id) {
  const idx=data.projects.findIndex(p=>p.id===id);
  if(idx===-1)return '<main id="content" class="shell case"><h1>Project unavailable</h1><a href="'+linkTo('work')+'">Return to selected work</a></main>';
  const p=data.projects[idx], next=data.projects[(idx+1)%data.projects.length];
  return '<main id="content" class="case shell"><a class="back" href="'+linkTo('work')+'">'+icon('back')+' Selected work</a><div class="case-title"><p class="kicker">'+esc(p.category)+'</p><h1>'+esc(p.title || 'Untitled project')+'</h1><p>'+esc(p.subtitle)+'</p></div>'+(p.cover?'<figure class="case-cover">'+artwork(p)+'</figure>':'')+'<div class="case-story"><aside>'+[['Client',p.client],['My role',p.role],['Year',p.year]].filter(x=>x[1]).map(([k,v])=>'<dl><dt>'+k+'</dt><dd>'+esc(v)+'</dd></dl>').join('')+'</aside><div>'+[['The brief',p.brief],['Design decisions',p.approach],['The outcome',p.outcome]].filter(x=>x[1]).map(([k,v])=>'<section><h2>'+k+'</h2><p class="story-text">'+esc(v)+'</p></section>').join('')+'</div></div><div class="case-blocks">'+p.blocks.map(renderBlock).join('')+'</div>'+(next!==p?'<a class="next-project" href="'+linkTo('project/'+encodeURIComponent(next.id))+'"><span class="kicker">Next project</span><strong>'+esc(next.title)+' '+icon('arrow')+'</strong></a>':'')+contact(data.profile)+'</main>';
}
function render({scroll=true,navigation=false}={}) {
  const current=route();
  if (!onOwnerPage && (current.page==='owner' || current.preview)) {
    location.replace(onLocalServer ? '/owner' : '#home');
    return;
  }
  if (onOwnerPage && !ownerSession?.email) {
    document.body.classList.remove('in-editor');
    app.innerHTML=authPanel();
    return;
  }
  const showLayer=current.page==='about' && !(current.preview && phonePreview && !framedPreview);
  const baseHash=showLayer ? history.state?.aboutOrigin || linkTo('home') : location.hash || '#home';
  const r=route(baseHash), data=r.preview?draft:published;
  const closing=aboutLayer.open && !showLayer;
  if(closing) aboutLayer.close();
  if(navigation && (showLayer || closing) && baseHash===mountedHash) {
    if(showLayer) showAbout(data.profile);
    else {
      document.title=mountedTitle;
      app.querySelector('[aria-controls="about-layer"]')?.focus({preventScroll:true});
    }
    return;
  }
  mountedHash=baseHash;
  document.body.classList.toggle('in-editor',r.page==='owner');
  if(r.preview && phonePreview && !framedPreview){
    app.innerHTML=previewStrip()+'<main class="device-stage"><iframe class="phone-frame" src="'+esc(location.href)+'" title="Phone preview of portfolio"></iframe></main>';
    return;
  }
  if(r.page==='owner') {
    app.innerHTML=editor();
    document.title='Owner dashboard — '+siteTitle(draft.profile);
  } else {
    let body, title='', header=publicNav(data.profile,r.page);
    switch(r.page) {
      case 'work': body=portfolioPage(data,r.id,r.brandId); title='Portfolio'; break;
      case 'contact':
        body=`<main id="content" class="shell folder-page contact-page">
          <a class="back" href="${linkTo('home')}">${workIcon('back')} Home</a>
          ${contact(data.profile, true)}
        </main>`;
        title='Contact';
        break;
      case 'cv': body=cvPage(data); title='CV'; break;
      case 'library': body=libraryPage(data); title='Content'; break;
      case 'project': {
        const alias = r.id==='soft-matter' ? motionGallery.id : r.id==='signal-assembly' ? socialGallery.id : null;
        const project=data.projects.find(p=>p.id===r.id) || data.projects.find(p=>p.id===alias);
        title=project?.title || 'Project';
        if(project?.layout==='gallery'){
          header=publicNav(data.profile,'gallery');
          const brand=r.brandId && project.media!=='video' && galleryItems(project).find(b=>b.id===r.brandId);
          body=brand ? brandPage(project,brand) : galleryPage(project,r.brandId);
          if(brand) title=(brand.caption || brand.asset.name)+' · '+title;
        }else body=casePage(data,r.id);
        break;
      }
      default: header=''; body=home(data);
    }
    app.innerHTML=(r.preview&&!framedPreview?previewStrip():'')+header+body;
    document.title=(r.preview?'Draft preview · ':'')+(title?title+' — ':'')+siteTitle(data.profile)+' · Design portfolio';
  }
  mountedTitle=document.title;
  if(showLayer) showAbout(data.profile);
  if(scroll) requestAnimationFrame(()=>window.scrollTo(0,0));
}
function currentProject() { return draft.projects.find(p=>p.id===ownerPage); }
function currentBlock() { return currentProject()?.blocks.find(b=>'block/'+b.id===panel); }
function field(label, key, value, multiline=false, type='text') {
  const attrs=' data-field="'+key+'"';
  return '<label class="field"><span>'+label+'</span>'+(multiline?'<textarea rows="4"'+attrs+'>'+esc(value)+'</textarea>':'<input type="'+type+'"'+attrs+' value="'+esc(value)+'">')+'</label>';
}
function uploadControl(label, target, accept='') {
  return '<label class="upload">'+icon('upload')+esc(label)+'<input type="file" data-upload="'+target+'" '+(accept?'accept="'+accept+'"':'')+'></label>';
}
function editPart(id, text, contents) {
  return '<button type="button" class="edit-part '+(panel===id?'chosen':'')+'" data-part="'+esc(id)+'" aria-label="Edit '+esc(text)+'"><span class="part-label">'+esc(text)+' '+icon('edit')+'</span>'+contents+'</button>';
}
function editorCanvas() {
  const p=currentProject();
  if(!p) {
    const v=draft.profile;
    return editPart('profile','Profile','<span class="mini-hero"><small>'+esc(v.name)+'</small><strong>'+esc(v.headline?.trim() || samplePortfolio.profile.headline)+'.</strong><i>'+esc(v.role)+'</i></span><span class="mini-body">'+esc(v.intro)+'</span>')+
    editPart('bio','About & contact','<span class="mini-title">About me.</span><span class="mini-body">'+esc(v.about)+'</span><span class="mini-meta">'+esc([v.location,v.phone,v.email].filter(Boolean).join(' · '))+'</span>')+
    editPart('resume','CV details','<span class="mini-title">'+esc(v.cvPosition || 'CV')+'</span><span class="mini-body">'+esc([v.cvEmployer,v.cvDuration].filter(Boolean).join(' · '))+'</span>')+
    editPart('cv','CV file','<span class="file-line">'+icon('file')+' '+esc(v.cv?.name || 'Add a downloadable CV')+'</span>');
  }
  if(p.layout==='gallery') return galleryEditor(p);
  return editPart('details','Project details','<span class="mini-meta">'+esc([p.category,p.year].filter(Boolean).join(' / '))+'</span><span class="mini-title">'+esc(p.title || 'Untitled project')+'</span><span class="mini-body">'+esc(p.subtitle)+'</span>')+
  editPart('cover','Cover image',p.cover?artwork(p):'<span class="empty-art">'+icon('upload')+' Add cover image</span>')+
  editPart('story','Case study','<span class="mini-title small">Case study</span><span class="mini-body">'+esc(p.brief || 'Add your brief, design decisions, and outcome.')+'</span>')+
  p.blocks.map((b,i)=>editPart('block/'+b.id,b.type+' block '+(i+1), b.type==='text'?'<span class="mini-body">'+esc(b.text||'Add text')+'</span>':b.type==='image'&&b.asset?'<img src="'+esc(assetSource(b.asset))+'" alt="'+esc(b.caption)+'">':'<span class="file-line">'+icon('file')+' '+esc(b.caption || b.asset?.name || 'Add '+b.type)+'</span>')).join('')+
  '<div class="add-blocks"><span class="kicker">Add content</span><div>'+['text','image','video','file'].map(k=>'<button data-add="'+k+'">'+icon('plus')+k+'</button>').join('')+'</div></div>';
}
function inspector() {
  const p=currentProject(), b=currentBlock(), v=draft.profile;
  let title,controls;
  if(!p && panel==='resume'){
    title='CV details';
    controls=field('Position','cvPosition',v.cvPosition)+field('Company','cvEmployer',v.cvEmployer)+
      field('Duration','cvDuration',v.cvDuration)+field('Responsibilities (one per line)','cvDuties',v.cvDuties,true)+
      field('Software (one per line, e.g. Blender — 30%)','cvSoftware',v.cvSoftware,true)+
      field('Education','cvEducation',v.cvEducation,true)+field('Skills (one per line)','cvSkills',v.cvSkills,true)+
      field('Languages (one per line, e.g. Burmese — Native)','cvLanguages',v.cvLanguages,true);
  }else if(!p && panel==='cv'){
    title='CV file'; controls=downloadLink(v.cv,v.cv?.name)+uploadControl(v.cv?'Replace file':'Upload CV','cv')+(v.cv?'<button class="danger" data-remove="cv">Remove file</button>':'');
  }else if(!p && panel==='bio'){
    title='About & contact'; controls=field('Biography','about',v.about,true)+field('Location','location',v.location)+field('Contact phone','phone',v.phone,false,'tel')+field('Contact email','email',v.email,false,'email')+field('LinkedIn profile URL','linkedin',v.linkedin,false,'url');
  }else if(!p){
    title='Profile'; controls=field('Website name','siteName',v.siteName)+field('Homepage headline','headline',v.headline ?? samplePortfolio.profile.headline)+field('Designer name','name',v.name)+field('Role','role',v.role)+field('Availability','availability',v.availability)+field('Introduction','intro',v.intro,true);
  }else if(b){
    const brand=p.layout==='gallery' && b.type==='image';
    title=brand?'Brand artwork':b.type[0].toUpperCase()+b.type.slice(1)+' block';
    controls=brand?brandInspector(b):b.type==='text'?field('Body text','text',b.text,true):
      (b.asset?'<p class="inspector-name">'+esc(b.asset.name)+'</p>':'')+uploadControl(b.asset?'Replace '+b.type:'Upload '+b.type,'block',b.type==='file'?'':b.type+'/*')+field(p.media==='video'?'Video title':b.type==='file'?'Download label':'Caption','caption',b.caption);
    if (p.media==='video' && b.type==='video') {
      controls+=`<label class="field"><span>Video label</span>
        <input type="text" data-field="videoLabel" value="${esc(videoLabel(b))}"
          list="video-label-options" maxlength="60" aria-describedby="video-label-help">
      </label>
      <datalist id="video-label-options">${videoCategories(p).map(label => `<option value="${esc(label)}"></option>`).join('')}</datalist>
      <p id="video-label-help" class="editor-hint">Choose a label or type a new one.</p>`;
    }
    const idx=p.blocks.indexOf(b);
    controls+='<div class="order-controls"><button data-move="-1" '+(!idx?'disabled':'')+'>Move up</button><button data-move="1" '+(idx===p.blocks.length-1?'disabled':'')+'>Move down</button></div><button class="danger" data-remove="block">'+icon('trash')+(brand?' Delete brand':p.media==='video'?' Delete video':' Delete block')+'</button>';
  }else if(panel==='cover'){
    title='Cover image';controls=(p.cover?'<div class="inspect-img">'+artwork(p)+'</div>':'')+uploadControl(p.cover?'Replace cover':'Upload cover','cover','image/*')+(p.cover?field('Image description','alt',p.cover.alt||p.cover.name)+'<button class="danger" data-remove="cover">'+icon('trash')+' Remove cover</button>':'');
  }else if(panel==='story'){
    title='Case study';controls=field('Client','client',p.client)+field('My role','role',p.role)+field('The brief','brief',p.brief,true)+field('Design decisions','approach',p.approach,true)+field('The outcome','outcome',p.outcome,true);
  }else{
    title='Project details';controls=field('Project title','title',p.title)+`<label class="field"><span>Portfolio category</span>
      <input type="text" data-field="category" value="${esc(p.category)}" list="portfolio-category-options">
    </label>
    <datalist id="portfolio-category-options">${portfolioCategories(draft).map(label => '<option value="'+esc(label)+'"></option>').join('')}</datalist>`+(p.layout==='gallery'?'':field('Year','year',p.year))+field('Summary','subtitle',p.subtitle,true)+'<button class="danger" data-remove="project">'+icon('trash')+' Delete project</button>';
  }
  return '<p class="kicker">Inspector</p><h2>'+title+'</h2>'+controls;
}
function editorSide() {
  return '<p class="kicker">Portfolio</p><button class="side-item '+(ownerPage==='profile'?'selected':'')+'" data-page="profile">'+icon('user')+' Profile & contact</button><div class="side-title"><span class="kicker">Projects</span><button class="tiny" aria-label="Add project" data-action="add-project">'+icon('plus')+'</button></div>'+draft.projects.map(p=>'<button class="side-item '+(ownerPage===p.id?'selected':'')+'" data-page="'+esc(p.id)+'"><span class="side-thumb" aria-hidden="true">'+artwork(p)+'</span><span>'+esc(p.title||'Untitled project')+'</span></button>').join('');
}
function editor(){
  if(ownerPage!=='profile'&&!currentProject()){ownerPage='profile';panel='profile';}
  const project=currentProject(), block=currentBlock();
  const previewPath=project?.layout==='gallery' && block?.type==='image' && block.asset
    ? brandPath(project,block)
    : project ? 'project/'+project.id : (panel==='resume'||panel==='cv'?'cv':'home');
  return '<header class="editor-top"><a class="brand" href="/owner">'+brandMark+'<span>Owner dashboard</span></a><div class="editor-actions"><a class="button" href="#preview/'+previewPath+'">'+icon('eye')+' Preview</a><button data-action="save">Save draft</button><button class="light-btn" data-action="publish">Publish '+icon('ne')+'</button><button data-action="logout">Sign out</button></div></header>'+
  '<main id="content" class="editor-layout"><aside class="editor-side">'+editorSide()+(legacyDraft?'<button class="side-item" data-action="import-browser">'+icon('file')+' Import browser draft</button>':'')+'<a class="public-link" href="/#home">'+icon('ne')+' Open public view</a></aside><section class="editor-workspace"><div class="workspace-head"><div><p class="kicker">Local workspace</p><h1>Page editor</h1></div><span class="save-state">'+saveLabel()+'</span></div><p class="editor-hint">Select a section to edit its content.</p><div id="editor-canvas">'+editorCanvas()+'</div></section><aside id="inspector" class="inspector">'+inspector()+'</aside></main>';
}
function saveLabel(){return dirty?'Unsaved changes':JSON.stringify(draft)===JSON.stringify(published)?'Published view is up to date':'Draft saved';}
function refreshEditor(){render({scroll:false});}
function changed(){dirty=true;const status=document.querySelector('.save-state');if(status)status.textContent=saveLabel();}
async function confirmAction(title, message, action) {
  const dialog=document.querySelector('#confirm-dialog');
  document.querySelector('#confirm-title').textContent=title;
  document.querySelector('#confirm-body').textContent=message;
  document.querySelector('#confirm-action').textContent=action;
  dialog.returnValue='';
  dialog.showModal();
  return new Promise(resolve=>dialog.addEventListener('close',()=>resolve(dialog.returnValue==='confirm'),{once:true}));
}
function focusPanel() {
  if(matchMedia('(max-width: 960px)').matches)document.getElementById('inspector')?.scrollIntoView({block:'start'});
  const first=document.querySelector('#inspector input, #inspector textarea, #inspector button');
  first?.focus({preventScroll:true});
}
function addProject(){
  const project={id:newId(),title:'Untitled project',category:workCategories.social,year:String(new Date().getFullYear()),subtitle:'',client:'',role:'',brief:'',approach:'',outcome:'',cover:null,blocks:[]};
  draft.projects.push(project);ownerPage=project.id;panel='details';changed();refreshEditor();focusPanel();
}
function addBlock(type){
  const p=currentProject();if(!p)return;
  const block={id:newId(),type,...(type==='text'?{text:''}:{caption:'',asset:null})};
  if (p.media==='video' && type==='video') block.videoLabel=videoLabels[0];
  p.blocks.push(block); panel='block/'+block.id;changed();refreshEditor();focusPanel();
}
async function removePart(kind) {
  const p=currentProject(), b=currentBlock();
  const subject=kind==='project'?(p?.title||'this project'):kind==='block'?(p.media==='video'?'this video':p.layout==='gallery'?'this brand and its designs':(b?.type||'content')+' block'):kind==='cv'?'CV file':'cover image';
  if(!await confirmAction('Remove '+subject+'?', 'This changes your draft. Publish when you’re ready to update the public view.', 'Remove'))return;
  if(kind==='project'){draft.projects=draft.projects.filter(item=>item!==p);ownerPage=draft.projects[0]?.id || 'profile';panel=ownerPage==='profile'?'profile':'details';}
  if(kind==='block'){p.blocks=p.blocks.filter(item=>item!==b);panel='details';}
  if(kind==='cover')p.cover=null;
  if(kind==='cv')draft.profile.cv=null;
  changed();refreshEditor();
}
async function save(doPublish) {
  if(!storageReady){announce('Sign in to the local dashboard to save changes.');return;}
  if(busy)return;
  if(draft.profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.profile.email)){announce('Enter a valid contact email, or clear the field.');ownerPage='profile';panel='bio';refreshEditor();focusPanel();return;}
  if(draft.profile.linkedin && !isLinkedInProfile(draft.profile.linkedin)){
    announce('Enter a LinkedIn profile URL starting with https://www.linkedin.com/in/ or clear the field.');
    ownerPage='profile';panel='bio';refreshEditor();focusPanel();return;
  }
  if(doPublish&&!await confirmAction('Publish these changes?', 'The public portfolio will show the current draft.', 'Publish'))return;
  busy=true;
  const snapshot=clone(draft), nextPublished=doPublish?clone(snapshot):published;
  try{
    revision=await saveServerDraft(snapshot,revision,doPublish);
    published=nextPublished;
    dirty=JSON.stringify(snapshot)!==JSON.stringify(draft);
    channel?.postMessage(revision);
    refreshEditor();announce(doPublish?'Published to your local public view.':'Draft saved on this Mac.');
  }catch(error){announce(error.message);}
  finally{busy=false;}
}
app.addEventListener('input',event=>{
  const key=event.target.dataset.field;if(!key || !ownerSession?.email)return;
  const p=currentProject(), b=currentBlock();
  const dest=!p?draft.profile:b||((panel==='cover')?p.cover:p);
  if(!dest)return;
  dest[key]=event.target.value;
  changed();
  document.querySelector('#editor-canvas').innerHTML=editorCanvas();
  if(key==='title')document.querySelector('.editor-side [data-page].selected > span:last-child').textContent=dest.title || 'Untitled project';
});
app.addEventListener('change',event=>{
  const target=event.target.dataset.upload, file=event.target.files?.[0];
  if(!target || !file || !ownerSession?.email)return;
  const p=currentProject(), b=currentBlock();
  if(target==='related'){
    const files=[...event.target.files];
    if(!files.every(f=>f.type.startsWith('image/'))){
      announce('Choose image files only.');event.target.value='';return;
    }
    const remaining=brandSlots(b);
    if(files.length>remaining){
      announce('Choose up to '+remaining+' more '+(remaining===1?'image':'images')+'. The limit is '+maxBrandImages+' including the cover.');
      event.target.value='';return;
    }
    const additions=files.map(stageFile);
    if(!b.asset) b.asset=additions.shift();
    b.related=[...(b.related||[]),...additions];
    changed();refreshEditor();announce('Images added to the brand draft.');return;
  }
  const expected=target==='cover'?'image':target==='block'?b?.type:'file';
  if(['image','video'].includes(expected)&&!file.type.startsWith(expected+'/')){announce('Choose a valid '+expected+' file.');event.target.value='';return;}
  const asset=stageFile(file);
  if(target==='cv')draft.profile.cv=asset;
  if(target==='cover')p.cover=asset;
  if(target==='block')b.asset=asset;
  changed();refreshEditor();announce('File added to draft.');
});
app.addEventListener('click',async event=>{
  if(event.target.id==='services-layer') {
    event.target.close();
    return;
  }
  const anchor=event.target.closest('a');
  if(anchor?.matches('.service-card') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
    anchor.closest('dialog').close();
  }
  if(framedPreview && anchor?.getAttribute('href')==='/owner'){
    event.preventDefault();window.parent.location.hash='owner';return;
  }
  const button=event.target.closest('button');if(!button || busy)return;
  if(button.matches('.gallery-item')){
    const data=route().preview?draft:published;
    const project=data.projects.find(p=>p.id===button.closest('.gallery-grid').dataset.project);
    if(project.media==='video') openMotion(button,project);
    else openArtwork(button,project);
    return;
  }
  const d=button.dataset;
  if('brandCover' in d || 'brandDelete' in d){
    const block=currentBlock();
    const i=Number(d.brandCover ?? d.brandDelete);
    if('brandCover' in d){
      [block.asset,block.related[i]]=[block.related[i],block.asset];
    }else{
      if(!await confirmAction('Remove this design?', 'The other designs for this brand will stay in your draft.', 'Remove'))return;
      block.related.splice(i,1);
    }
    changed();refreshEditor();return;
  }
  if(d.device){phonePreview=d.device==='phone';render();return;}
  if(d.action==='services'){
    document.getElementById('services-layer').showModal();
  }else if(d.action==='copy-email'){
    const email=(route().preview?draft:published).profile.email;
    try{await navigator.clipboard.writeText(email);announce('Email address copied.');}catch{announce('Email address: '+email);}
  }else if(d.page){ownerPage=d.page;panel=d.page==='profile'?'profile':'details';refreshEditor();}
  else if(d.part){panel=d.part;refreshEditor();focusPanel();}
  else if(d.add)addBlock(d.add);
  else if(d.remove)await removePart(d.remove);
  else if(d.move){const p=currentProject(),b=currentBlock();const from=p.blocks.indexOf(b),to=from+Number(d.move);if(to>=0&&to<p.blocks.length){p.blocks.splice(from,1);p.blocks.splice(to,0,b);changed();refreshEditor();}}
  else if(d.action==='add-project')addProject();
  else if(d.action==='import-browser')await importBrowserDraft();
  else if(d.action==='logout'){
    if(dirty && !await confirmAction('Sign out?', 'Unsaved edits in this tab will be discarded.', 'Sign out')) return;
    try {
      await portfolioRequest('/api/owner/logout',{body:{}});
      dirty=false;
      location.replace('/owner');
    } catch(error) { announce(error.message); }
  }
  else if(d.action==='save'||d.action==='publish')await save(d.action==='publish');
});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
window.addEventListener('hashchange',event=>{
  if(event.newURL!==location.href) return;
  const from=new URL(event.oldURL).hash || '#home';
  const previous=route(from), next=route();
  if(next.page==='about' && !history.state?.aboutOrigin && previous.page!=='owner' && previous.page!=='about' && previous.preview===next.preview){
    history.replaceState({...history.state,aboutOrigin:from},'');
  }
  navigatePortfolioRoute(event,options=>render({...options,navigation:true}));
});
function dismissAbout(){
  if(!aboutLayer.open) return;
  if(history.state?.aboutOrigin) history.back();
  else location.replace(linkTo('home'));
}
document.querySelector('#close-about').addEventListener('click',dismissAbout);
aboutLayer.addEventListener('cancel',event=>{event.preventDefault();dismissAbout();});
aboutLayer.addEventListener('click',event=>{
  if(event.target===aboutLayer) dismissAbout();
});
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  document.querySelector('.portfolio-opening')?.click();
  const main=document.querySelector('main');
  if(main){main.tabIndex=-1;main.focus();}
});
async function start(){
  if (onLocalServer) {
    try {
      if (onOwnerPage) ownerSession=await portfolioRequest('/api/owner/session');
      if (ownerSession?.email && framedPreview) {
        try {
          const snapshot=window.parent.readPortfolioPreview();
          draft=snapshot.draft;
          for (const [id,url] of snapshot.urls) assetURLs.set(id,url);
          render();
          return;
        } catch { /* A standalone preview can read the last saved draft. */ }
      }
      if (!onOwnerPage || ownerSession?.email) {
        const state=await portfolioRequest(onOwnerPage ? '/api/owner/state' : '/api/content');
        published=state.published;
        revision=state.revision;
        if (onOwnerPage) {
          draft=state.draft;
          storageReady=true;
          try {
            await openDatabase();
            legacyDraft=(await loadRecord())?.draft || null;
            const oldGallery=legacyDraft?.projects.find(project=>project.id===motionGallery.id);
            if (oldGallery?.media==='video') {
              for (const field of ['title','category']) {
                if (oldGallery[field]===videoLabels[0]) oldGallery[field]=workCategories.video;
              }
            }
          } catch { /* The local dashboard works independently of old browser storage. */ }
        }
      }
      if ((!onOwnerPage || ownerSession?.email) && 'BroadcastChannel' in window) {
        channel=new BroadcastChannel('portfolio-local-server');
        channel.onmessage=async()=>{
          try {
            const latest=await portfolioRequest(onOwnerPage ? '/api/owner/state' : '/api/content');
            if (latest.revision<=revision || busy) return;
            if (dirty) {
              announce('Another tab saved a newer version. Reload before editing again.');
              return;
            }
            revision=latest.revision;
            published=latest.published;
            if (onOwnerPage) draft=latest.draft;
            render({scroll:false});
          } catch(error) { announce(error.message); }
        };
      }
    } catch (error) { announce(error.message); }
  }
  render();
}
start().then(showPortfolioOpening);

// Play the opening only when the visitor enters through the public home page.
function showPortfolioOpening() {
  const {page, preview} = route();
  if (page !== 'home' || preview || !document.querySelector('.portfolio-dashboard')
      || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const opening = document.createElement('button');
  opening.type = 'button';
  opening.className = 'portfolio-opening';
  opening.setAttribute('aria-label', 'Skip introduction and enter portfolio');
  for (const [className, label] of [
    ['opening-title', 'Portfolio'],
    ['opening-credit', published.profile.name || 'Thet Aung Cho']
  ]) {
    const line = document.createElement('span');
    line.className = className;
    let letterIndex = 0;
    for (const word of label.trim().split(/\s+/)) {
      const group = document.createElement('span');
      group.className = 'opening-word';
      for (const character of word) {
        const glyph = document.createElement('span');
        glyph.className = 'opening-letter';
        glyph.style.setProperty('--letter-index', letterIndex++);
        glyph.textContent = character;
        group.append(glyph);
      }
      line.append(group);
    }
    opening.append(line);
  }
  const app = document.getElementById('app');
  app.inert = true;
  document.body.append(opening);
  opening.focus({preventScroll:true});
  const fallback = setTimeout(finish, 3000);
  function finish() {
    clearTimeout(fallback);
    const restoreFocus = document.activeElement === opening;
    window.removeEventListener('hashchange', finish);
    app.inert = false;
    opening.remove();
    if (restoreFocus) {
      const main = app.querySelector('main');
      if (main) {
        main.tabIndex = -1;
        main.focus({preventScroll:true});
      }
    }
  }
  function onOpeningAnimation(event) {
    if (event.target === opening && event.animationName === 'opening-fade') finish();
  }
  opening.addEventListener('animationend', onOpeningAnimation);
  opening.addEventListener('animationcancel', onOpeningAnimation);
  opening.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
  });
  opening.onclick = finish;
  window.addEventListener('hashchange', finish);
}
