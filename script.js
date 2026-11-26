'use strict';

const TABLE = 'ordens_servico_aula';
const FIELDS = 'id,number,customer,phone,device,issue,notes,status,created_at';
const serviceForm = document.querySelector('#service-form');
const serviceList = document.querySelector('#service-list');
const emptyState = document.querySelector('#empty-state');
const formMessage = document.querySelector('#form-message');
const connectionBanner = document.querySelector('#connection-banner');
const saveButton = document.querySelector('#save-service');

const requiredFields = [
  { name: 'cliente', label: 'nome do cliente' },
  { name: 'aparelho', label: 'aparelho' },
  { name: 'problema', label: 'problema' }
];

const summarySelectors = {
  Recebido: '#count-received',
  'Em andamento': '#count-progress',
  Pronto: '#count-ready',
  Entregue: '#count-delivered'
};

const statusClasses = {
  Recebido: 'status-received',
  'Em andamento': 'status-progress',
  Pronto: 'status-ready',
  Entregue: 'status-delivered'
};

const config = window.FILA_CONFIG || {};
const projectUrl = typeof config.url === 'string' ? config.url.trim().replace(/\/+$/, '') : '';
const publishableKey = typeof config.publishableKey === 'string' ? config.publishableKey.trim() : '';
const configured = /^https:\/\/[^/]+$/i.test(projectUrl) && publishableKey.startsWith('sb_publishable_');
const endpoint = configured ? `${projectUrl}/rest/v1/${TABLE}` : '';
let services = [];

function getOrderNumber(number) {
  return `OS-${String(number).padStart(4, '0')}`;
}

function bankConfirmed(row, submitted) {
  return row
    && typeof row.id === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id)
    && Number.isSafeInteger(row.number)
    && row.number > 0
    && typeof row.created_at === 'string'
    && Number.isFinite(Date.parse(row.created_at))
    && row.status === 'Recebido'
    && row.customer === submitted.customer
    && row.phone === submitted.phone
    && row.device === submitted.device
    && row.issue === submitted.issue
    && row.notes === submitted.notes;
}

function showMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
  formMessage.hidden = false;
}

function clearMessage() {
  formMessage.textContent = '';
  formMessage.className = 'form-message';
  formMessage.hidden = true;
}

