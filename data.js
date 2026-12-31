/* Portfolio defaults and local browser storage. */
const maxBrandImages = 8;
const workCategories = {
  social: 'Social Media Design',
  brand: 'LOGO And Brand Identity',
  video: 'Video',
  cube: '3D'
};
const videoLabels = ['Motion Graphic', 'Reel', 'Animation', '3D'];
const brandDesigns = {
  "mr-chef": [
    "Fried snacks on orange trays",
    "Four bowls from the Korean menu",
    "Fried rice presented on a sizzling platter",
    "Four recommended rice dishes on orange",
    "Mr.Chef canvas tote bag mockup",
    "Stacked Mr.Chef mugs with orange logos",
    "Orange and black Mr.Chef tumbler mockup"
  ],
  "cafe-amazon": [
    "Three friends sharing iced drinks",
    "Pink and red yogurt drinks",
    "Iced green tea above a sunlit tea field",
    "Iced mocha with a red parrot mascot",
    "Lime tea at the beach",
    "Strawberry drink against a bright yellow background",
    "Thadingyut greeting with a parrot and fireworks"
  ],
  "nagar-pyan": [
    "Milk tea stirred in a yellow mug",
    "Tea by a sunlit window",
    "Earl Grey tea with citrus slices on yellow",
    "Three generations sharing tea at home",
    "Iced milk tea in a yellow mug",
    "Green tea pouring into a turquoise cup",
    "Lemon tea and flowers on a sunlit table"
  ],
  "aurelune": [
    "Coffee in the Myanmar highlands",
    "Thadingyut lanterns and coffee",
    "Coffee swirling in a cup against black",
    "Fresh red coffee cherries falling into a woven basket",
    "Coffee grower in the Myanmar highlands",
    "A glass of Americano on a table with coffee beans",
    "Illustrated guide to coffee varieties in a divided cup"
  ],
  "gusto": [
    "A stack of cookies",
    "Pink dry cake with a heart-shaped center",
    "Two dry cake packages against golden yellow",
    "Pastry chef presenting a tray of Gusto cakes",
    "Golden cookies floating on an orange backdrop",
    "Three friends sharing dry cakes",
    "Cookies stacked on a box beside coffee at sunset"
  ],
  "sein": [
    "Fried shrimp dipped in chili sauce",
    "A shrimp splashing into chili sauce",
    "Steamed dumplings and chili sauce on a red tablecloth",
    "Chili sauce containers floating over green",
    "Family dining together with Sein chili sauce",
    "Two sizes of chili sauce by a sunlit window",
    "Diwali greeting with a glowing oil lamp"
  ],
  "shwe": [
    "Grilled skewers and sauce",
    "A chilled drink among green fruit",
    "Dumpling held above a bowl of sauce",
    "Grilling skewers at a night market",
    "Two sauce pouches surrounded by fresh chilies",
    "A green drink beside a bowl of shrimp soup",
    "Steaming dumplings under red lanterns"
  ],
  "beko": [
    "Electric hand mixer and baking ingredients",
    "Front-loading washing machine",
    "A family relaxing beneath a wall-mounted air conditioner",
    "Toaster with breakfast on a kitchen counter",
    "Black refrigerator in a blue kitchen",
    "Roast chicken coming out of a built-in oven",
    "Child with a laundry basket by a washing machine"
  ],
  "prato": [
    "A polar bear sitting in a chest freezer",
    "Induction cooktop with a glowing ring",
    "Water dispensers framed by greenery and a circular mirror",
    "Family preparing food beneath a wall-mounted hood",
    "Glass-door display refrigerators on ice",
    "Chest freezer surrounded by a selection of food",
    "Water dispenser overlooking a blue lake"
  ],
  "ginnie-myanmar": [
    "A split green and blue product composition",
    "Portrait with the body wash range",
    "Hands holding body wash bottles and a flower on gold",
    "Woman with a yellow body wash bottle beside a bathtub",
    "Body wash collection in a flower meadow",
    "Shopper in red holding a bottle of body wash",
    "Spa portrait with a white towel and ingredient bubbles"
  ],
  "n-skin-aesthetic": [
    "Gold lifting and laser treatment poster",
    "Volnewmer portrait against red",
    "Smiling portrait on a light cream background",
    "Portrait with silver stars and skin care lettering",
    "Skin care portrait looking back over one shoulder",
    "Festival greeting with glowing candles",
    "Thadingyut portrait with a lantern"
  ],
  "kerismas": [
    "Patterned textiles on a wall",
    "Colorful fabric collection",
    "Rolled batik fabrics on cream display stands",
    "Folded fabric in a wicker basket beside a vase",
    "Patterned textile displayed on a marble bench",
    "Mobile post mockup showing the KerisMas fabric display",
    "Printed campaign mockup with three KerisMas textile posters"
  ]
};
const socialGallery = {
  id: 'social-media-design', layout: 'gallery', title: workCategories.social,
  category: workCategories.social, subtitle: '', year: '', cover: null,
  blocks: [
    ['mr-chef.png', 'Mr.Chef', 'Army stew with shrimp, noodles and cheese'],
    ['cafe-amazon.png', 'Cafe Amazon', 'An iced coffee held up to the camera'],
    ['nagar-pyan.png', 'Nagar Pyan', 'Jasmine tea at sunrise in the tea fields'],
    ['aurelune.png', 'Aurelune', 'Three coffee beans showing light, medium and dark roasts'],
    ['gusto.jpg', 'Gusto', 'Three dry cake flavors floating above the clouds'],
    ['sein.png', 'Sein', 'A bottle of chili sauce nestled in red peppers'],
    ['shwe.png', 'Shwe', 'A chili sauce pouch surrounded by a swirl of sauce'],
    ['beko.png', 'Beko', 'Freestanding cooker and oven with a selection of dishes'],
    ['prato.png', 'Prato', 'A kitchen hood above a steaming pan of shrimp'],
    ['ginnie-myanmar.jpg', 'Ginnie Myanmar', 'Body wash ingredients in bubbles beside a woman'],
    ['n-skin-aesthetic.png', 'N Skin Aesthetic', 'Skincare campaign with a portrait on a cream background'],
    ['kerismas.png', 'KerisMas', 'Blue and orange patterned fabrics against a wall of greenery']
  ].map(([file, caption, alt]) => {
    const id = file.split('.')[0];
    const related = brandDesigns[id].map((description, index) => {
      const name = id + '-' + (index + 2);
      const path = 'assets/social/sets/' + name;
      return {name:name+'.webp', alt:description, src:path+'.webp', thumbnail:path+'-thumb.webp'};
    });
    return {id, type:'image', caption, related, asset: {
      name: file, alt, src: 'assets/social/' + file, thumbnail: 'assets/social/' + id + '.webp'
    }};
  })
};

