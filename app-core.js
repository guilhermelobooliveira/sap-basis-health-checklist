(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SapChecklistCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STATUSES = Object.freeze(['pending', 'in_progress', 'completed', 'not_applicable']);
  const STATUS_LABELS = Object.freeze({
    pending: 'Pendente',
    in_progress: 'Em andamento',
    completed: 'Concluído',
    not_applicable: 'Não aplicável'
  });

  // Orientações genéricas para estudo; os itens não prescrevem comandos nem mudanças.
  const CATEGORIES = Object.freeze([
    { id: 'availability', title: 'Disponibilidade e instâncias', items: [
      { id: 'availability-monitoring', text: 'Conferir a disponibilidade reportada pelas ferramentas de monitoramento autorizadas.' },
      { id: 'availability-instances', text: 'Comparar as instâncias esperadas com o inventário aprovado para o ambiente.' },
      { id: 'availability-startup', text: 'Verificar se houve reinicializações ou indisponibilidades no período analisado.' }
    ] },
    { id: 'host', title: 'Sistema operacional e recursos', items: [
      { id: 'host-capacity', text: 'Revisar tendências de CPU e memória e comparar com a linha de base aprovada.' },
      { id: 'host-storage', text: 'Verificar espaço e tendência de crescimento nos filesystems relevantes, sem alterar arquivos.' },
      { id: 'host-time', text: 'Confirmar que horário e sincronização estão dentro do padrão operacional definido.' }
    ] },
    { id: 'sap-health', title: 'Saúde e operação SAP', items: [
      { id: 'sap-work-processes', text: 'Revisar disponibilidade e comportamento dos processos de trabalho conforme a rotina local.' },
      { id: 'sap-dumps', text: 'Avaliar dumps e registros recentes, correlacionando recorrência e impacto.' },
      { id: 'sap-jobs', text: 'Verificar jobs críticos com falha ou atraso e seguir o fluxo de tratativa autorizado.' },
      { id: 'sap-locks', text: 'Revisar bloqueios, atualizações pendentes e filas relevantes segundo critérios locais.' },
      { id: 'sap-spool', text: 'Conferir filas de spool e erros de saída que tenham impacto operacional.' }
    ] },
    { id: 'interfaces', title: 'Integrações e dependências', items: [
      { id: 'interfaces-status', text: 'Conferir o estado das integrações aplicáveis nas ferramentas aprovadas.' },
      { id: 'interfaces-dependencies', text: 'Confirmar a disponibilidade das dependências externas previstas para a janela.' }
    ] },
    { id: 'security', title: 'Segurança e mudanças', items: [
      { id: 'security-access', text: 'Verificar exceções de acesso por meio do processo de revisão autorizado, sem registrar dados pessoais.' },
      { id: 'security-certificates', text: 'Revisar alertas de certificados e prazos pelos meios aprovados; não incluir chaves ou segredos.' },
      { id: 'security-changes', text: 'Correlacionar alertas relevantes com mudanças aprovadas e registros de operação.' }
    ] },
    { id: 'resilience', title: 'Backup e continuidade', items: [
      { id: 'resilience-backup', text: 'Confirmar evidência recente de backup e resultado conforme a política vigente.' },
      { id: 'resilience-recovery', text: 'Confirmar que responsáveis e referências de recuperação estão disponíveis no repositório autorizado.' }
    ] }
  ]);

  function isValidStatus(status) { return STATUSES.includes(status); }

  function normalizeRecord(record) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return { status: 'pending', note: '' };
    return {
      status: isValidStatus(record.status) ? record.status : 'pending',
      note: typeof record.note === 'string' ? record.note.slice(0, 2000) : ''
    };
  }

  function normalizeState(raw, categories = CATEGORIES) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const result = {};
    for (const category of categories) {
      for (const item of category.items) result[item.id] = normalizeRecord(source[item.id]);
    }
    return result;
  }

  function summarize(state, categories = CATEGORIES) {
    let total = 0, completed = 0, inProgress = 0, pending = 0, notApplicable = 0;
    for (const category of categories) for (const item of category.items) {
      total++;
      const status = normalizeRecord(state && state[item.id]).status;
      if (status === 'completed') completed++;
      else if (status === 'in_progress') inProgress++;
      else if (status === 'not_applicable') notApplicable++;
      else pending++;
    }
    const applicable = total - notApplicable;
    return {
      total, completed, inProgress, pending, notApplicable, applicable,
      percent: applicable === 0 ? 0 : Math.round(completed / applicable * 100),
      evaluated: completed + notApplicable
    };
  }

  return Object.freeze({ STATUSES, STATUS_LABELS, CATEGORIES, isValidStatus, normalizeRecord, normalizeState, summarize });
});
