(function () {
    const boundSubmitButtons = new WeakSet();
    let updaterBound = false;

    class AndAnotherOne {
        /** @type {HTMLButtonElement} */
        static #moar = null;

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

        /** @returns {HTMLButtonElement} */
        static #clone() {
            const btn = document.getElementById("txt2img_upscale");
            const moar = btn.cloneNode(false);
            this.#moar = moar;

            moar.textContent = "Upscale";
            moar.id = `${btn.id}_moar`;
            moar.removeAttribute("title");
            moar.style.border = "none";
            moar.onclick = () => { btn.click(); };
            return moar;
        }

        static #butt() {
            const btn = this.#clone();

            btn.style.position = "relative";
            btn.style.minHeight = "2.5em";
            btn.style.width = "60%";
            btn.style.left = "20%";
            btn.style.margin = "1em 0em 0em 0em";

            const tab = document.getElementById("tab_txt2img");
            tab?.appendChild(btn);
        }

        static #result() {
            const btn = this.#clone();

            btn.style.position = "relative";
            btn.style.minHeight = "2.5em";
            btn.style.width = "80%";
            btn.style.left = "10%";

            const box = document.getElementById("txt2img_results");
            box?.appendChild(btn);
        }

        static #fixed() {
            const btn = this.#clone();
            const corner = this.#parseCorner();

            btn.style.position = "fixed";
            btn.style.minHeight = "4em";
            btn.style.zIndex = "420";
            btn.style.width = "8em";

            if (corner.includes("Bottom")) btn.style.bottom = "2em";
            else btn.style.top = "2em";

            if (corner.includes("Right")) btn.style.right = "2em";
            else btn.style.left = "2em";

            const tab = document.getElementById("tab_txt2img");
            tab?.append(btn);
        }

        static init() {
            this.#moar?.remove();
            this.#moar = null;

            /** @type {string}: "Off" | "Bottom" | "Result" | "Floating" */
            const mode_upscale = this.#readRadioSetting("setting_moar_upscale", "moar_upscale", "Off");
            if (mode_upscale === "Off") return;

            if (!document.getElementById("txt2img_upscale") || !document.getElementById("tab_txt2img")) return;

            switch (mode_upscale) {
                case "Bottom":
                    this.#butt();
                    break;
                case "Result":
                    this.#result();
                    break;
                case "Floating":
                    this.#fixed();
                    break;
            }

            if (!updaterBound) {
                updaterBound = true;
                onAfterUiUpdate(() => {
                    const interrupt = document.getElementById("txt2img_interrupt");
                    if (!this.#moar || !interrupt) return;
                    try {
                        this.#moar.style.visibility = uiElementIsVisible(interrupt) ? "hidden" : "unset";
                    } catch {
                        // Reload UI
                    }
                });
            }
        }
    }

    const bindSettingsSubmit = () => {
        const submit = document.getElementById("settings_submit");
        if (submit && !boundSubmitButtons.has(submit)) {
            boundSubmitButtons.add(submit);
            submit.addEventListener("click", () => { AndAnotherOne.init(); });
        }
    };

    const start = () => {
        AndAnotherOne.init();
        bindSettingsSubmit();
        if (typeof onElementMounted === "function") {
            onElementMounted("#txt2img_upscale", () => AndAnotherOne.init());
            onElementMounted("#settings_submit", () => bindSettingsSubmit());
        }
        onUiLoaded(() => {
            AndAnotherOne.init();
            bindSettingsSubmit();
        });
        window.onUiTabChange?.(() => {
            AndAnotherOne.init();
            bindSettingsSubmit();
        });
    };

    if (typeof onOptionsAvailable === "function") {
        onOptionsAvailable(start);
    } else {
        start();
    }
})();
