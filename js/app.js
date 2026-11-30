/**
 * Kerno Lab — Motor de Simulación de Diagnóstico y Flujo de Solicitud
 */

const DIAGNOSTIC_RULES = {
  optimizacion: {
    code: '#KL-DIAG-01',
    title: 'Optimización y diagnóstico de sistema',
    baseDesc: 'Limpieza de procesos, arranque y análisis de salud SSD/HDD.',
    times: {
      estandar: '24 hrs',
      gaming: '24 - 48 hrs',
      urgente: 'Mismo día (Express)',
    },
    prices: {
      notebook: { estandar: '$20.000 - $28.000 CLP', gaming: '$25.000 - $35.000 CLP', urgente: '$30.000 - $40.000 CLP' },
      desktop: { estandar: '$20.000 - $28.000 CLP', gaming: '$25.000 - $35.000 CLP', urgente: '$30.000 - $40.000 CLP' },
    },
    checklist: [
      'Diagnóstico SMART de almacenamiento',
      'Optimización de inicio y servicios',
      'Verificación de drivers y estabilidad',
    ],
  },
  termica: {
    code: '#KL-DIAG-02',
    title: 'Mantención física y térmica',
    baseDesc: 'Limpieza interna y cambio de pasta térmica.',
    times: {
      estandar: '24 - 48 hrs',
      gaming: '24 - 48 hrs',
      urgente: 'Mismo día (Express)',
    },
    prices: {
      notebook: { estandar: '$25.000 - $35.000 CLP', gaming: '$32.000 - $45.000 CLP', urgente: '$38.000 - $50.000 CLP' },
      desktop: { estandar: '$28.000 - $38.000 CLP', gaming: '$35.000 - $48.000 CLP', urgente: '$42.000 - $55.000 CLP' },
    },
    checklist: [
      'Diagnóstico térmico inicial',
      'Pasta térmica alto rendimiento',
      'Respaldo preventivo sugerido',
    ],
  },
  upgrade: {
    code: '#KL-DIAG-03',
    title: 'Upgrade SSD / Memoria RAM',
    baseDesc: 'Evaluación de compatibilidad, instalación y clonación.',
    times: {
      estandar: '24 hrs',
      gaming: '24 - 48 hrs',
      urgente: 'Mismo día (Express)',
    },
    prices: {
      notebook: { estandar: '$22.000 - $32.000 CLP', gaming: '$28.000 - $38.000 CLP', urgente: '$35.000 - $45.000 CLP' },
      desktop: { estandar: '$20.000 - $30.000 CLP', gaming: '$25.000 - $35.000 CLP', urgente: '$32.000 - $42.000 CLP' },
    },
    checklist: [
      'Validación de slots y frecuencias',
      'Clonación íntegra de sistema operativo',
      'Test de lectura/escritura y memoria',
    ],
  },
  armado: {
    code: '#KL-DIAG-04',
    title: 'Armado y configuración de PC',
    baseDesc: 'Montaje completo, gestión de cables, BIOS y pruebas de estrés.',
    times: {
      estandar: '48 - 72 hrs',
      gaming: '48 - 72 hrs',
      urgente: '24 - 36 hrs (Express)',
    },
    prices: {
      notebook: { estandar: '$45.000 - $65.000 CLP', gaming: '$55.000 - $75.000 CLP', urgente: '$65.000 - $85.000 CLP' },
      desktop: { estandar: '$45.000 - $65.000 CLP', gaming: '$55.000 - $75.000 CLP', urgente: '$65.000 - $85.000 CLP' },
    },
    checklist: [
      'Ensamblaje y gestión ordenada de cables',
      'Actualización BIOS y perfil XMP/EXPO',
      'Pruebas de estrés CPU/GPU y curvas fan',
    ],
  },
};

const LABELS = {
  equipo: { notebook: 'Notebook', desktop: 'PC de escritorio' },
  escenario: { estandar: 'Uso estándar', gaming: 'Alta carga', urgente: 'Prioridad rápida' },
};

