const form = document.querySelector('#story-form');
const ideaInput = document.querySelector('#idea');
const charCount = document.querySelector('#char-count');
const generateButton = document.querySelector('#generate-button');
const buttonLabel = document.querySelector('#button-label');
const resultTitle = document.querySelector('#result-title');
const resultContent = document.querySelector('#result-content');
const resultActions = document.querySelector('#result-actions');
const toast = document.querySelector('#toast');
let currentScript = '';
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

ideaInput.addEventListener('input', () => {
  charCount.textContent = `${ideaInput.value.length.toLocaleString('fr-FR')} / 2 000`;
});

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    ideaInput.value = chip.dataset.idea;
    ideaInput.dispatchEvent(new Event('input'));
    ideaInput.focus();
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  generateButton.disabled = true;
  buttonLabel.textContent = 'On imagine ton histoire…';
  resultTitle.textContent = 'La magie est en marche…';
  resultContent.innerHTML = '<div class="empty-state"><div class="empty-illustration" aria-hidden="true"><div class="film-frame"><b>✦</b></div></div><h3>On prépare le storyboard&nbsp;!</h3><p>Quelques instants et ton histoire sera prête.</p></div>';
  resultActions.hidden = true;

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idea: ideaInput.value.trim(),
        style: document.querySelector('#style').value,
        duration: Number(document.querySelector('#duration').value),
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'La génération a échoué. Réessaie.');

    currentScript = data.script;
    resultTitle.textContent = 'Ton scénario est prêt !';
    const script = document.createElement('div');
    script.className = 'script-text';
    script.textContent = currentScript;
    resultContent.replaceChildren(script);
    resultActions.hidden = false;
  } catch (error) {
    resultTitle.textContent = 'Oups, petit contretemps';
    const message = document.createElement('p');
    message.className = 'script-text';
    message.textContent = error.message || 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
    resultContent.replaceChildren(message);
    showToast('La génération n’a pas abouti.');
  } finally {
    generateButton.disabled = false;
    buttonLabel.textContent = 'Inventer mon dessin animé';
  }
});

document.querySelector('#copy-button').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentScript);
    showToast('Scénario copié !');
  } catch {
    showToast('La copie n’est pas disponible sur cet appareil.');
  }
});

document.querySelector('#download-button').addEventListener('click', () => {
  const blob = new Blob([currentScript], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'mon-dessin-anime-akili-toon.txt';
  link.click();
  URL.revokeObjectURL(url);
});

let installPrompt;
const installButton = document.querySelector('#install-button');
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));
}