function showConnectionMessage(message, type = '') {
  connectionBanner.textContent = message;
  connectionBanner.className = `connection-banner ${type}`.trim();
  connectionBanner.hidden = false;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function addDetail(copy, label, value) {
  if (!value) return;
  const detail = makeElement('p', 'detail-line');
  detail.append(makeElement('strong', '', `${label}: `), document.createTextNode(value));
  copy.append(detail);
}

function renderService(service) {
  const item = makeElement('article', 'service-item');
  const main = makeElement('div', 'service-main');
  const avatar = makeElement('div', 'service-avatar avatar-blue', String(service.number).padStart(2, '0'));
  avatar.setAttribute('aria-hidden', 'true');

  const copy = makeElement('div', 'service-copy');
  const titleLine = makeElement('div', 'service-title-line');
  titleLine.append(
    makeElement('h3', '', service.customer),
    makeElement('span', 'service-id', getOrderNumber(service.number))
  );
  copy.append(titleLine, makeElement('p', 'device-name', service.device));

  const problem = makeElement('p', 'problem-text');
  problem.append(makeElement('span', '', 'Problema'), document.createTextNode(` ${service.issue}`));
  copy.append(problem);
  addDetail(copy, 'Telefone', service.phone);
  addDetail(copy, 'Observações', service.notes);

  main.append(avatar, copy);
  const badge = makeElement('span', `status-badge ${statusClasses[service.status]}`);
  const dot = document.createElement('i');
  dot.setAttribute('aria-hidden', 'true');
  badge.append(dot, document.createTextNode(service.status));

  item.append(main, badge);
  serviceList.append(item);
}

function renderList() {
  serviceList.replaceChildren(emptyState);
  emptyState.hidden = services.length > 0;
  services.forEach(renderService);
}

function updateSummary() {
  const totals = Object.fromEntries(Object.keys(summarySelectors).map(status => [status, 0]));
  for (const service of services) totals[service.status] += 1;

  for (const [status, selector] of Object.entries(summarySelectors)) {
    document.querySelector(selector).textContent = String(totals[status]).padStart(2, '0');
  }

  document.querySelector('#total-count').textContent = String(services.length).padStart(2, '0');
  document.querySelector('#list-count').textContent = `${services.length} ${services.length === 1 ? 'serviço' : 'serviços'}`;
}

async function apiRequest(query, options = {}) {
  const response = await fetch(`${endpoint}${query}`, {
    ...options,
    headers: {
      apikey: publishableKey,
      Accept: 'application/json',
      ...options.headers
    }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `HTTP ${response.status}`);
  return data;
}

async function loadServices() {
  showConnectionMessage('Carregando ordens de serviço...');
  try {
    const data = await apiRequest(`?select=${FIELDS}&order=number.asc`);
    if (!Array.isArray(data)) throw new Error('Resposta inesperada do banco.');
    services = data;
    renderList();
    updateSummary();
    connectionBanner.hidden = true;
    saveButton.disabled = false;
  } catch (error) {
    showConnectionMessage(`Não foi possível carregar as ordens: ${error.message}. Confira a conexão e atualize a página.`, 'error');
  }
}

serviceForm.addEventListener('input', event => {
  const field = event.target;
  if (!requiredFields.some(required => required.name === field.name)) return;
  if (field.value.trim()) field.removeAttribute('aria-invalid');

  const allRequiredFilled = requiredFields.every(required => serviceForm.elements[required.name].value.trim());
  if (allRequiredFilled && formMessage.classList.contains('error')) clearMessage();
});

serviceForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (saveButton.disabled) return;

  const missing = requiredFields.filter(field => !serviceForm.elements[field.name].value.trim());
  for (const field of requiredFields) {
    const input = serviceForm.elements[field.name];
    if (missing.some(item => item.name === field.name)) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  if (missing.length) {
    const labels = missing.map(field => field.label);
    const missingText = labels.length === 1
      ? labels[0]
      : `${labels.slice(0, -1).join(', ')} e ${labels[labels.length - 1]}`;
    showMessage(`Preencha ${missingText} para salvar o serviço.`, 'error');
    serviceForm.elements[missing[0].name].focus();
    return;
  }

  const newService = {
    customer: serviceForm.elements.cliente.value.trim(),
    phone: serviceForm.elements.telefone.value.trim(),
    device: serviceForm.elements.aparelho.value.trim(),
    issue: serviceForm.elements.problema.value.trim(),
    notes: serviceForm.elements.observacoes.value.trim()
  };

  saveButton.disabled = true;
  saveButton.textContent = 'Salvando...';
  try {
    const data = await apiRequest(`?select=${FIELDS}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(newService)
    });
    if (!Array.isArray(data) || data.length !== 1 || !bankConfirmed(data[0], newService)) {
      throw new Error('o banco não devolveu a ordem completa');
    }

    const savedService = data[0];
    services.push(savedService);
    services.sort((first, second) => first.number - second.number);
    renderList();
    updateSummary();
    serviceForm.reset();
    requiredFields.forEach(field => serviceForm.elements[field.name].removeAttribute('aria-invalid'));
    showMessage(`Ordem ${getOrderNumber(savedService.number)} salva na fila.`, 'success');
  } catch (error) {
    showMessage(`Cadastro não confirmado: ${error.message}. Atualize a página e confira a lista antes de tentar novamente.`, 'error');
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = 'Salvar serviço';
  }
});

if (configured) {
  loadServices();
} else {
  showConnectionMessage('Preencha a Project URL e a publishable key no arquivo config.js para conectar a demonstração.', 'error');
}
