const demo = document.querySelector("[data-crm-demo]");
const requests = JSON.parse(document.getElementById("crm-requests").textContent);
const find = key => demo.querySelector("[data-crm-" + key + "]");
const choices = find("choices");
let scenario = 0;
let step = 0;
let selection = 0;

function bubble(speaker, message) {
  const box = document.createElement("div");
  box.className = speaker === "Cliente" ? "bubble" : "bubble staff";
  const label = document.createElement("b");
  label.textContent = speaker;
  box.append(label, message);
  return box;
}

function renderChoices() {
  const container = choices.querySelector("div");
  container.replaceChildren();
  requests[scenario].paths.forEach(({label}, i) => {
    const item = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "crm-path";
    radio.value = String(i);
    radio.checked = i === selection;
    const span = document.createElement("span");
    span.textContent = label;
    item.append(radio, span);
    container.append(item);
  });
}

function render(moveFocus = false) {
  const request = requests[scenario];
  const path = request.paths[selection];
  const stages = [request.initial, request.mid, path.end];
  const fields = [
    step ? path.label : request.name,
    step ? path.owner : request.owner,
    stages[step],
    [request.question, path.next, path.follow][step],
    step ? path.due : "A combinar",
    [request.proposal, request.progress, path.proposal][step]
  ];
  const chat = find("chat");
  chat.replaceChildren(bubble("Cliente",request.message),bubble("Atendimento",request.question));
  if (step) chat.append(bubble("Cliente", path.message));
  if (step === 2) chat.append(bubble("Comercial",path.reply));
  find("name").textContent = request.name;
  const stageTitle = find("stage");
  stageTitle.textContent = stages[step];
  find("ticket").textContent = request.name;
  demo.style.setProperty("--crm-step", String(step));
  demo.querySelectorAll(".crm-lane").forEach((lane,i)=>{
    lane.firstElementChild.textContent = stages[i];
    lane.toggleAttribute("data-current", i === step);
  });
  demo.querySelectorAll("[data-crm-field]").forEach((field,i)=>field.textContent = fields[i]);
  choices.hidden = step > 0;
  find("back").hidden = step === 0;
  find("next").textContent = request.actions[step] || "Recomeçar";
  find("status").textContent = request.name + ". " + stageTitle.textContent + ". " + fields[3] + ".";
  if (moveFocus) stageTitle.focus({preventScroll:true});
}

demo.addEventListener("change", event => {
  if (event.target.name === "crm-path") {
    selection = Number(event.target.value);
    return;
  }
  if (event.target.name === "crm-request") {
    scenario = Number(event.target.value);
    step = selection = 0;
    renderChoices();
    render();
  }
});
find("next").addEventListener("click", () => {
  step = (step + 1) % 3;
  if (!step) {
    selection = 0;
    renderChoices();
  }
  render(true);
});
find("back").addEventListener("click", () => {
  step = Math.max(0, step - 1);
  render(true);
});
renderChoices();
render();
demo.hidden = false;
