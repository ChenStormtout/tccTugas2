const API = 'http://localhost:3000/api';
let deleteId = null;
let timer    = null;

// ── Init ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadNotes();
  document.getElementById('searchInput').addEventListener('input', e => {
    clearTimeout(timer);
    timer = setTimeout(() => loadNotes(e.target.value), 400);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeDelModal(); }
  });
});

// ── Load & Render ─────────────────────────────
async function loadNotes(search = '') {
  try {
    const url = search ? `${API}/notes?search=${encodeURIComponent(search)}` : `${API}/notes`;
    const res  = await fetch(url);
    const json = await res.json();
    render(json.data || []);
    document.getElementById('statsText').textContent =
      search ? `${json.total} hasil untuk "${search}"` : `${json.total} catatan`;
  } catch {
    document.getElementById('notesGrid').innerHTML =
      '<p style="color:#ff5f57;grid-column:1/-1;padding:40px 0">❌ Tidak dapat terhubung ke server. Pastikan backend berjalan.</p>';
  }
}

function render(notes) {
  const grid  = document.getElementById('notesGrid');
  const empty = document.getElementById('emptyState');
  if (notes.length === 0) { grid.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  grid.innerHTML = notes.map((n, i) => `
    <div class="card" style="animation-delay:${i * 0.04}s">
      <div class="card-head">
        <h3 class="card-title">${esc(n.judul)}</h3>
        <div class="card-actions">
          <button class="btn-act" onclick="openEdit(${n.id})">✎ Edit</button>
          <button class="btn-act del" onclick="openDel(${n.id},'${escAttr(n.judul)}')">✕</button>
        </div>
      </div>
      <p class="card-preview">${n.isi ? esc(n.isi) : '<em style="color:#6a6460">Tidak ada isi</em>'}</p>
      <p class="card-date">${fmtDate(n.tanggal_dibuat)}</p>
    </div>
  `).join('');
}

// ── Save (create / update) ────────────────────
async function saveNote() {
  const id    = document.getElementById('noteId').value;
  const judul = document.getElementById('noteJudul').value.trim();
  const isi   = document.getElementById('noteIsi').value.trim();
  if (!judul) { toast('Judul tidak boleh kosong', 'err'); return; }

  try {
    const res = await fetch(id ? `${API}/notes/${id}` : `${API}/notes`, {
      method:  id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ judul, isi }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message);
    closeModal();
    toast(id ? 'Catatan diperbarui ✓' : 'Catatan dibuat ✓', 'ok');
    loadNotes(document.getElementById('searchInput').value);
  } catch (e) { toast(e.message, 'err'); }
}

// ── Delete ────────────────────────────────────
async function confirmDelete() {
  try {
    const res = await fetch(`${API}/notes/${deleteId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Gagal menghapus');
    closeDelModal();
    toast('Catatan dihapus', 'ok');
    loadNotes(document.getElementById('searchInput').value);
  } catch (e) { toast(e.message, 'err'); }
}

// ── Modal Create ──────────────────────────────
function openModal() {
  document.getElementById('noteId').value    = '';
  document.getElementById('noteJudul').value = '';
  document.getElementById('noteIsi').value   = '';
  document.getElementById('modalTitle').textContent = 'Catatan Baru';
  document.getElementById('overlay').classList.add('open');
  setTimeout(() => document.getElementById('noteJudul').focus(), 80);
}

// ── Modal Edit ────────────────────────────────
async function openEdit(id) {
  try {
    const res  = await fetch(`${API}/notes/${id}`);
    const json = await res.json();
    const n    = json.data;
    document.getElementById('noteId').value    = n.id;
    document.getElementById('noteJudul').value = n.judul;
    document.getElementById('noteIsi').value   = n.isi || '';
    document.getElementById('modalTitle').textContent = 'Edit Catatan';
    document.getElementById('overlay').classList.add('open');
    setTimeout(() => document.getElementById('noteJudul').focus(), 80);
  } catch { toast('Gagal memuat catatan', 'err'); }
}

function closeModal()   { document.getElementById('overlay').classList.remove('open'); }
function closeOverlay(e){ if (e.target === document.getElementById('overlay')) closeModal(); }

// ── Modal Delete ──────────────────────────────
function openDel(id, title) {
  deleteId = id;
  document.getElementById('delTitle').textContent = title;
  document.getElementById('overlayDel').classList.add('open');
}
function closeDelModal()   { document.getElementById('overlayDel').classList.remove('open'); deleteId = null; }
function closeDelOverlay(e){ if (e.target === document.getElementById('overlayDel')) closeDelModal(); }

// ── Helpers ───────────────────────────────────
function esc(s)     { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function escAttr(s) { return String(s).replace(/'/g,"\\'").replace(/"/g,'&quot;'); }
function fmtDate(s) {
  if (!s) return '';
  return new Date(s).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}
function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
}
