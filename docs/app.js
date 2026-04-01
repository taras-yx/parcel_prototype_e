const screens = [...document.querySelectorAll('[data-screen]')];
const sheetLayer = document.querySelector('[data-sheet-layer]');
const sheets = [...document.querySelectorAll('[data-sheet]')];
const backButtons = [...document.querySelectorAll('[data-back]')];
const sizeModeButtons = [...document.querySelectorAll('[data-size-mode]')];
const sizePanels = [...document.querySelectorAll('[data-size-panel]')];
const sizeCards = [...document.querySelectorAll('.size-card[data-size]')];
const pickupCards = [...document.querySelectorAll('[data-pickup-role]')];
const pickupConfirmButtons = [...document.querySelectorAll('[data-pickup-confirm]')];
const switches = [...document.querySelectorAll('.switch')];

const state = {
  currentScreen: 'step1',
  history: ['step1'],
  sizeMode: 'preset',
  selectedSize: 'S',
  selectedWeight: 'Менше 5 кг',
  selectedTemplate: 'Обрати шаблон',
  pickup: {
    sender: '',
    receiver: '',
  },
  activeSheet: null,
};

const els = {
  declaredValue: document.querySelector('#declaredValue'),
  description: document.querySelector('#parcelDescription'),
  weightTrigger: document.querySelector('[data-weight-trigger]'),
  templateTrigger: document.querySelector('[data-template-trigger]'),
  continueStep2: document.querySelector('[data-continue-step2]'),
  summaryDescription: document.querySelector('[data-summary-description]'),
  summarySize: document.querySelector('[data-summary-size]'),
  reviewDescription: document.querySelector('[data-review-description]'),
  reviewSize: document.querySelector('[data-review-size]'),
  reviewLocation: document.querySelector('[data-review-location]'),
  reviewTemplate: document.querySelector('[data-review-template]'),
  reviewWeight: document.querySelector('[data-review-weight]'),
  reviewSender: document.querySelector('[data-review-sender]'),
};

function showScreen(name, pushHistory = true) {
  screens.forEach((screen) => {
    screen.classList.toggle('is-active', screen.dataset.screen === name);
  });

  if (pushHistory && state.currentScreen !== name) {
    state.history.push(name);
  }

  state.currentScreen = name;
}

function goBack() {
  closeSheet();

  if (state.history.length > 1) {
    state.history.pop();
    const previous = state.history[state.history.length - 1];
    showScreen(previous, false);
  }
}

function openSheet(id) {
  const sheet = document.getElementById(id);
  if (!sheet) return;

  state.activeSheet = id;
  sheetLayer.hidden = false;
  sheetLayer.classList.add('is-open');
  sheets.forEach((item) => item.classList.toggle('is-open', item === sheet));
}

function closeSheet() {
  state.activeSheet = null;
  sheetLayer.classList.remove('is-open');
  sheets.forEach((item) => item.classList.remove('is-open'));
  window.setTimeout(() => {
    if (!state.activeSheet) {
      sheetLayer.hidden = true;
    }
  }, 220);
}

function setSizeMode(mode) {
  state.sizeMode = mode;
  sizeModeButtons.forEach((button) => {
    const active = button.dataset.sizeMode === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
  });
  sizePanels.forEach((panel) => {
    panel.classList.toggle('is-active', panel.dataset.sizePanel === mode);
  });
}

function setSelectedSize(value) {
  state.selectedSize = value;
  sizeCards.forEach((card) => {
    card.classList.toggle('is-selected', card.dataset.size === value);
  });
  updateSummaries();
}

function updatePickupButtons(role) {
  const enabled = Boolean(state.pickup[role]);
  const button = document.querySelector(`[data-pickup-confirm="${role}"]`);
  if (!button) return;
  button.disabled = !enabled;
  button.classList.toggle('is-disabled', !enabled);
}

function updateStep2Continue() {
  const enabled = Boolean(state.pickup.sender && state.pickup.receiver);
  els.continueStep2.disabled = !enabled;
  els.continueStep2.classList.toggle('is-disabled', !enabled);
}

function updateLocationText(role) {
  const text = state.pickup[role];
  if (!text) return;
  const trigger = document.querySelector(`[data-location-text="${role}"]`);
  const summary = document.querySelector(`[data-location-summary="${role}"]`);
  if (trigger) trigger.textContent = text;
  if (summary) summary.textContent = text;
}

function selectedSizeLabel() {
  const labels = {
    XS: 'XS (документи) до 10 х 10 х 10',
    S: 'S (мала) до 10 х 10 х 10',
    M: 'M (середня) до 10 х 10 х 10',
    L: 'L (велика) до 10 х 10 х 10',
    XL: 'XL (найбільша) до 10 х 10 х 10',
  };

  if (state.sizeMode === 'manual') {
    const length = document.querySelector('#lengthInput').value || '0';
    const width = document.querySelector('#widthInput').value || '0';
    const height = document.querySelector('#heightInput').value || '0';
    return `Вручну ${length} x ${width} x ${height} см`;
  }

  return labels[state.selectedSize] || labels.S;
}

