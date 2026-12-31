// Both galleries use the same media blocks as the owner dashboard.
function brandSlots(block) {
  return Math.max(0, maxBrandImages - (block.asset ? 1 : 0) - (block.related?.length || 0));
}
function brandPath(project, block) {
  return 'project/'+encodeURIComponent(project.id)+'/'+encodeURIComponent(block.id);
}
function galleryItems(project) {
  return project.blocks.filter(b => b.type === (project.media || 'image') && b.asset && assetSource(b.asset));
}
function brandImages(block) {
  return [block.asset, ...(block.related || [])].filter(asset => asset && assetSource(asset));
}
function galleryCount(project) {
  const brands = galleryItems(project);
  if (project.media === 'video') return brands.length + (brands.length === 1 ? ' video' : ' videos');
  const count = brands.reduce((sum, block) => sum + brandImages(block).length, 0);
  return brands.length + (brands.length === 1 ? ' brand' : ' brands') + ' · ' +
    count + (count === 1 ? ' design' : ' designs');
}
function videoDuration(seconds) {
  const length = Math.round(seconds);
  return Math.floor(length / 60) + ':' + String(length % 60).padStart(2,'0');
}
function videoPoster(asset) {
  if (asset.thumbnail) return `<img src="${esc(asset.thumbnail)}" alt="" decoding="async">`;
  return `<video src="${esc(assetSource(asset))}#t=0.1" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>`;
}
function videoLabel(block) {
  return block.videoLabel?.trim() || videoLabels[0];
}
function videoCategories(project) {
  const labels = new Map(videoLabels.map(label => [label.toLowerCase(), label]));
  for (const block of project.blocks) {
    if (block.type !== 'video') continue;
    const label = videoLabel(block);
    if (!labels.has(label.toLowerCase())) labels.set(label.toLowerCase(), label);
  }
  return [...labels.values()];
}
function videoFilterPath(path, label) {
  return label ? path + '/' + encodeURIComponent(label) : path;
}
function filteredVideos(project, label) {
  const videos = galleryItems(project);
  return label ? videos.filter(block => videoLabel(block).toLowerCase() === label.toLowerCase()) : videos;
}
function videoCollection(project, filterId, path) {
  const categories = videoCategories(project);
  const selected = categories.find(label => encodeURIComponent(label) === filterId) || '';
  return `<nav class="filters video-filters" aria-label="Video labels">
    ${['', ...categories].map(label => `<a class="filter${label === selected ? ' on' : ''}"
      href="${linkTo(videoFilterPath(path,label))}"${label === selected ? ' aria-current="page"' : ''}>${esc(label || 'All videos')}</a>`).join('')}
  </nav>${motionGrid(project, filteredVideos(project, selected), selected)}`;
}
function motionGrid(project, videos, label) {
  if (!videos.length) return `<p class="empty">${label ? 'No videos labeled ' + esc(label) + ' yet.' : 'No videos yet.'}</p>`;
  return `<div class="gallery-grid motion-grid" data-project="${esc(project.id)}"
    data-video-filter="${esc(label)}">${videos.map((block,i)=>{
    const {id,caption,asset} = block;
    const name = caption || asset.name;
    return `<button type="button" class="gallery-item" data-brand="${esc(id)}" aria-haspopup="dialog"
        aria-label="Play ${esc(name)}" style="--order:${i%3}">
      <div class="motion-poster" ${asset.thumbnail ? `style="--still:url('${esc(asset.thumbnail)}')"` : ''}>${videoPoster(asset)}</div>
      <span>${workIcon('motion')}${esc(name)}<small>${asset.duration?videoDuration(asset.duration):''}</small></span>
      <span class="video-label">${esc(videoLabel(block))}</span>
    </button>`;
  }).join('')}</div>`;
}
function galleryGrid(project, filterId, path='project/'+encodeURIComponent(project.id)) {
  if (project.media === 'video') return videoCollection(project, filterId, path);
  const images = galleryItems(project);
  if (!images.length) {
    if (workCategory(project.category) === 'brand') {
      return '<div class="brand-gallery-empty">' + sectionIcon('brand') + '<p>No brand designs yet.</p></div>';
    }
    return '<p class="empty">No designs yet.</p>';
  }
  return `<div class="gallery-grid" data-project="${esc(project.id)}">${images.map((block, i) => {
    const {asset,caption} = block;
    const name = caption || asset.name;
    const src = assetSource(asset);
    const count = brandImages(block).length;
    return `<a class="gallery-item" data-brand="${esc(block.id)}" href="${linkTo(brandPath(project,block))}"
        aria-label="${esc(name)}" style="--order:${i%4}">
      <img src="${esc(asset.thumbnail || src)}" alt="${esc(asset.alt || name)}"
        width="720" height="900" loading="${i<4?'eager':'lazy'}" decoding="async">
      <span>${esc(name)}<small class="brand-count" aria-hidden="true">
        ${workIcon('copy')}${count}</small></span>
    </a>`;
  }).join('')}</div>`;
}
function galleryPage(project, filterId) {
  return `<main id="content" class="shell folder-page work-page gallery-page">
    <a class="back" href="${linkTo('work')}">${workIcon('back')} Portfolio</a>
    <header class="gallery-heading">
      <h1>${esc(project.title || project.category)}${sectionIcon(workCategory(project.category))}</h1>
      <span>${workIcon('all')}${galleryCount(project)}</span>
    </header>
    ${project.subtitle ? '<p class="gallery-intro">'+esc(project.subtitle)+'</p>' : ''}
    ${galleryGrid(project, filterId)}
    ${project.blocks.filter(b=>b.type!==(project.media || 'image')).map(renderBlock).join('')}
  </main>`;
}

