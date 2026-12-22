import api, { route } from '@forge/api';
import { runPrivacyCycle } from './privacy-cycle';
import { privacyStore, claimPrivacyCycle } from './forge-store';

export async function handler() {
  if (!(await claimPrivacyCycle())) return;
  await runPrivacyCycle(privacyStore, (accounts) =>
    api.asApp().requestAtlassian(route`/app/report-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accounts }),
    }),
  );
}
