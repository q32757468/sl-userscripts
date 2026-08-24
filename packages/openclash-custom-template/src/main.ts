const customTemplateUrl =
  "https://raw.githubusercontent.com/q32757468/ACL4SSR-SL/master/Clash/config/ACL4SSR_SL_Online_Full.ini";

const templateSelector =
  'select[name^="cbid.openclash."][name$=".template"]';
const customTemplateInputSelector =
  'input[name^="cbid.openclash."][name$=".custom_template_url"]';

const initializedInputs = new WeakSet<HTMLInputElement>();

const initializeCustomTemplateInput = () => {
  const template = document.querySelector<HTMLSelectElement>(templateSelector);
  if (!template || template.value !== "0") return;

  const input = document.querySelector<HTMLInputElement>(
    customTemplateInputSelector
  );
  if (!input || initializedInputs.has(input)) return;

  initializedInputs.add(input);
  if (input.value) return;

  input.value = customTemplateUrl;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
};

document.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLSelectElement)) return;
  if (!event.target.matches(templateSelector)) return;

  initializeCustomTemplateInput();
});

const observer = new MutationObserver(initializeCustomTemplateInput);
observer.observe(document.documentElement, { childList: true, subtree: true });

initializeCustomTemplateInput();
