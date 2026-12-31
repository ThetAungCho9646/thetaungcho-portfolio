function drawIcon(key, size) {
  const shapes = {
    linkedin:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6m0-10v.1m4 10v-6m0 2a2.5 2.5 0 0 1 5 0v4"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    phone:'<path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 2a13 13 0 0 1-7-7l2-2Z"/>',
    services:'<rect x="2" y="7" width="20" height="13" rx="3"/><path d="M8 7V4h8v3M2 12q10 4 20 0M12 13v3"/>',
    location:'<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.5"/>',
    education:'<path d="M1 9l11-6 11 6-11 6ZM5 12v5q7 5 14 0v-5M22 10v7"/>',
    software:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
    language:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    spark:'<path d="M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z"/>',
    motion:'<path d="m6 3 14 9-14 9Z"/>',
    close:'<path d="m5 5 14 14M5 19 19 5"/>',
    social:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="15" cy="9" r="1"/><path d="m4 17 5-5 7 7"/>',
    brand:'<path d="m12 3 8 9-5 8H9l-5-8 8-9Zm0 0v10"/>',
    video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
    reel:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="m10 7 5 4-5 3Zm0 11h4"/>',
    cube:'<path d="m12 3 8 5v8l-8 5-8-5V8Zm-8 5 8 5 8-5m-8 5v8"/>'
    ,youtube:'<rect x="2" y="5" width="20" height="14" rx="5" fill="currentColor" stroke="none"/><path fill="#080808" stroke="none" d="m10 8 6 4-6 4Z"/>'
    ,tiktok:'<path d="M14 4v10a3 3 0 1 1-3-3"/><path d="M14 4c1 2 2 3 5 3"/>'
    ,instagram:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/>'
  };
  const aliases = {cv:'file', portfolio:'grid', contact:'mail', profile:'user', pencil:'edit',
    briefcase:'services', open:'ne', all:'grid', other:'spark'};
  const id = aliases[key] || key;
  const glyph = shapes[id] || icons[id] || icons.grid;
  const svg = '<svg class="'+size+'" data-icon="'+key+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g>'+glyph+'</g></svg>';
  if (size !== 'tile-glyph') return svg;
  return '<span class="section-icon silver-tile" data-icon="'+key+'" aria-hidden="true"><i class="sheen"></i>'+svg+'</span>';
}
const sectionIcon = key => drawIcon(key, 'tile-glyph');
const portfolioFolders = [
  {key: 'cv', label: 'CV'},
  {key: 'portfolio', label: 'Portfolio'},
  {key: 'contact', label: 'Contact'}
];

function servicesPanel() {
  const services = [
    ['image', workCategories.social, workFilterPath(workCategories.social)],
    ['brand', workCategories.brand, workFilterPath(workCategories.brand)],
    ['motion', videoLabels[0], videoFilterPath(workFilterPath(workCategories.video), videoLabels[0])],
    ['reel', 'Short Reel', videoFilterPath(workFilterPath(workCategories.video), videoLabels[1])]
  ];
  const caseIcon = sectionIcon('services');
  return `<div class="service-slot">
    <button type="button" class="services-trigger" aria-haspopup="dialog" aria-controls="services-layer" data-action="services">
      ${caseIcon}Services
      ${icon('arrow')}
    </button>
    <dialog id="services-layer" aria-labelledby="services-title">
      <div class="about-sheet">
        <div class="sheet-bar">
          <h2 id="services-title">${caseIcon}Services</h2>
          <form method="dialog">
            <button class="sheet-close" aria-label="Close Services" autofocus>
              ${icon('close')}
            </button>
          </form>
        </div>
        <ul class="service-grid">
          ${services.map(([art,label,path])=>`<li>
            <a class="service-card" href="${linkTo(path)}">
              ${sectionIcon(({image:'social',motion:'video'})[art] || art)}
              <span>${esc(label)}</span>
            </a>
          </li>`).join('')}
        </ul>
      </div>
    </dialog>
  </div>`;
}

function folderShelf(links) {
  const cards = portfolioFolders.map(({key, label}) => `
    <a class="folder-card folder-${key}" href="${esc(links[key])}">
      ${sectionIcon(key)}
      <span class="folder-label">${label}</span>
    </a>`).join('');
  return '<nav class="folder-shelf" aria-label="Portfolio folders">' + cards + '</nav>';
}