const WHATSAPP_NUMBER = '56900000000'; // Reemplazar por número real de atención

// Estado inicial (soporta parámetros URL para compartir configuraciones)
const params = new URLSearchParams(window.location.search);
const state = {
  equipo: DIAGNOSTIC_RULES.termica.prices[params.get('equipo')] ? params.get('equipo') : 'notebook',
  servicio: DIAGNOSTIC_RULES[params.get('servicio')] ? params.get('servicio') : 'termica',
  escenario: LABELS.escenario[params.get('escenario')] ? params.get('escenario') : 'estandar',
  lastOrder: null,
};

// Capa de analítica (GA4 ready)
function trackEvent(eventName, payload = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, payload);
  }
}

// Referencias DOM
const dom = {
  navToggle: document.getElementById('navToggle'),
  primaryNav: document.getElementById('primaryNav'),
  selectorCards: document.querySelectorAll('.selector-card'),
  diagCode: document.getElementById('diagCode'),
  diagTitle: document.getElementById('diagTitle'),
  diagSubtitle: document.getElementById('diagSubtitle'),
  diagTime: document.getElementById('diagTime'),
  diagPrice: document.getElementById('diagPrice'),
  diagChecklist: document.getElementById('diagChecklist'),
  openModalBtn: document.getElementById('openModalBtn'),
  copySummaryBtn: document.getElementById('copySummaryBtn'),
  whatsappLink: document.getElementById('whatsappLink'),
  modal: document.getElementById('requestModal'),
  modalFormView: document.getElementById('modalFormView'),
  modalConfirmView: document.getElementById('modalConfirmView'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelModalBtn: document.getElementById('cancelModalBtn'),
  closeConfirmBtn: document.getElementById('closeConfirmBtn'),
  doneModalBtn: document.getElementById('doneModalBtn'),
  copyReceiptBtn: document.getElementById('copyReceiptBtn'),
  requestForm: document.getElementById('requestForm'),
  modalDiagCode: document.getElementById('modalDiagCode'),
  modalSummaryText: document.getElementById('modalSummaryText'),
  modalTime: document.getElementById('modalTime'),
  modalPrice: document.getElementById('modalPrice'),
  confirmOrderCode: document.getElementById('confirmOrderCode'),
  confirmEquipo: document.getElementById('confirmEquipo'),
  confirmModalidad: document.getElementById('confirmModalidad'),
  confirmServicio: document.getElementById('confirmServicio'),
  confirmTime: document.getElementById('confirmTime'),
  confirmPrice: document.getElementById('confirmPrice'),
};

function getCurrentDiagnosis() {
  const rule = DIAGNOSTIC_RULES[state.servicio];
  const equipoLabel = LABELS.equipo[state.equipo];
  const escenarioLabel = LABELS.escenario[state.escenario];
  const time = rule.times[state.escenario];
  const price = rule.prices[state.equipo][state.escenario];

  return {
    code: rule.code,
    title: rule.title,
    equipoLabel,
    escenarioLabel,
    subtitle: `${equipoLabel} · ${rule.baseDesc}`,
    time,
    price,
    checklist: rule.checklist,
  };
}

function buildSummaryPlainText(diag, orderId = null, modalidad = null) {
  const lines = [
    orderId ? `Kerno Lab — Comprobante ${orderId} (${diag.code})` : `Kerno Lab — Simulación de Diagnóstico (${diag.code})`,
    `• Equipo: ${diag.equipoLabel}`,
    `• Servicio: ${diag.title} (${diag.escenarioLabel})`,
    modalidad ? `• Modalidad: ${modalidad}` : null,
    `• Tiempo estimado: ${diag.time}`,
    `• Rango referencial: ${diag.price}`,
  ].filter(Boolean);

  return lines.join('\n');
}

function syncUrlState() {
  const url = new URL(window.location.href);
  url.searchParams.set('equipo', state.equipo);
  url.searchParams.set('servicio', state.servicio);
  url.searchParams.set('escenario', state.escenario);
  window.history.replaceState({}, '', url);
}

function renderSimulator() {
  const diag = getCurrentDiagnosis();

  // Actualizar estado visual de los botones
  dom.selectorCards.forEach((btn) => {
    const group = btn.dataset.group;
    const isSelected = state[group] === btn.dataset.value;
    btn.classList.toggle('is-selected', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  // Actualizar tarjeta de resultado
  dom.diagCode.textContent = diag.code;
  dom.diagTitle.textContent = diag.title;
  dom.diagSubtitle.textContent = diag.subtitle;
  dom.diagTime.textContent = diag.time;
  dom.diagPrice.textContent = diag.price;

  dom.diagChecklist.innerHTML = diag.checklist
    .map((item) => `<li>${item}</li>`)
    .join('');

  // Actualizar enlace de WhatsApp
  const waText = encodeURIComponent(`Hola Kerno Lab, simulé este diagnóstico en la web:\n\n${buildSummaryPlainText(diag)}`);
  dom.whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;

  syncUrlState();
}

// Eventos de selección en el simulador
dom.selectorCards.forEach((btn) => {
  btn.addEventListener('click', () => {
    const { group, value } = btn.dataset;
    if (state[group] === value) return;
    state[group] = value;
    renderSimulator();
    trackEvent('simulator_change', { group, value });
  });
});

// Copiar resumen al portapapeles con feedback visual
async function copyTextWithFeedback(button, text, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = '¡Copiado!';
    setTimeout(() => {
      button.textContent = defaultLabel;
    }, 2000);
  } catch {
    button.textContent = 'No se pudo copiar';
    setTimeout(() => {
      button.textContent = defaultLabel;
    }, 2000);
  }
}

dom.copySummaryBtn.addEventListener('click', () => {
  const diag = getCurrentDiagnosis();
  copyTextWithFeedback(dom.copySummaryBtn, buildSummaryPlainText(diag), 'Copiar Resumen');
  trackEvent('copy_diagnosis', { code: diag.code });
});

dom.whatsappLink.addEventListener('click', () => {
  trackEvent('whatsapp_handoff', { code: getCurrentDiagnosis().code });
});

// Navegación móvil
dom.navToggle.addEventListener('click', () => {
  const isOpen = dom.primaryNav.classList.toggle('is-open');
  dom.navToggle.setAttribute('aria-expanded', String(isOpen));
});

dom.primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    dom.primaryNav.classList.remove('is-open');
    dom.navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Modal: apertura, cierre y validación
function openRequestModal() {
  const diag = getCurrentDiagnosis();
  dom.modalDiagCode.textContent = diag.code;
  dom.modalSummaryText.textContent = `${diag.equipoLabel} · ${diag.title} · ${diag.escenarioLabel}`;
  dom.modalTime.textContent = diag.time;
  dom.modalPrice.textContent = diag.price;

  dom.modalFormView.hidden = false;
  dom.modalConfirmView.hidden = true;
  clearFormErrors();

  dom.modal.showModal();
  document.getElementById('inputNombre').focus();
  trackEvent('open_request_modal', { code: diag.code });
}

function closeRequestModal() {
  dom.modal.close();
  dom.openModalBtn.focus();
}

dom.openModalBtn.addEventListener('click', openRequestModal);
dom.closeModalBtn.addEventListener('click', closeRequestModal);
dom.cancelModalBtn.addEventListener('click', closeRequestModal);
dom.closeConfirmBtn.addEventListener('click', closeRequestModal);
dom.doneModalBtn.addEventListener('click', closeRequestModal);

// Cerrar al hacer clic fuera de la tarjeta del modal
dom.modal.addEventListener('click', (event) => {
  if (event.target === dom.modal) {
    closeRequestModal();
  }
});

function setFieldError(fieldName, errorId, hasError) {
  const wrapper = dom.requestForm.querySelector(`[data-field="${fieldName}"]`);
  const errorEl = document.getElementById(errorId);
  if (wrapper) wrapper.classList.toggle('has-error', hasError);
  if (errorEl) errorEl.hidden = !hasError;
}

function clearFormErrors() {
  setFieldError('nombre', 'errorNombre', false);
  setFieldError('correo', 'errorCorreo', false);
  setFieldError('telefono', 'errorTelefono', false);
  setFieldError('modalidad', 'errorModalidad', false);
  setFieldError('consentimiento', 'errorConsent', false);
}

[
  ['inputNombre', 'nombre', 'errorNombre'],
  ['inputCorreo', 'correo', 'errorCorreo'],
  ['inputTelefono', 'telefono', 'errorTelefono'],
  ['inputModalidad', 'modalidad', 'errorModalidad'],
  ['inputConsent', 'consentimiento', 'errorConsent'],
].forEach(([inputId, fieldName, errorId]) => {
  const el = document.getElementById(inputId);
  if (!el) return;
  const eventType = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
  el.addEventListener(eventType, () => setFieldError(fieldName, errorId, false));
});


dom.requestForm.addEventListener('submit', (event) => {
  event.preventDefault();
  clearFormErrors();

  const nombre = document.getElementById('inputNombre').value.trim();
  const correo = document.getElementById('inputCorreo').value.trim();
  const telefono = document.getElementById('inputTelefono').value.trim();
  const modalidad = document.getElementById('inputModalidad').value;
  const consent = document.getElementById('inputConsent').checked;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let isValid = true;

  if (nombre.length < 2) {
    setFieldError('nombre', 'errorNombre', true);
    isValid = false;
  }
  if (!emailRegex.test(correo)) {
    setFieldError('correo', 'errorCorreo', true);
    isValid = false;
  }
  if (telefono.length < 7) {
    setFieldError('telefono', 'errorTelefono', true);
    isValid = false;
  }
  if (!modalidad) {
    setFieldError('modalidad', 'errorModalidad', true);
    isValid = false;
  }
  if (!consent) {
    setFieldError('consentimiento', 'errorConsent', true);
    isValid = false;
  }

  if (!isValid) return;

  // Generar comprobante simulado
  const diag = getCurrentDiagnosis();
  const randomSeq = String(Math.floor(100 + Math.random() * 900));
  const orderCode = `#KL-2026-${randomSeq}`;

  state.lastOrder = {
    orderCode,
    diag,
    modalidad,
  };

  dom.confirmOrderCode.textContent = orderCode;
  dom.confirmEquipo.textContent = diag.equipoLabel;
  dom.confirmModalidad.textContent = modalidad;
  dom.confirmServicio.textContent = `${diag.title} · ${diag.escenarioLabel}`;
  dom.confirmTime.textContent = diag.time;
  dom.confirmPrice.textContent = diag.price;

  dom.modalFormView.hidden = true;
  dom.modalConfirmView.hidden = false;
  dom.requestForm.reset();

  trackEvent('submit_request', { orderCode, code: diag.code, modalidad });
});

dom.copyReceiptBtn.addEventListener('click', () => {
  if (!state.lastOrder) return;
  const { orderCode, diag, modalidad } = state.lastOrder;
  copyTextWithFeedback(
    dom.copyReceiptBtn,
    buildSummaryPlainText(diag, orderCode, modalidad),
    'Copiar comprobante'
  );
});

// Inicializar renderizado
renderSimulator();

// Acordeón FAQ: al abrir uno, cierra los demás
const faqItems = document.querySelectorAll('#faqList .faq-item');

faqItems.forEach((currentItem) => {
  currentItem.addEventListener('toggle', () => {
    if (!currentItem.open) return;

    faqItems.forEach((otherItem) => {
      if (otherItem !== currentItem && otherItem.open) {
        otherItem.open = false;
      }
    });

    const questionText = currentItem.querySelector('.faq-question span')?.textContent?.trim();
    if (questionText) {
      trackEvent('faq_open', { question: questionText });
    }
  });
});

// Subir hasta el inicio real al pulsar enlaces a #top
document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.location.hash) {
      const cleanUrl = window.location.href.replace(/#top$/, '');
      window.history.replaceState({}, '', cleanUrl);
    }
  });
});