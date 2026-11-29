(() => {
  const root = document.querySelector('#simulator');
  const scenarios = JSON.parse(document.querySelector('#scenario-data').textContent);
  const find = selector => root.querySelector(selector);
  const fields = [...root.querySelectorAll('.record dd')];
  const steps = ['Mensagem recebida', 'Triagem em andamento', 'Sua equipe assumiu'];
  const controls = find('#choices div');
  const thread = find('#messages');
  let scenario = scenarios[0];
  let step = 0;
  let choice = null;

  function buildChoices() {
    controls.replaceChildren(...scenario.choices.map((item, index) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'preference';
      input.value = index;
      const text = document.createElement('span');
      text.textContent = item.label;
      label.append(input, text);
      return label;
    }));
  }

  function showMessages(messages) {
    // Manter as bolhas anteriores evita repetir a animação do histórico.
    messages.forEach(([author, content], index) => {
      const previous = thread.children[index];
      if (previous?.lastElementChild.textContent === content) return;
      const bubble = document.createElement('div');
      bubble.className = 'bubble ' + (author === 'Pessoa' ? 'client' : 'staff');
      const heading = document.createElement('b');
      heading.textContent = author;
      const words = document.createElement('p');
      words.textContent = content;
      bubble.append(heading, words);
      if (previous) previous.replaceWith(bubble);
      else thread.append(bubble);
    });
    while (thread.children.length > messages.length) thread.lastElementChild.remove();
  }

  function render({ focus = false, announce = true } = {}) {
    const selected = scenario.choices[choice];
    const messages = [['Pessoa', scenario.incoming]];
    if (step > 0) messages.push(['Agente de IA', scenario.question]);
    if (selected) messages.push(['Pessoa', selected.message]);
    if (step === 2) messages.push(['Equipe', selected.human]);
    showMessages(messages);
    find('#phone-title').textContent = scenario.name;
    find('#stage-title').textContent = steps[step];
    find('#owner').textContent = ['Entrada', 'Com a IA', 'Com uma pessoa'][step];
    const context = step === 0 ? scenario.incoming : step === 1 ? scenario.question : 'A equipe recebeu a ficha e continua a conversa pelo Feed Hub.';
    find('#context').textContent = context;
    const values = [
      scenario.request, selected?.preference ?? 'Ainda não informada',
      selected?.missing ?? ['Preferência da pessoa', 'Resposta à pergunta da IA'][step],
      selected?.next ?? (step === 0 ? 'Entender o pedido' : 'Aguardar a preferência')
    ];
    fields.forEach((field, i) => {
      if (field.textContent === values[i]) return;
      field.textContent = values[i];
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        field.animate([{ opacity: .45, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
      }
    });
    [...find('.progress').children].forEach((node,i) => {
      if (i===step) node.setAttribute('aria-current','step');
      else node.removeAttribute('aria-current');
      node.classList.toggle('passed',i<step);
    });
    find('#choices').hidden = step !== 1;
    [...controls.querySelectorAll('input')].forEach((input,i) => { input.checked = i === choice; });
    find('#human').hidden = step !== 2;
    find('#human').textContent = step === 2 ? 'Equipe · “'+selected.human+'”' : '';
    find('#advance').textContent = ['Ver a triagem →','Assumir no Hub →','Recomeçar este pedido'][step];
    find('#advance').disabled = step === 1 && !selected;
    find('#back').hidden = step === 0;
    root.dataset.step = String(step+1);
    if (focus) find('#stage-title').focus();
    if (announce) find('#announcement').textContent = [scenario.name, 'Etapa '+(step+1)+' de 3', steps[step], selected?.preference, values[3]].filter(Boolean).join('. ');
  }

  root.addEventListener('change', event => {
    const input = event.target;
    if (input.name === 'scenario') {
      scenario = scenarios[Number(input.value)];
      step = 0;
      choice = null;
      buildChoices();
    } else if (input.name === 'preference') {
      choice = Number(input.value);
    } else return;
    render();
  });
  find('#advance').addEventListener('click', () => {
    if (step === 1 && choice === null) return;
    step = (step + 1) % 3;
    if (step === 0) choice = null;
    render({ focus:true });
  });
  find('#back').addEventListener('click', () => {
    step = Math.max(0, step - 1);
    if (step === 0) choice = null;
    render({ focus:true });
  });
  buildChoices();
  root.hidden = false;
  render({ announce:false });
})();
