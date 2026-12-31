const onLocalServer = false;
const onOwnerPage = onLocalServer && /^\/owner\/?$/.test(location.pathname);
let ownerSession = null;
let legacyDraft = null;
const setupKeyInLink = onOwnerPage && location.hash.startsWith('#setup=')
  ? new URLSearchParams(location.hash.slice(1)).get('setup')
  : '';
if (setupKeyInLink) history.replaceState(history.state, '', location.pathname + location.search);

async function portfolioRequest(path, {body, file} = {}) {
  const isPost = body !== undefined || file !== undefined;
  const options = {cache:'no-store', credentials:'same-origin'};
  if (isPost) {
    options.method = 'POST';
    options.headers = {'Content-Type': file ? 'application/octet-stream' : 'application/json'};
    options.body = file || JSON.stringify(body);
  }
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || 'The local server could not complete the request.');
    error.status = response.status;
    throw error;
  }
  return result;
}

async function saveServerDraft(snapshot, expectedRevision, publish) {
  const usedIds = new Set();
  visitAssets(snapshot, id => usedIds.add(id));
  for (const [id, file] of stagedFiles) {
    if (usedIds.has(id)) await portfolioRequest('/api/owner/upload/' + id, {file});
  }
  const result = await portfolioRequest('/api/owner/save', {
    body:{draft:snapshot, revision:expectedRevision, publish}
  });
  for (const id of usedIds) {
    if (!stagedFiles.has(id)) continue;
    URL.revokeObjectURL(assetURLs.get(id));
    assetURLs.delete(id);
    stagedFiles.delete(id);
  }
  return result.revision;
}

function authPanel() {
  const setup = ownerSession?.setup;
  document.title = setup ? 'Set up owner account' : 'Owner sign in';
  if (!ownerSession) {
    return '<main id="content" class="owner-entry shell"><section class="owner-card">' +
      '<a class="back" href="/#home">← Public view</a><h1>Owner dashboard</h1>' +
      '<p>The local dashboard service is unavailable.</p><a class="button" href="/owner">Try again</a></section></main>';
  }
  return `<main id="content" class="owner-entry shell">
    <section class="owner-card" aria-labelledby="owner-title">
      <a class="back" href="/#home">${icon('back')} Public view</a>
      <div class="owner-lockup"><div>
        <p class="kicker">Thet Aung Cho · Portfolio</p>
        <h1 id="owner-title">${setup ? 'Set up owner access' : 'Owner sign in'}</h1>
      </div></div>
      <p>${setup ? 'Create the account you will use to edit this portfolio on your Mac.' : 'Sign in to edit content and publish updates to the local portfolio.'}</p>
      <form class="owner-form" id="owner-credentials" autocomplete="on">
        ${setup ? `<label>Local setup key<input name="key" type="password" value="${esc(setupKeyInLink)}" autocomplete="off" required></label>` : ''}
        <label>Email<input type="email" name="email" placeholder="you@example.com" autocomplete="username" maxlength="254" required></label>
        <label>${setup ? 'New password' : 'Password'}<input type="password" name="password" autocomplete="${setup ? 'new-password' : 'current-password'}" maxlength="256" ${setup ? 'minlength="15" aria-describedby="password-help"' : ''} required></label>
        ${setup ? '<small id="password-help">Use at least 15 characters.</small>' : ''}
        <p class="owner-error" role="alert"></p>
        <button class="light-btn owner-continue" type="submit">${setup ? 'Create owner account' : 'Sign in'} ${icon('arrow')}</button>
      </form>
      ${setup && !setupKeyInLink ? '<p class="owner-setup-help">Find the setup key in <code>portfolio-local-data/Owner Setup Key.txt</code> beside the launcher.</p>' : ''}
    </section>
  </main>`;
}

document.addEventListener('submit', async event => {
  if (event.target.id !== 'owner-credentials') return;
  event.preventDefault();
  const form = event.target;
  const submit = form.querySelector('button');
  const message = form.querySelector('[role="alert"]');
  submit.disabled = true;
  message.textContent = '';
  try {
    const data = Object.fromEntries(new FormData(form));
    await portfolioRequest('/api/owner/' + (ownerSession.setup ? 'setup' : 'login'), {body:data});
    location.replace('/owner');
  } catch (error) {
    message.textContent = error.message;
    submit.disabled = false;
  }
});

async function importBrowserDraft() {
  if (!legacyDraft || !await confirmAction('Import browser draft?', 'This loads the old browser draft into the editor. Use Save draft to keep it on this Mac.', 'Import draft')) return;
  try {
    const mediaIds = new Set();
    visitAssets(legacyDraft, id => mediaIds.add(id));
    const files = new Map();
    for (const id of mediaIds) {
      const file = await new Promise((resolve, reject) => {
        const request = database.transaction('media').objectStore('media').get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      if (!file) throw new Error('A file from the browser draft is missing.');
      files.set(id, file);
    }
    for (const [id, file] of files) {
      if (assetURLs.has(id)) URL.revokeObjectURL(assetURLs.get(id));
      stagedFiles.set(id, file);
      assetURLs.set(id, URL.createObjectURL(file));
    }
    draft = clone(legacyDraft);
    changed();
    refreshEditor();
    announce('Browser draft loaded. Save draft to keep it on this Mac.');
  } catch (error) {
    announce(error.message);
  }
}
