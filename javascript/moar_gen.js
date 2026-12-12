(function () {
    const boundSubmitButtons = new WeakSet();
    let updaterBound = false;

    class AnotherOne {
        /** @param {string} elemId @param {string} optKey @param {string} fallback @returns {string} */
        static #readRadioSetting(elemId, optKey, fallback) {
            const container = document.getElementById(elemId);
            if (container) {
                const checked = container.querySelector('input[type="radio"]:checked');
                if (checked) {
                    const span = checked.closest("label")?.querySelector("span");
                    const txt = (span ? span.textContent : checked.value)?.trim();
                    if (txt) return txt;
                }
                const selectedSpan = container.querySelector("label.selected span");
                if (selectedSpan?.textContent?.trim()) return selectedSpan.textContent.trim();
            }
            if (typeof opts === "object" && opts && opts[optKey]) {
                return String(opts[optKey]).trim();
            }
            return fallback;
        }

        /** @returns {string} "Bottom-Right" | "Bottom-Left" | "Top-Right" | "Top-Left" */
        static #parseCorner() {
            return this.#readRadioSetting("setting_moar_floating", "moar_floating", "Bottom-Right");
        }

        /** @param {string} mode @returns {HTMLButtonElement} */
        static #clone(mode) {
            const generate = document.getElementById(`${mode}_generate`);
            const interrupt = document.getElementById(`${mode}_interrupt`);
            const moar = generate.cloneNode(false);

            moar.textContent = "Generate";
            moar.id = `${generate.id}_moar`;
            moar.removeAttribute("title");
            moar.style.border = "none";
            moar.onclick = () => {
                if (moar.textContent === "Interrupt") interrupt?.click();
                else generate.click();
            };
            return moar;
        }

        /** @param {HTMLButtonElement} btn @param {string} mode */
        static #butt(btn, mode) {
            btn.style.position = "relative";
            btn.style.minHeight = "2.5em";
            btn.style.width = "60%";
            btn.style.left = "20%";
            btn.style.margin = "1em 0em 0em 0em";

            const tab = document.getElementById(`tab_${mode}`);
            tab?.appendChild(btn);
        }

        /** @param {HTMLButtonElement} btn @param {string} mode */
        static #result(btn, mode) {
            btn.style.position = "relative";
            btn.style.minHeight = "2.5em";
            btn.style.width = "80%";
            btn.style.left = "10%";

            const box = document.getElementById(`${mode}_results`);
            box?.appendChild(btn);
        }

        /** @param {HTMLButtonElement} btn @param {string} mode */
        static #fixed(btn, mode) {
            const corner = this.#parseCorner();

            btn.style.position = "fixed";
            btn.style.minHeight = "4em";
            btn.style.zIndex = "420";
            btn.style.width = "8em";

            if (corner.includes("Bottom")) btn.style.bottom = "6em";
            else btn.style.top = "6em";

            if (corner.includes("Right")) btn.style.right = "2em";
            else btn.style.left = "2em";

            const tab = document.getElementById(`tab_${mode}`);
            tab?.append(btn);
        }

        static #syncInterruptStates() {
            for (const mode of ["txt2img", "img2img", "extras"]) {
                const btn = document.getElementById(`${mode}_generate_moar`);
                const interrupt = document.getElementById(`${mode}_interrupt`);
                if (!btn || !interrupt) continue;
                try {
                    if (uiElementIsVisible(interrupt) && btn.textContent === "Generate") {
                        btn.textContent = "Interrupt";
                        btn.style.background = getComputedStyle(interrupt).background;
                    }
                    if (!uiElementIsVisible(interrupt) && btn.textContent === "Interrupt") {
                        btn.textContent = "Generate";
                        btn.style.background = "";
                    }
                } catch {
                    // Reload UI
                }
            }
        }

        static init() {
            for (const mode of ["txt2img", "img2img", "extras"]) {
                document.getElementById(`${mode}_generate_moar`)?.remove();
            }

            /** @type {string} - "Off" | "Bottom" | "Result" | "Floating" */
            const mode_generate = this.#readRadioSetting("setting_moar_generate", "moar_generate", "Off");
            if (mode_generate === "Off") return;

            for (const mode of ["txt2img", "img2img", "extras"]) {
                const generate = document.getElementById(`${mode}_generate`);
                const tab = document.getElementById(`tab_${mode}`);
                if (!generate || !tab) continue;

                const btn = this.#clone(mode);
                switch (mode_generate) {
                    case "Bottom":
                        this.#butt(btn, mode);
                        break;
                    case "Result":
                        this.#result(btn, mode);
                        break;
                    case "Floating":
                        this.#fixed(btn, mode);
                        break;
                }
            }

            if (!updaterBound) {
                updaterBound = true;
                onAfterUiUpdate(() => this.#syncInterruptStates());
            }
        }
    }

    const bindSettingsSubmit = () => {
        const submit = document.getElementById("settings_submit");
        if (submit && !boundSubmitButtons.has(submit)) {
            boundSubmitButtons.add(submit);
            submit.addEventListener("click", () => { AnotherOne.init(); });
        }
    };

    const start = () => {
        AnotherOne.init();
        bindSettingsSubmit();
        if (typeof onElementMounted === "function") {
            onElementMounted("#txt2img_generate, #img2img_generate, #extras_generate", () => AnotherOne.init());
            onElementMounted("#settings_submit", () => bindSettingsSubmit());
        }
        onUiLoaded(() => {
            AnotherOne.init();
            bindSettingsSubmit();
        });
        window.onUiTabChange?.(() => {
            AnotherOne.init();
            bindSettingsSubmit();
        });
    };

    if (typeof onOptionsAvailable === "function") {
        onOptionsAvailable(start);
    } else {
        start();
    }
})();
