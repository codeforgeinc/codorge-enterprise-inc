const STORAGE_KEY = 'cf_clients';

function loadClients() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveClients(clients) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function renderClients() {
  const tbody = document.getElementById('clientsTbody');
  if (!tbody) return;
  const q = document.getElementById('searchInput').value.toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const clients = loadClients()
    .filter(c => !status || c.status === status)
    .filter(c => !q || [c.name, c.email, c.company, c.notes].some(v => (v || '').toLowerCase().includes(q)));

  tbody.innerHTML = '';
  clients.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="px-4 py-3">${escapeHtml(c.name)}</td>
      <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${escapeHtml(c.email || '')}</td>
      <td class="px-4 py-3">${escapeHtml(c.company || '')}</td>
      <td class="px-4 py-3">
        <span class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${statusPillClass(c.status)}">${escapeHtml(c.status)}</span>
      </td>
      <td class="px-4 py-3 truncate max-w-[16rem] text-slate-600 dark:text-slate-300">${escapeHtml(c.notes || '')}</td>
      <td class="px-4 py-3 text-right">
        <button class="btn-secondary" data-action="edit" data-id="${c.id}">Edit</button>
        <button class="btn-secondary" style="margin-left:0.25rem" data-action="delete" data-id="${c.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[ch]));
}

function statusPillClass(status) {
  switch (status) {
    case 'Lead': return 'border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-300';
    case 'Prospect': return 'border-sky-200 text-sky-700 dark:border-sky-800 dark:text-sky-300';
    case 'Active': return 'border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300';
    case 'Churned': return 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300';
    default: return 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300';
  }
}

// Modal logic
const modal = document.getElementById('clientModal');
const newBtn = document.getElementById('newClientBtn');
const cancelBtn = document.getElementById('cancelModal');
const closeBtn = document.getElementById('closeModal');
const form = document.getElementById('clientForm');
const modalTitle = document.getElementById('modalTitle');

function openModal(editing = null) {
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (editing) {
    modalTitle.textContent = 'Edit client';
    document.getElementById('clientId').value = editing.id;
    document.getElementById('clientName').value = editing.name || '';
    document.getElementById('clientEmail').value = editing.email || '';
    document.getElementById('clientCompany').value = editing.company || '';
    document.getElementById('clientStatus').value = editing.status || 'Active';
    document.getElementById('clientNotes').value = editing.notes || '';
  } else {
    modalTitle.textContent = 'New client';
    form.reset();
    document.getElementById('clientId').value = '';
  }
}

function closeModal() {
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

newBtn?.addEventListener('click', () => openModal());
cancelBtn?.addEventListener('click', closeModal);
closeBtn?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// Create/Update
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('clientId').value || uid();
  const newClient = {
    id,
    name: document.getElementById('clientName').value.trim(),
    email: document.getElementById('clientEmail').value.trim(),
    company: document.getElementById('clientCompany').value.trim(),
    status: document.getElementById('clientStatus').value,
    notes: document.getElementById('clientNotes').value.trim(),
  };

  const clients = loadClients();
  const idx = clients.findIndex(c => c.id === id);
  if (idx >= 0) clients[idx] = newClient; else clients.push(newClient);
  saveClients(clients);
  closeModal();
  renderClients();
});

// Table actions
document.getElementById('clientsTbody')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  if (!id || !action) return;
  const clients = loadClients();
  const client = clients.find(c => c.id === id);
  if (!client) return;
  if (action === 'edit') {
    openModal(client);
  } else if (action === 'delete') {
    const ok = confirm('Delete this client?');
    if (!ok) return;
    saveClients(clients.filter(c => c.id !== id));
    renderClients();
  }
});

// Filters
document.getElementById('searchInput')?.addEventListener('input', renderClients);
document.getElementById('statusFilter')?.addEventListener('change', renderClients);

// Import/Export
document.getElementById('exportBtn')?.addEventListener('click', () => {
  const data = JSON.stringify(loadClients(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clients-export.json';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('importBtn')?.addEventListener('click', async () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const arr = JSON.parse(text);
      if (!Array.isArray(arr)) throw new Error('Invalid file');
      saveClients(arr);
      renderClients();
    } catch {
      alert('Import failed. Please select a valid JSON export.');
    }
  };
  input.click();
});

// Initial render
renderClients();

