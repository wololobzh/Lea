const form = document.getElementById('callback-form');
const status = document.getElementById('callback-status');
if (form && status) {
  if (new URLSearchParams(location.search).get('rappel') === 'ok') {
    status.textContent = 'Votre demande a bien été transmise au cabinet.';
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button');
    submit.disabled = true;
    status.textContent = 'Envoi en cours…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.error || 'L’envoi a échoué. Vérifiez le numéro ou appelez le cabinet.');
      }
      form.reset();
      status.textContent = 'Votre demande a bien été transmise au cabinet.';
    } catch (error) {
      status.textContent = error instanceof TypeError ? 'Connexion interrompue. Réessayez ou appelez le cabinet.' : error.message;
    } finally { submit.disabled = false; }
  });
}
