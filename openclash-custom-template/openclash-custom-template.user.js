// ==UserScript==
// @name         OpenClash Custom Template Default
// @namespace    sl-userscripts
// @version      0.0.0
// @description  Fill the default URL when the OpenClash custom template field appears.
// @match        http://*/cgi-bin/luci/admin/services/openclash/config-subscribe-edit/*
// @match        https://*/cgi-bin/luci/admin/services/openclash/config-subscribe-edit/*
// @downloadURL  https://raw.githubusercontent.com/q32757468/sl-userscripts/main/openclash-custom-template/openclash-custom-template.user.js
// @updateURL    https://raw.githubusercontent.com/q32757468/sl-userscripts/main/openclash-custom-template/openclash-custom-template.user.js
// ==/UserScript==

(function () {
  "use strict";

  const customTemplateUrl =
    "https://raw.githubusercontent.com/q32757468/ACL4SSR-SL/master/Clash/config/ACL4SSR_SL_Online_Full.ini";

  const templateSelector =
    'select[name^="cbid.openclash."][name$=".template"]';
  const customTemplateInputSelector =
    'input[name^="cbid.openclash."][name$=".custom_template_url"]';
  const subscriptionConvertSelector =
    'input[type="checkbox"][name^="cbid.openclash."][name$=".sub_convert"]';

  const initializedInputs = new WeakSet();
  let shouldSelectCustomTemplate = false;

  const selectCustomTemplate = () => {
    if (!shouldSelectCustomTemplate) return;

    const template = document.querySelector(templateSelector);
    if (!template?.querySelector('option[value="0"]')) return;

    shouldSelectCustomTemplate = false;
    if (template.value === "0") {
      initializeCustomTemplateInput();
      return;
    }

    template.value = "0";
    template.dispatchEvent(new Event("input", { bubbles: true }));
    template.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const initializeCustomTemplateInput = () => {
    const template = document.querySelector(templateSelector);
    if (!template || template.value !== "0") return;

    const input = document.querySelector(customTemplateInputSelector);
    if (!input || initializedInputs.has(input)) return;

    initializedInputs.add(input);
    if (input.value) return;

    input.value = customTemplateUrl;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  document.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) {
      if (!event.target.matches(subscriptionConvertSelector)) return;

      shouldSelectCustomTemplate = event.target.checked;
      selectCustomTemplate();
      return;
    }

    if (
      event.target instanceof HTMLSelectElement &&
      event.target.matches(templateSelector)
    ) {
      initializeCustomTemplateInput();
    }
  });

  const handleMutations = () => {
    selectCustomTemplate();
    initializeCustomTemplateInput();
  };

  const observer = new MutationObserver(handleMutations);
  observer.observe(document.documentElement, { childList: true, subtree: true });

  initializeCustomTemplateInput();
})();
