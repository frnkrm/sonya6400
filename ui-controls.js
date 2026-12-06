/* Gleiche Auswahl per Touch und Tastatur. Der native Select hält den Formularwert. */
const UIControls = (() => {
  const groups = new WeakMap();

  function syncChoice(select, label) {
    label ||= document.getElementById(select.getAttribute("aria-labelledby")) || select.labels?.[0];
    if (!label.id) label.id = select.id + "-label";
    select.setAttribute("aria-labelledby", label.id);
    const options = Array.from(select.options).filter(option => !option.hidden);
    const useRadios = options.length >= 2 && options.length <= 4;
    let group = groups.get(select);
    select.hidden = useRadios;
    if (!useRadios) {
      if (group) group.hidden = true;
      if (label.tagName === "LABEL") label.htmlFor = select.id;
      return;
    }
    if (!group) {
      group = document.createElement("div");
      group.id = select.id + "-choices";
      group.className = "choice-chips";
      group.setAttribute("role", "radiogroup");
      select.after(group);
      groups.set(select, group);
      group.addEventListener("change", event => {
        if (!event.target.matches("input[type=radio]:checked")) return;
        select.value = event.target.value;
        select.dispatchEvent(new Event("change", {bubbles:true}));
        syncChoice(select, label);
      });
    }
    group.hidden = false;
    group.setAttribute("aria-labelledby", label.id);
    const signature = JSON.stringify(options.map(option => [option.value, option.textContent]));
    if (signature !== group.dataset.options) {
      const replacement = options.map((option, i) => {
        const wrapper = document.createElement("label");
        wrapper.className = "chip";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = select.name || select.id;
        input.value = option.value;
        input.id = select.id + "-radio-" + i;
        const caption = document.createElement("span");
        caption.textContent = option.textContent;
        wrapper.append(input, caption);
        return wrapper;
      });
      group.replaceChildren(...replacement);
      group.dataset.options = signature;
    }
    for (const [i, input] of Array.from(group.querySelectorAll("input")).entries()) {
      input.checked = options[i].selected;
      input.disabled = select.disabled || options[i].disabled;
      const hint = select.getAttribute("aria-describedby");
      if (hint) input.setAttribute("aria-describedby", hint);
      else input.removeAttribute("aria-describedby");
      if (input.checked && label.tagName === "LABEL") label.htmlFor = input.id;
    }
  }
  function displayValue(value) {
    return String(value).replace(/(\d)\.(?=\d)/g, "$1,").replace(/(^|[ (])-(?=\d)/g, "$1−");
  }
  return {syncChoice, displayValue};
})();
