import { invoke } from '@forge/bridge';
import { proposeReview } from '../review.js';

const probe = document.getElementById('probe');
const review = document.getElementById('review');
const result = document.getElementById('result');
const decision = document.getElementById('decision');
let context;
let contextInput;

probe.addEventListener('submit', async event => {
  event.preventDefault();
  const button = probe.querySelector('button');
  button.disabled = true;
  context = undefined;
  result.textContent = 'Requesting Graph context…';
  decision.textContent = '';
  review.hidden = true;
  review.reset();
  try {
    const input = Object.fromEntries(new FormData(probe));
    const response = await invoke('probe', input);
    result.textContent = JSON.stringify(response, null, 2);
    if (!Array.isArray(response.candidates)) return;
    context = response;
    contextInput = input;
    const proposal = proposeReview(context);
    decision.textContent = JSON.stringify(proposal, null, 2);
    review.hidden = proposal.state !== 'candidate-awaiting-explicit-mapping';
  } catch {
    result.textContent = 'Forge invocation failed. Capture the native app message and time.';
  } finally {
    button.disabled = false;
  }
});
review.addEventListener('submit', async event => {
  event.preventDefault();
  const confirmation = {
    confirmed: review.elements.confirmed.checked,
    version: review.elements.version.value,
  };
  const intended = proposeReview(context, confirmation);
  if (intended.state !== 'mapping-confirmed-for-review') {
    decision.textContent = JSON.stringify(intended, null, 2);
    return;
  }
  const buttons = [review.querySelector('button'), probe.querySelector('button')];
  buttons.forEach(button => { button.disabled = true; });
  decision.textContent = 'Rechecking visibility…';
  try {
    const fresh = await invoke('probe', contextInput);
    const freshPolicy = fresh.candidates?.find(candidate => candidate.reference.id === intended.candidate.id);
    const originalPolicy = context.candidates.find(candidate => candidate.reference.id === intended.candidate.id);
    const matches = JSON.stringify(freshPolicy?.path) === JSON.stringify(originalPolicy.path);
    decision.textContent = JSON.stringify(matches ? proposeReview(fresh, confirmation) :
      { state: 'context-needs-verification' }, null, 2);
  } catch {
    decision.textContent = 'Visibility recheck failed. Run the probe again before confirming.';
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
});
