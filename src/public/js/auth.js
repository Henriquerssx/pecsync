/**
 * Lógica da tela de login.
 *
 * Responsabilidades:
 * - Submissão do formulário de autenticação com feedback visual.
 * - Seleção de perfil de acesso antes do login.
 * - Painel de perguntas frequentes (FAQ) acessível via trigger.
 */

import { apiFetch, getFormDataAsObject } from './api.js';
import { getRedirectPath, storeSession } from './session.js';

const OFFLINE_LOGIN_PREFIX = 'pecsync:offline-login';
const OPERATIONAL_ROLES = ['capataz', 'infraestrutura'];

// ─── Helpers de UI ───────────────────────────────────────────────────────────

/**
 * Exibe uma mensagem de feedback no formulário de autenticação.
 * @param {HTMLFormElement} form
 * @param {string} message
 * @param {'neutral'|'error'|'success'} [type]
 */
function setMessage(form, message, type = 'neutral') {
  const messageElement = form.querySelector('[data-auth-message]');

  if (!messageElement) {
    return;
  }

  messageElement.textContent = message;
  messageElement.classList.toggle('auth-form__message--error', type === 'error');
  messageElement.classList.toggle('auth-form__message--success', type === 'success');
}

/** @param {string|undefined} role */
function formatRole(role) {
  return role ? role.toUpperCase() : 'NÃO DEFINIDO';
}

/**
 * Atualiza o indicador de perfil identificado no formulário.
 * @param {HTMLFormElement} form
 * @param {string} label
 * @param {string} role
 * @param {'neutral'|'pending'|'success'|'error'} [type]
 */
function setRoleStatus(form, label, role, type = 'neutral') {
  const status = form.querySelector('[data-role-status]');
  const statusLabel = form.querySelector('[data-role-status-label]');
  const statusValue = form.querySelector('[data-role-status-value]');

  if (!status || !statusLabel || !statusValue) {
    return;
  }

  statusLabel.textContent = label;
  statusValue.textContent = formatRole(role);
  status.classList.toggle('auth-identified-role--pending', type === 'pending');
  status.classList.toggle('auth-identified-role--success', type === 'success');
  status.classList.toggle('auth-identified-role--error', type === 'error');
}

/**
 * Bloqueia ou libera o botão de submit durante a validação.
 * @param {HTMLFormElement} form
 * @param {boolean} isSubmitting
 */
function setSubmitting(form, isSubmitting) {
  const submitButton = form.querySelector('button[type="submit"]');

  if (!submitButton) {
    return;
  }

  const label = form.dataset.submitLabel || 'Entrar';
  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? 'Validando...' : label;
}

/**
 * Atualiza o indicador de perfil conforme os campos obrigatórios são
 * preenchidos, dando feedback antes mesmo do submit.
 * @param {HTMLFormElement} form
 */
function updateRoleStatusFromFields(form) {
  const expectedRole = form.dataset.expectedRole;
  const fields = [...form.querySelectorAll('input[required]')];
  const hasRequiredValues = fields.every((field) => field.value.trim().length > 0);

  if (hasRequiredValues) {
    setRoleStatus(form, 'Pronto para validar:', expectedRole, 'pending');
    return;
  }

  setRoleStatus(form, 'Perfil selecionado:', expectedRole);
}

function clearMessage(form) {
  setMessage(form, '');
}

// ─── Login offline operacional ───────────────────────────────────────────────

function normalizeIdentifier(value) {
  return String(value || '').trim().toLowerCase();
}

function getLoginIdentifier(role, payload) {
  if (role === 'capataz') return normalizeIdentifier(payload.nome);
  if (role === 'infraestrutura') return normalizeIdentifier(payload.credencial);
  return normalizeIdentifier(payload.credencial || payload.nome);
}

function getOfflineLoginKey(role, identifier) {
  return `${OFFLINE_LOGIN_PREFIX}:${role}:${encodeURIComponent(identifier)}`;
}

function isOperationalRole(role) {
  return OPERATIONAL_ROLES.includes(role);
}