function brandPage(project, block) {
  const brands = galleryItems(project);
  const index = brands.indexOf(block);
  const name = block.caption || block.asset.name;
  const designs = brandImages(block);
  const columns = designs.length === 4 || designs.length >= 7 ? 4 : Math.min(3, designs.length);
  const number = n => String(n).padStart(2,'0');
  function neighbor(direction) {
    const target = brands[(index + direction + brands.length) % brands.length];
    const label = (direction < 0 ? 'Previous brand, ' : 'Next brand, ') + (target.caption || target.asset.name);
    return `<a href="${linkTo(brandPath(project,target))}" title="${esc(label)}" aria-label="${esc(label)}">${workIcon('back')}</a>`;
  }
  return `<main id="content" class="shell folder-page work-page gallery-page brand-page">
    <div class="brand-nav">
      <a class="back" href="${linkTo('project/'+encodeURIComponent(project.id))}">${workIcon('back')}${esc(project.title || project.category)}</a>
      ${brands.length > 1 ? `<nav aria-label="Browse brands">
        ${neighbor(-1)}<span>${number(index+1)} / ${number(brands.length)}</span>${neighbor(1)}
      </nav>` : ''}
    </div>
    <header class="gallery-heading">
      <h1>${esc(name)}${sectionIcon(workCategory(project.category))}</h1>
      <span>${workIcon('all')}${designs.length} ${designs.length===1?'design':'designs'}</span>
    </header>
    <div class="gallery-grid brand-grid" data-project="${esc(project.id)}" style="--columns:${columns}">
      ${designs.map((asset,i)=>`<button type="button" class="gallery-item" aria-haspopup="dialog"
          data-brand="${esc(block.id)}" data-design="${i}" style="--order:${i%columns}"
          aria-label="View ${esc(name)} design ${i+1}">
        <img src="${esc(assetSource(asset))}" alt="${esc(asset.alt || name+' design '+(i+1))}"
          width="720" height="900" loading="${i<columns?'eager':'lazy'}" decoding="async">
      </button>`).join('')}
    </div>
  </main>`;
}

