const status = document.querySelector('#status');
const check = document.querySelector('#check');

status.textContent = 'Ready. Check Jira access as the signed-in fixture owner.';
check.disabled = false;

check.addEventListener('click', async () => {
  check.disabled = true;
  status.textContent = 'Connecting to Jira…';
  try {
    const { invoke } = await import('@forge/bridge');
    status.textContent = 'Checking Jira access…';
    const result = await invoke('checkJiraAccess');
    status.textContent = `Result: ${result.status}. Jira identity: ${result.identityStatus ?? 'unavailable'}. Project permission: ${result.permissionStatus ?? 'unavailable'}.`;
  } catch (error) {
    const category = typeof error?.name === 'string' && /^[\w-]+$/.test(error.name) ? error.name : 'Error';
    status.textContent = `Access check could not finish (${category}). If Jira prompts for app access, review the request and retry.`;
  } finally {
    check.disabled = false;
  }
});
