const script = document.querySelector('#script');
const check = document.querySelector('#check');
const result = document.querySelector('#result');
script.textContent = 'Browser script started.';
check.disabled = false;

async function within(promise, label) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(label + ' timed out')), 23000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

check.addEventListener('click', async () => {
  check.disabled = true;
  result.textContent = 'Loading Forge bridge…';
  let stage = 'Bridge module';
  try {
    const {invoke} = await within(import('@forge/bridge'),stage);
    result.textContent = 'Forge bridge module loaded. Checking the resolver…';
    stage = 'Resolver invocation';
    const response = await within(invoke('diagnostic'),stage);
    const body = response && 'body' in response ? response.body : response;
    result.textContent = body?.ok
      ? 'Resolver responded. The signed-in user can access Jira.'
      : 'Resolver responded. Jira access check HTTP ' + String(body?.httpStatus ?? 'unavailable') + '.';
  } catch (error) {
    result.textContent = stage + ' failed' + (error?.name ? ' (' + error.name + ')' : '') + '.';
  } finally {
    check.disabled = false;
  }
});