function motionBlock([id, caption, duration]) {
  const path = 'assets/motion/' + id;
  return {id, caption, type:'video', videoLabel:videoLabels[0], asset:{
    name:id+'.mp4', src:path+'.mp4', thumbnail:path+'.jpg', duration
  }};
}
const additionalMotion = [
  ['cafe-amazon-baby-zon-zon', 'Cafe Amazon · Baby Zon Zon', 14],
  ['cafe-amazon-09-09', 'Cafe Amazon · Matcha', 12],
  ['cafe-amazon-10-16', 'Cafe Amazon · Pixel Run', 20],
  ['delous', 'Delous', 10],
  ['ginnie-myanmar', 'Ginnie Myanmar', 17],
  ['prato', 'Prato', 25],
  ['shwe-11-09', 'Shwe · Lime Drink', 15],
  ['shwe-04-06', 'Shwe · Thingyan', 10],
  ['shwe-08-07', 'Shwe · Product Range', 22],
  ['suzuki-06-04', 'Suzuki · Ertiga', 27],
  ['suzuki-12-02', 'Suzuki · Family Trips', 20],
  ['cafe-amazon-10-04', 'Cafe Amazon · Zon Zon & Friends', 31]
].map(motionBlock);
const motionGallery = {
  id:'motion-graphic', layout:'gallery', media:'video', title:workCategories.video,
  category:workCategories.video, subtitle:'', year:'', cover:null,
  blocks:[
    ['suzuki','Suzuki',25],
    ['gusto','Gusto',12],
    ['cafe-amazon','Cafe Amazon',17],
    ['beko','Beko',12],
    ['mingalar-cinemas','Mingalar Cinemas',15],
    ['sein','Sein',18]
  ].map(motionBlock).concat(additionalMotion)
};
const brandIdentityGallery = {
  id: 'logo-and-brand-identity', layout: 'gallery', title: workCategories.brand,
  category: workCategories.brand, subtitle: '', year: '', cover: null, blocks: []
};
const samplePortfolio = {
  profile: {
    siteName: 'Thet Aung Cho', name: 'Thet Aung Cho', role: 'Creative Graphic Designer', location: 'Yangon, Myanmar',
    headline: 'Creative Designer', availability: 'Available for select projects',
    intro: 'An independent graphic designer shaping identities, printed matter, and things that move.',
    about: 'Creative Graphic Designer with 2 years of experience at Pixellion. Passionate about social media design, motion graphics, and continuous learning.',
    email: 'chochoac408@gmail.com', phone: '09-964635883', cv: null,
    linkedin: 'https://www.linkedin.com/in/thet-aung-cho-7b9a8b280/',
    youtube: 'https://youtube.com/@pencileverse?si=eaSIjbDN5dqTt2QC',
    tiktok: 'https://www.tiktok.com/@thet.aung.cho._.9?is_from_webapp=1&sender_device=pc',
    cvPosition: 'Junior Graphic Designer',
    cvEmployer: 'Pixellion',
    cvDuration: '2 Years',
    cvRevision: 2,
    cvDuties: '',
    cvSoftware: 'Adobe Photoshop — 75%\nAdobe Illustrator — 50%\nAdobe After Effects — 50%\nBlender — 30%',
    cvEducation: 'Chemistry Major, First Year — Dagon University',
    cvSkills: 'Creative Thinking\nVisual Communication\nAttention to Detail\nTeamwork\nAdaptability',
    cvLanguages: 'Burmese — Native\nEnglish — Intermediate'
  },
  projects: [
    socialGallery,
    brandIdentityGallery,
    motionGallery,
    {
      id: 'phase-shift', title: 'Phase Shift', category: workCategories.cube, year: '2025',
      subtitle: 'An optical title study built around a single repeating curve.',
      client: 'Self-initiated concept', role: 'Motion design & visual direction',
      brief: 'Develop a looping title sequence for an experimental moving-image programme.',
      approach: 'I started with a single curved form and explored what happens when its rhythm, colour, and scale change over time.',
      outcome: 'A family of title frames and a short loop that share the same optical language.',
      cover: {src: 'assets/phase-shift.jpg', name: 'Phase Shift title artwork'},
      blocks: [{id:'phase-loop',type:'video',caption:'Motion study — looping title frame',asset:{src:'assets/phase-loop.webm',name:'Phase Shift motion study.webm'}}]
    }
  ]
};