function updateSummaries() {
  const description = els.description.value.trim() || 'Одяг, речі';
  const size = selectedSizeLabel();
  const location = state.pickup.receiver || 'Поштомат № 245';
  const sender = state.pickup.sender || 'Поштомат № 123';

  els.summaryDescription.textContent = description;
  els.summarySize.textContent = size;
  els.reviewTemplate.textContent = state.selectedTemplate;
  els.reviewDescription.textContent = description;
  els.reviewWeight.textContent = state.selectedWeight;
  els.reviewSize.textContent = size.replace('до 10 х 10 х 10', '').trim();
  els.reviewLocation.textContent = location;
  els.reviewSender.textContent = sender;
}

function clearError(name) {
  const error = document.querySelector(`[data-error-for="${name}"]`);
  const input = document.getElementById(name);
  if (error) error.textContent = '';
  if (input) input.classList.remove('has-error');
}

function setError(name, message) {
  const error = document.querySelector(`[data-error-for="${name}"]`);
  const input = document.getElementById(name);
  if (error) error.textContent = message;
  if (input) input.classList.add('has-error');
}

function validateStep1() {
  let valid = true;

  if (!els.declaredValue.value.trim()) {
    setError('declaredValue', 'Вкажіть оголошену вартість');
    valid = false;
  } else {
    clearError('declaredValue');
  }

  if (!els.description.value.trim()) {
    setError('parcelDescription', 'Введіть опис посилки');
    valid = false;
  } else {
    clearError('parcelDescription');
  }

  return valid;
}

document.querySelectorAll('[data-open-sheet]').forEach((button) => {
  button.addEventListener('click', () => openSheet(button.dataset.openSheet));
});

document.querySelector('[data-close-sheet]').addEventListener('click', closeSheet);

backButtons.forEach((button) => button.addEventListener('click', goBack));

sizeModeButtons.forEach((button) => {
  button.addEventListener('click', () => setSizeMode(button.dataset.sizeMode));
});

sizeCards.forEach((card) => {
  card.addEventListener('click', () => setSelectedSize(card.dataset.size));
});

document.querySelectorAll('[data-screen-target]').forEach((button) => {
  button.addEventListener('click', () => showScreen(button.dataset.screenTarget));
});

document.querySelector('[data-continue-step1]').addEventListener('click', () => {
  if (!validateStep1()) return;
  updateSummaries();
  showScreen('step2');
});

document.querySelector('[data-continue-step2]').addEventListener('click', () => {
  if (els.continueStep2.disabled) return;
  showScreen('step3');
});

document.querySelector('[data-confirm-create]').addEventListener('click', () => {
  closeSheet();
  updateSummaries();
  showScreen('success');
});

document.querySelector('[data-scan-apply]').addEventListener('click', () => {
  setSizeMode('preset');
  setSelectedSize('S');
  goBack();
});

document.querySelectorAll('[data-template]').forEach((button) => {
  button.addEventListener('click', () => {
    state.selectedTemplate = button.dataset.template;
    document.querySelectorAll('[data-template]').forEach((item) => item.classList.toggle('is-selected', item === button));
    els.templateTrigger.textContent = state.selectedTemplate;

    if (state.selectedTemplate === 'Одяг, речі') {
      els.description.value = 'Одяг, речі';
      els.declaredValue.value = '500';
      setSelectedSize('S');
    }

    if (state.selectedTemplate === 'Документи') {
      els.description.value = 'Документи';
      els.declaredValue.value = '200';
      setSelectedSize('XS');
    }

    updateSummaries();
    if (state.currentScreen === 'templatePicker') {
      goBack();
    } else {
      closeSheet();
    }
  });
});

document.querySelectorAll('[data-weight]').forEach((button) => {
  button.addEventListener('click', () => {
    state.selectedWeight = button.dataset.weight;
    document.querySelectorAll('[data-weight]').forEach((item) => item.classList.toggle('is-selected', item === button));
    els.weightTrigger.textContent = state.selectedWeight;
    if (state.currentScreen === 'weightPicker') {
      goBack();
    } else {
      closeSheet();
    }
    updateSummaries();
  });
});

pickupCards.forEach((card) => {
  card.addEventListener('click', () => {
    const role = card.dataset.pickupRole;
    const value = card.dataset.pickupValue;
    document
      .querySelectorAll(`[data-pickup-role="${role}"]`)
      .forEach((item) => item.classList.toggle('is-selected', item === card));
    state.pickup[role] = value;
    updatePickupButtons(role);
  });
});

pickupConfirmButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const role = button.dataset.pickupConfirm;
    if (!state.pickup[role]) return;
    updateLocationText(role);
    updateStep2Continue();
    showScreen('step2');
  });
});

document.querySelectorAll('[data-recipient]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-recipient]').forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
  });
});

switches.forEach((button) => {
  button.addEventListener('click', () => {
    const next = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(next));
    button.classList.toggle('is-on', next);
  });
});

els.declaredValue.addEventListener('input', () => clearError('declaredValue'));
els.description.addEventListener('input', () => {
  clearError('parcelDescription');
  updateSummaries();
});

document.querySelectorAll('#lengthInput, #widthInput, #heightInput').forEach((input) => {
  input.addEventListener('input', updateSummaries);
});

updateSummaries();
updatePickupButtons('sender');
updatePickupButtons('receiver');
updateStep2Continue();
showScreen('step1', false);