function openArtwork(item, project) {
  const brand = project.blocks.find(b => b.id === item.dataset.brand);
  openViewer(item, brandImages(brand), brand.caption || brand.asset.name, Number(item.dataset.design));
}
function openMotion(item, project) {
  const videos = filteredVideos(project, item.closest('.motion-grid').dataset.videoFilter);
  openViewer(item, videos, '', videos.findIndex(b => b.id === item.dataset.brand), true);
}
function openViewer(item, items, name, index, motion=false) {
  const kind = motion ? 'video' : 'design';
  const dialog = document.createElement('dialog');
  dialog.className = motion ? 'art-viewer motion-viewer' : 'art-viewer';
  dialog.setAttribute('aria-labelledby','art-brand');
  dialog.innerHTML = `
    <div class="art-toolbar">
      <div aria-live="polite" aria-atomic="true"><h2 id="art-brand"></h2><span class="art-number"></span></div>
      <button aria-label="Close gallery" class="art-close" autofocus>
        ${icon('close')}
      </button>
    </div>
    <div class="art-stage"></div>
    <div class="art-strip" role="group" aria-label="Select design">
      ${motion ? '' : items.map((asset,i) => `<button type="button" aria-label="${esc(name)} design ${i+1}">
        <img src="${esc(asset.thumbnail || assetSource(asset))}" alt="">
      </button>`).join('')}
    </div>
    <button class="art-prev" aria-label="Previous ${kind}">${workIcon('back')}</button>
    <button class="art-next" aria-label="Next ${kind}">${workIcon('back')}</button>`;
  const stage = dialog.querySelector('.art-stage');
  const player = motion ? document.createElement('video') : null;
  if (player) {
    player.controls = true;
    player.playsInline = true;
    stage.append(player);
    player.onerror = () => announce('This video could not be played.');
  }
  const previous = dialog.querySelector('.art-prev');
  const next = dialog.querySelector('.art-next');
  const strip = dialog.querySelector('.art-strip');
  const thumbs = [...strip.querySelectorAll('button')];
  dialog.querySelector('#art-brand').textContent = name;
  thumbs.forEach((button,i) => { button.onclick = () => show(i - index); });
  const pad = n => String(n).padStart(2,'0');
  function show(delta) {
    index = (index + delta + items.length) % items.length;
    const current = items[index];
    dialog.querySelector('.art-number').textContent = pad(index+1)+' / '+pad(items.length);
    if (player) {
      const title = current.caption || current.asset.name;
      dialog.querySelector('#art-brand').textContent = title;
      player.setAttribute('aria-label', title);
      player.poster = current.asset.thumbnail || '';
      player.src = assetSource(current.asset);
      player.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
      return;
    }
    thumbs.forEach((button,i) => button.setAttribute('aria-pressed', i===index));
    const active = thumbs[index];
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
    // Keep the preview visible until the full-resolution file is ready.
    const preview = active.querySelector('img').cloneNode();
    preview.alt = current.alt || name+' design '+(index+1);
    preview.draggable = false;
    stage.replaceChildren(preview);
    const full = new Image();
    full.alt = preview.alt;
    full.draggable = false;
    full.onload = () => preview.replaceWith(full);
    full.src = assetSource(current);
  }
  dialog.querySelector('.art-close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog || e.target === stage) dialog.close(); };
  dialog.onclose = () => {
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    dialog.remove();
  };
  previous.hidden = next.hidden = items.length < 2;
  strip.hidden = motion || items.length < 2;
  if (items.length > 1) {
    previous.onclick = () => show(-1);
    next.onclick = () => show(1);
    dialog.onkeydown = e => {
      if (e.target === player || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      show(e.key === 'ArrowLeft' ? -1 : 1);
    };
  }
  if (!motion && items.length > 1) {
    let start;
    stage.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
    stage.ontouchend = e => {
      if (!start || e.touches.length) return;
      const x = e.changedTouches[0].clientX - start.clientX;
      const y = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(x) > Math.max(40, Math.abs(y)*1.4)) show(x < 0 ? 1 : -1);
    };
  }
  item.closest('main').append(dialog);
  dialog.showModal();
  show(0);
}

function galleryEditor(project) {
  const motion = project.media === 'video';
  const cards = project.blocks.map((block,i)=>{
    if (motion) {
      const title = block.caption || block.asset?.name || 'Add video';
      const label = '<span class="video-label">'+esc(videoLabel(block))+'</span>';
      return editPart('block/'+block.id, title, (block.asset ? videoPoster(block.asset) : '')+label);
    }
    const src = block.asset?.thumbnail || (block.asset && assetSource(block.asset));
    const name = block.caption || block.asset?.name || 'Add image';
    const image = src ? '<img loading="lazy" src="'+esc(src)+'" alt="">' : '';
    return editPart('block/'+block.id, name+' · '+brandImages(block).length+'/'+maxBrandImages, image);
  });
  return editPart('details','Project details','<span class="mini-title">'+esc(project.title)+'</span>')+
    '<div class="add-blocks"><button data-add="'+(motion?'video':'image')+'">'+icon('plus')+(motion?' Add video':' Add brand')+'</button></div>'+
    '<div class="gallery-editor">'+cards.join('')+'</div>';
}

function brandInspector(block) {
  const remaining = brandSlots(block);
  const rows = (block.related || []).map((asset,i) => `<div class="brand-extra">
    <img src="${esc(asset.thumbnail || assetSource(asset))}" alt="${esc(asset.alt || asset.name)}">
    <div>
      <button data-brand-cover="${i}">Set as cover</button>
      <button data-brand-delete="${i}" aria-label="Remove design ${i+2}">Remove</button>
    </div>
  </div>`);
  return field('Brand name','caption',block.caption) +
    (block.asset ? '<img class="brand-preview" src="'+esc(block.asset.thumbnail || assetSource(block.asset))+'" alt="Current cover">' +
      uploadControl('Replace cover','block','image/*') : '') +
    `<div class="brand-files">
      <h3>${brandImages(block).length} / ${maxBrandImages} images</h3>
      <p>${!block.asset ? 'The first image becomes the cover.' : remaining ? 'Includes the cover.' : 'Remove an image to add another.'}</p>
      ${remaining ? `<label class="upload">${icon('plus')} Add images (up to ${remaining})<input type="file" data-upload="related" accept="image/*" multiple></label>` : ''}
      ${rows.join('')}
    </div>`;
}

// Uploaded videos have no generated poster yet. Read the duration from their metadata.
document.addEventListener('loadedmetadata', event => {
  const video = event.target;
  const duration = video.closest('.motion-grid .gallery-item')?.querySelector('small');
  if (duration && Number.isFinite(video.duration)) duration.textContent = videoDuration(video.duration);
}, true);