const clone = value => structuredClone(value);
const newId = () => crypto.randomUUID();
const assetURLs = new Map();
const stagedFiles = new Map();
let database;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('kiri-design-portfolio', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('portfolio');
      request.result.createObjectStore('media');
    };
    request.onsuccess = () => { database = request.result; resolve(); };
    request.onerror = () => reject(request.error);
  });
}
// Apply the shorter CV to saved copies without replacing custom dashboard edits.
function updateCVText(profile) {
  const previous = {
    about: 'Creative and detail-oriented graphic designer with two years of professional experience as a Junior Designer at Pixellion. Passionate about social media design and motion graphics. Eager to explore new creative ideas, develop professional skills, and deliver visually engaging designs.',
    cvDuties: [
      'Developed creative visual designs for digital platforms and marketing materials.',
      'Collaborated with creative team members to develop design concepts.',
      'Created and refined graphic assets using Adobe Photoshop and After Effects.',
      'Adapted designs based on feedback and project requirements.',
      'Supported the development of visually consistent brand communications.'
    ].join('\n'),
    cvSkills: 'Creative Thinking\nVisual Communication\nAttention to Detail\nTeamwork and Collaboration\nAdaptability\nWillingness to Learn'
  };
  for (const key of Object.keys(previous)) {
    if (profile[key] === previous[key]) profile[key] = samplePortfolio.profile[key];
  }
  profile.cvRevision = samplePortfolio.profile.cvRevision;
}
// Keep edited projects intact when replacing the original sample in existing browsers.
const originalMotion = {
  id: 'soft-matter', title: 'Soft Matter', category: videoLabels[0], year: '2025',
  subtitle: 'Art direction and cover design for an independent design journal.',
  client: 'Self-initiated concept', role: 'Editorial design & art direction',
  brief: 'Create the first issue of a journal about materials and the people who shape them.',
  approach: 'The cover uses generous type and a warm palette. Inside, a flexible grid gives interviews, photographs, and material studies their own pace.',
  outcome: 'An editorial direction that can carry a quiet photo essay and a dense interview in the same publication.',
  cover: {src: 'assets/soft-matter.jpg', name: 'Soft Matter publication design'}, blocks: []
};
const originalSocial = {
    id: 'signal-assembly', title: 'Signal Assembly', category: workCategories.social, year: '2026',
    subtitle: 'A visual identity for an independent electronic music festival.',
    client: 'Self-initiated concept', role: 'Art direction & brand identity',
    brief: 'Build a recognisable identity for a small electronic music festival, from a record sleeve to a poster seen across the street.',
    approach: 'I paired a tight typographic grid with a signal motif that could stretch and repeat. Cobalt and acid green keep the system legible as it moves between formats.',
    outcome: 'A two-colour identity that carries one visual rhythm from the main festival artwork into the supporting print pieces.',
    cover: {src: 'assets/signal-assembly.jpg', name: 'Festival sleeve and artwork'}, blocks: []
  };
