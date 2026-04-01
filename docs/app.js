const pages = [...document.querySelectorAll('.page')];
const backButtons = [...document.querySelectorAll('[data-back]')];
const navTargets = [...document.querySelectorAll('[data-screen-target]')];
const sizeModeButtons = [...document.querySelectorAll('[data-size-mode]')];
const sizePanels = [...document.querySelectorAll('[data-size-panel]')];
const sizeCards = [...document.querySelectorAll('[data-size]')];
const templateCards = [...document.querySelectorAll('[data-template]')];
const weightRows = [...document.querySelectorAll('[data-weight]')];

const state = {
  current: 'step1',
  history: ['step1'],
  template: 'Обрати шаблон',
  weight: 'Менше 5 кг',
};

const templateLabel = document.querySelector('[data-template-label]');
const weightLabel = document.querySelector('[data-weight-label]');

function showPage(name, push = true) {
  pages.forEach((page) => page.classList.toggle('is-active', page.dataset.screen === name));
  if (push && state.current !== name) state.history.push(name);
  state.current = name;
}

function goBack() {
  if (state.history.length < 2) return;
  state.history.pop();
  showPage(state.history[state.history.length - 1], false);
}

backButtons.forEach((button) => button.addEventListener('click', goBack));

navTargets.forEach((button) => {
  button.addEventListener('click', () => showPage(button.dataset.screenTarget));
});

sizeModeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const mode = button.dataset.sizeMode;
    sizeModeButtons.forEach((item) => item.classList.toggle('is-active', item === button));
    sizePanels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.sizePanel === mode));
  });
});

sizeCards.forEach((button) => {
  button.addEventListener('click', () => {
    sizeCards.forEach((item) => item.classList.toggle('is-selected', item === button));
  });
});

templateCards.forEach((button) => {
  button.addEventListener('click', () => {
    state.template = button.dataset.template;
    templateLabel.textContent = state.template;
    goBack();
  });
});

weightRows.forEach((button) => {
  button.addEventListener('click', () => {
    state.weight = button.dataset.weight;
    weightLabel.textContent = state.weight;
    weightRows.forEach((item) => item.classList.toggle('is-selected', item === button));
    goBack();
  });
});