async function hashText(value) {
  if (!window.crypto?.subtle) {
    return null;
  }

  const bytes = new TextEncoder().encode(String(value || ''));
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function saveOfflineLogin(role, payload, loginResponse) {
  if (!isOperationalRole(role)) {
    return;
  }

  const identifier = getLoginIdentifier(role, payload);
  if (!identifier) {
    return;
  }

  const record = {
    role,
    identifier,
    loginResponse,
    cachedAt: new Date().toISOString(),
    // Senha nunca fica em texto puro no fallback offline operacional.
    passwordHash: role === 'infraestrutura' ? await hashText(payload.senha) : null,
  };

  localStorage.setItem(getOfflineLoginKey(role, identifier), JSON.stringify(record));
}

async function getOfflineLogin(role, payload) {
  if (!isOperationalRole(role)) {
    return null;
  }

  const identifier = getLoginIdentifier(role, payload);
  if (!identifier) {
    return null;
  }

  const rawRecord = localStorage.getItem(getOfflineLoginKey(role, identifier));
  if (!rawRecord) {
    return null;
  }

  try {
    const record = JSON.parse(rawRecord);

    if (record.role !== role || record.identifier !== identifier || !record.loginResponse?.usuario) {
      return null;
    }

    if (role === 'infraestrutura') {
      const passwordHash = await hashText(payload.senha);
      if (!passwordHash || passwordHash !== record.passwordHash) {
        return null;
      }
    }

    return record.loginResponse;
  } catch {
    localStorage.removeItem(getOfflineLoginKey(role, identifier));
    return null;
  }
}

function isNetworkError(error) {
  const message = error instanceof Error ? error.message : '';
  return !navigator.onLine || message === 'Failed to fetch' || message.includes('NetworkError');
}

async function loginWithOnlineFallback(form, payload) {
  const expectedRole = form.dataset.expectedRole;

  try {
    const loginResponse = await apiFetch(form.action, {
      method: form.method.toUpperCase(),
      body: payload,
    });

    return { loginResponse, offline: false };
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const cachedLogin = await getOfflineLogin(expectedRole, payload);
    if (!cachedLogin) {
      throw new Error('Sem internet para validar agora. Entre online uma vez neste aparelho antes de usar o login offline.');
    }

    return { loginResponse: cachedLogin, offline: true };
  }
}

// ─── Seleção de perfil ────────────────────────────────────────────────────────

/** Inicializa o seletor visual de tipo de acesso na tela inicial. */
function initAccessSelection() {
  const choices = [...document.querySelectorAll('[data-access-choice]')];
  const continueLink = document.querySelector('[data-access-continue]');

  if (choices.length === 0 || !continueLink) {
    return;
  }

  function selectChoice(choice) {
    choices.forEach((item) => {
      const isSelected = item === choice;
      item.classList.toggle('auth-access-option--selected', isSelected);
      item.setAttribute('aria-pressed', String(isSelected));
    });

    continueLink.href = choice.dataset.href || continueLink.href;
  }

  choices.forEach((choice) => {
    choice.addEventListener('click', () => selectChoice(choice));
  });

  selectChoice(choices.find((choice) => choice.classList.contains('auth-access-option--selected')) || choices[0]);
}

function swapFieldGroups(form, role) {
  const groups = [...form.querySelectorAll('[data-fields-for]')];
  if (!groups.length) return;

  groups.forEach((group) => {
    const isVisible = group.dataset.fieldsFor === role;
    group.hidden = !isVisible;
    group.querySelectorAll('input').forEach((input) => {
      input.required = isVisible && input.hasAttribute('data-field-required');
      if (!isVisible) input.value = '';
    });
    if (isVisible) group.querySelector('input')?.focus();
  });
}

function initAdminProfileTabs() {
  const firstTab = document.querySelector('[data-auth-form] .auth-profile-tab');
  if (!firstTab) return;

  const form = firstTab.closest('[data-auth-form]');
  const tabs = [...form.querySelectorAll('.auth-profile-tab')];
  const heading = form.querySelector('.auth-profile-heading');

  const allowedRoles = new Set(
    tabs.map((tab) => new URL(tab.href, window.location.origin).searchParams.get('perfil')).filter(Boolean),
  );

  const isAdminForm = allowedRoles.has('supervisor') || allowedRoles.has('gerente');

  tabs.forEach((tab) => {
    const url = new URL(tab.href, window.location.origin);
    const role = url.searchParams.get('perfil');

    if (!allowedRoles.has(role)) {
      return;
    }

    tab.addEventListener('click', (event) => {
      event.preventDefault();

      form.dataset.expectedRole = role;
      tabs.forEach((item) => {
        const itemRole = new URL(item.href, window.location.origin).searchParams.get('perfil');
        const isActive = itemRole === role;

        item.classList.toggle('auth-profile-tab--active', isActive);
        item.setAttribute('aria-current', isActive ? 'page' : 'false');
      });

      if (heading) {
        heading.textContent = role.toUpperCase();
      }

      swapFieldGroups(form, role);
      clearMessage(form);
      updateRoleStatusFromFields(form);
      window.history.replaceState({}, '', url.pathname + url.search);
      document.title = isAdminForm ? 'PecSync - Acesso administrativo' : 'PecSync - Acesso operacional';
    });
  });
}

// ─── FAQ / Help ───────────────────────────────────────────────────────────────

/** Inicializa o painel de perguntas frequentes acessível pelo trigger. */
function initHelpChat() {
  const faq = document.querySelector('[data-help-faq]');

  if (!faq) {
    return;
  }

  const trigger = faq.querySelector('[data-help-trigger]');
  const closeButton = faq.querySelector('[data-help-close]');
  const panel = faq.querySelector('#auth-help-panel');

  if (!trigger || !panel) {
    return;
  }

  function setOpen(isOpen) {
    panel.hidden = !isOpen;
    trigger.setAttribute('aria-expanded', String(isOpen));
    faq.classList.toggle('auth-help--open', isOpen);
  }

  trigger.addEventListener('click', () => setOpen(panel.hidden));
  closeButton?.addEventListener('click', () => setOpen(false));
}

// ─── Submit ───────────────────────────────────────────────────────────────────

/**
 * Trata o envio de um formulário de autenticação.
 * Verifica se o perfil retornado coincide com o esperado antes de
 * persistir a sessão para evitar login cruzado de perfil.
 * @param {SubmitEvent} event
 */
async function handleAuthSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const payload = getFormDataAsObject(form);

  setSubmitting(form, true);
  setMessage(form, 'Validando acesso...');
  setRoleStatus(form, 'Validando credenciais:', form.dataset.expectedRole, 'pending');

  try {
    const { loginResponse, offline } = await loginWithOnlineFallback(form, payload);

    const expectedRole = form.dataset.expectedRole;

    if (expectedRole && loginResponse.usuario.nivel !== expectedRole) {
      setRoleStatus(form, 'Perfil divergente:', loginResponse.usuario.nivel, 'error');
      throw new Error(`Credencial cadastrada como ${loginResponse.usuario.nivel}. Selecione o perfil correto para continuar.`);
    }

    if (!offline) {
      await saveOfflineLogin(loginResponse.usuario.nivel, payload, loginResponse);
    }

    storeSession(loginResponse);
    setRoleStatus(form, offline ? 'Perfil offline:' : 'Perfil confirmado:', loginResponse.usuario.nivel, 'success');
    setMessage(
      form,
      offline ? 'Acesso offline autorizado. Redirecionando...' : 'Acesso autorizado. Redirecionando...',
      'success',
    );

    window.setTimeout(() => {
      window.location.href = getRedirectPath(loginResponse.usuario.nivel);
    }, 650);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Não foi possível acessar o sistema.';
    setMessage(form, message, 'error');
    setSubmitting(form, false);
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.querySelectorAll('[data-auth-form]').forEach((form) => {
  form.addEventListener('submit', handleAuthSubmit);
  form.addEventListener('input', () => updateRoleStatusFromFields(form));
  updateRoleStatusFromFields(form);
});

initAccessSelection();
initAdminProfileTabs();
initHelpChat();
