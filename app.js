(function () {
  'use strict';
  const core = window.SapChecklistCore;
  const STORAGE_KEY = 'sap-basis-health-checklist-v1';
  const checklist = document.getElementById('checklist');
  const categoryFilter = document.getElementById('category-filter');
  const searchInput = document.getElementById('search-input');
  const emptyState = document.getElementById('empty-state');
  const progressTrack = document.querySelector('.progress-track');
  let state = loadState();

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function loadState() {
    try { return core.normalizeState(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')); }
    catch (_) { return core.normalizeState({}); }
  }
  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (_) { /* O checklist continua utilizável nesta sessão se o armazenamento estiver indisponível. */ }
  }
  function filteredCategories() {
    const selected = categoryFilter.value;
    const query = searchInput.value.trim().toLocaleLowerCase('pt-BR');
    return core.CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter((item) => (!query || item.text.toLocaleLowerCase('pt-BR').includes(query)) && (selected === 'all' || selected === category.id))
    })).filter((category) => category.items.length);
  }
  function render() {
    const categories = filteredCategories();
    checklist.innerHTML = categories.map((category) => `
      <section class="category" aria-labelledby="heading-${escapeHtml(category.id)}">
        <div class="category-heading"><h2 id="heading-${escapeHtml(category.id)}">${escapeHtml(category.title)}</h2><span>${category.items.length} ${category.items.length === 1 ? 'item' : 'itens'}</span></div>
        <div class="items">${category.items.map((item) => {
          const record = state[item.id];
          return `<article class="item-card" data-status="${escapeHtml(record.status)}">
            <div class="item-title-row"><h3>${escapeHtml(item.text)}</h3><label class="status-label" for="status-${escapeHtml(item.id)}">Estado</label>
              <select id="status-${escapeHtml(item.id)}" class="status-select" data-item-id="${escapeHtml(item.id)}" aria-label="Estado: ${escapeHtml(item.text)}">
                ${core.STATUSES.map((status) => `<option value="${status}"${record.status === status ? ' selected' : ''}>${escapeHtml(core.STATUS_LABELS[status])}</option>`).join('')}
              </select>
            </div>
            <label class="note-label" for="note-${escapeHtml(item.id)}">Observação <span>(opcional; sem dados confidenciais)</span></label>
            <textarea id="note-${escapeHtml(item.id)}" class="note-input" data-item-id="${escapeHtml(item.id)}" rows="2" maxlength="2000" placeholder="Registre uma nota breve e segura">${escapeHtml(record.note)}</textarea>
          </article>`;
        }).join('')}</div>
      </section>`).join('');
    emptyState.hidden = categories.length > 0;
    updateProgress();
  }
  function updateProgress() {
    const summary = core.summarize(state);
    const progressText = summary.applicable === 0
      ? 'Nenhum item aplicável; ajuste os estados conforme seu contexto.'
      : `${summary.completed} de ${summary.applicable} itens aplicáveis concluídos · ${summary.evaluated} de ${summary.total} avaliados`;
    document.getElementById('progress-summary').textContent = progressText;
    document.getElementById('stat-done').textContent = `${summary.completed} concluídos`;
    document.getElementById('stat-running').textContent = `${summary.inProgress} em andamento`;
    document.getElementById('stat-open').textContent = `${summary.pending} pendentes`;
    document.getElementById('stat-na').textContent = `${summary.notApplicable} não aplicáveis`;
    document.getElementById('progress-fill').style.width = `${summary.percent}%`;
    progressTrack.setAttribute('aria-valuenow', String(summary.percent));
    progressTrack.setAttribute('aria-valuetext', `${summary.percent}% dos itens aplicáveis concluídos`);
  }

  for (const category of core.CATEGORIES) {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.title;
    categoryFilter.appendChild(option);
  }
  categoryFilter.addEventListener('change', render);
  searchInput.addEventListener('input', render);
  checklist.addEventListener('change', (event) => {
    const target = event.target;
    if (target.matches('.status-select')) {
      const id = target.dataset.itemId;
      if (Object.prototype.hasOwnProperty.call(state, id) && core.isValidStatus(target.value)) {
        state[id].status = target.value;
        target.closest('.item-card').dataset.status = target.value;
        saveState();
        updateProgress();
      }
    }
    if (target.matches('.note-input')) {
      const id = target.dataset.itemId;
      if (Object.prototype.hasOwnProperty.call(state, id)) { state[id].note = target.value.slice(0, 2000); saveState(); }
    }
  });
  checklist.addEventListener('input', (event) => {
    const target = event.target;
    if (target.matches('.note-input')) {
      const id = target.dataset.itemId;
      if (Object.prototype.hasOwnProperty.call(state, id)) { state[id].note = target.value.slice(0, 2000); saveState(); }
    }
  });
  document.getElementById('reset-button').addEventListener('click', () => {
    if (!window.confirm('Limpar todos os estados e observações salvos neste navegador?')) return;
    state = core.normalizeState({});
    saveState();
    render();
  });
  render();
})();
