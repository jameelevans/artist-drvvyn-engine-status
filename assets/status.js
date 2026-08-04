const fallback = {
  checked_at: new Date().toISOString(),
  overall: 'degraded',
  components: [
    { id: 'cloud', name: 'Artist OS Cloud', description: 'Licensing, entitlement, and secure product services.', status: 'degraded' },
    { id: 'updates', name: 'Protected updates', description: 'Private releases and update delivery.', status: 'degraded' },
    { id: 'google', name: 'Google connections', description: 'Sign-in and connected Google services.', status: 'degraded' },
    { id: 'providers', name: 'Music providers', description: 'Spotify, YouTube, Meta, Soundcharts, and related connections.', status: 'degraded' },
    { id: 'billing', name: 'Billing and accounts', description: 'SureCart checkout, subscriptions, and customer access.', status: 'degraded' },
    { id: 'training', name: 'Help and training', description: 'Guides, onboarding, and support resources.', status: 'degraded' },
  ],
};

const labels = { operational: 'Operational', degraded: 'Degraded', outage: 'Outage' };
const summary = {
  operational: ['All systems operational', 'The latest checks passed across all monitored services.'],
  degraded: ['Some services need attention', 'One or more checks did not return the expected result.'],
  outage: ['Service interruption detected', 'One or more essential services are currently unavailable.'],
};

const safeStatus = (value) => ['operational', 'degraded', 'outage'].includes(value) ? value : 'degraded';

function render(data) {
  const overall = safeStatus(data.overall);
  const summaryNode = document.querySelector('.status-summary');
  summaryNode.className = `status-summary is-${overall}`;
  document.querySelector('#summary-title').textContent = summary[overall][0];
  document.querySelector('#summary-copy').textContent = summary[overall][1];
  document.querySelector('#last-updated').textContent = `Updated ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(data.checked_at))}`;

  const list = document.querySelector('#component-list');
  list.replaceChildren(...data.components.map((component) => {
    const status = safeStatus(component.status);
    const row = document.createElement('article');
    row.className = `status-component is-${status}`;
    row.innerHTML = '<span class="status-component__light" aria-hidden="true"></span><div><h3></h3><p></p></div><strong></strong>';
    row.querySelector('h3').textContent = component.name;
    row.querySelector('p').textContent = component.description;
    row.querySelector('strong').textContent = labels[status];
    return row;
  }));
  list.setAttribute('aria-busy', 'false');
}

async function loadStatus() {
  document.querySelector('#component-list').setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(`https://api.artistdrvvynengine.com/v1/public/status?time=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch {
    render(fallback);
  }
}

document.querySelector('#refresh-status').addEventListener('click', loadStatus);
document.querySelector('#status-year').textContent = new Date().getFullYear();
loadStatus();