function installGallery(content, original, gallery) {
  const index = content.projects.findIndex(p => p.id === original.id);
  if (index >= 0 && JSON.stringify(content.projects[index]) === JSON.stringify(original)) {
    content.projects[index] = clone(gallery);
  } else if (!content.projects.some(p => p.id === gallery.id)) {
    content.projects.splice(gallery === motionGallery ? 1 : 0, 0, clone(gallery));
  }
}
// Add the five new images once, retaining each saved cover, order and owner upload.
function expandBrandSets(content) {
  const gallery = content.projects.find(project => project.id === socialGallery.id);
  for (const block of gallery?.blocks || []) {
    const original = socialGallery.blocks.find(item => item.id === block.id);
    if (!original || block.type !== 'image' || !block.asset) continue;
    const current = [block.asset, ...(block.related || [])];
    if (current.length >= maxBrandImages) continue;
    const additions = original.related.slice(2).filter(asset =>
      !current.some(existing => existing.src === asset.src)
    ).slice(0, maxBrandImages - current.length);
    block.related = [...(block.related || []), ...clone(additions)];
  }
}
function loadRecord() {
  return new Promise((resolve, reject) => {
    const tx = database.transaction('portfolio', 'readwrite');
    const store = tx.objectStore('portfolio');
    const request = store.get('state');
    request.onsuccess = () => {
      const record = request.result;
      if (!record) return;
      const profiles = [record.draft.profile, record.published.profile];
      const legacy = profiles.filter(profile => !Object.hasOwn(profile, 'siteName'));
      const needsCV = profiles.filter(profile => !Object.hasOwn(profile, 'cvPosition'));
      const needsText = profiles.filter(profile => !profile.cvRevision && !needsCV.includes(profile));
      const contactFields = ['phone', 'linkedin'];
      const needsContact = profiles.filter(profile => contactFields.some(key => !Object.hasOwn(profile, key)));
      if (record.motionExpanded && record.motionInstalled && record.brandSetsExpanded && record.brandSetsInstalled && record.galleryInstalled && !legacy.length && record.categoriesUpdated && !needsCV.length && !needsText.length && !needsContact.length) return;
      for (const profile of needsContact) {
        for (const key of contactFields) {
          if (!Object.hasOwn(profile, key)) profile[key] = samplePortfolio.profile[key];
        }
      }
      needsText.forEach(updateCVText);
      for (const profile of needsCV) {
        const defaults = samplePortfolio.profile;
        for (const key of Object.keys(defaults)) {
          if (key.startsWith('cv') && !Object.hasOwn(profile,key)) profile[key] = defaults[key];
        }
        profile.email = defaults.email;
        if (profile.role === 'Senior Graphic Designer') profile.role = defaults.role;
        if (profile.about === 'My work moves between brand identity, editorial design, and motion. I’m drawn to bold type, tactile details, and visual systems with a little room to play.') profile.about = defaults.about;
      }
      // Rename the three original disciplines once, leaving custom labels and dates intact.
      if (!record.categoriesUpdated) {
        const renamed = new Map([
          ['Identity', workCategories.social],
          ['Editorial', videoLabels[0]],
          ['Motion', workCategories.cube]
        ]);
        for (const project of [...record.draft.projects, ...record.published.projects]) {
          const label = renamed.get(project.category.trim());
          if (label) project.category = label;
        }
        record.categoriesUpdated = true;
      }
      for (const profile of legacy) {
        profile.siteName = samplePortfolio.profile.siteName;
        if (profile.name === 'Kiri Aye') profile.name = samplePortfolio.profile.name;
      }
      if (!record.galleryInstalled) {
        installGallery(record.draft, originalSocial, socialGallery);
        installGallery(record.published, originalSocial, socialGallery);
        record.galleryInstalled = true;
      }
      if (!record.brandSetsInstalled) {
        for (const content of [record.draft, record.published]) {
          const gallery = content.projects.find(project => project.id === socialGallery.id);
          for (const block of gallery?.blocks || []) {
            const original = socialGallery.blocks.find(item => item.id === block.id);
            if (original && !block.related && original.caption === block.caption && original.asset.src === block.asset?.src) {
              block.related = clone(original.related);
            }
          }
        }
        record.brandSetsInstalled = true;
      }
      if (!record.brandSetsExpanded) {
        expandBrandSets(record.draft);
        expandBrandSets(record.published);
        record.brandSetsExpanded = true;
      }
      if (!record.motionInstalled) {
        installGallery(record.draft, originalMotion, motionGallery);
        installGallery(record.published, originalMotion, motionGallery);
        record.motionInstalled = true;
      }
      if (!record.motionExpanded) {
        for (const content of [record.draft, record.published]) {
          const gallery = content.projects.find(project => project.id === motionGallery.id);
          if (!gallery) continue;
          const additions = additionalMotion.filter(video => !gallery.blocks.some(block =>
            block.id === video.id || block.asset?.src === video.asset.src
          ));
          gallery.blocks.push(...clone(additions));
        }
        record.motionExpanded = true;
      }
      record.revision += 1;
      store.put(record, 'state');
    };
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error || new Error('Could not read the saved portfolio.'));
  });
}
function visitAssets(content, visitor) {
  const visit = asset => { if (asset?.id) visitor(asset.id); };
  visit(content.profile.cv);
  for (const project of content.projects) {
    visit(project.cover);
    for (const block of project.blocks) {
      visit(block.asset);
      block.related?.forEach(visit);
    }
  }
}
function stageFile(file) {
  const id = newId();
  stagedFiles.set(id, file);
  assetURLs.set(id, URL.createObjectURL(file));
  return {id, name: file.name};
}
function assetSource(asset) {
  if (!asset) return '';
  if (asset.src) return asset.src;
  if (!asset.id) return '';
  const mediaPath = onOwnerPage ? '/api/owner/media/' : '/media/';
  return assetURLs.get(asset.id) || (onLocalServer ? mediaPath + encodeURIComponent(asset.id) : '');
}
