const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const MODULE_ID = "roll-functions";

export class FunctionsConfigApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-functions-config`,
    tag: "form",
    window: {
      title: "Configure Custom Functions",
      icon: "fa-solid fa-function",
      resizable: true
    },
    position: {
      width: 520
    },
    form: {
      handler: FunctionsConfigApp.#onSubmit,
      closeOnSubmit: true
    },
    actions: {
      addRow: FunctionsConfigApp.#onAddRow,
      deleteRow: FunctionsConfigApp.#onDeleteRow
    }
  };

  static PARTS = {
    form: {
      template: `modules/${MODULE_ID}/templates/functions-config.hbs`
    },
    footer: {
      template: "templates/generic/form-footer.hbs"
    }
  };

  #entries = null;

  async _prepareContext(options) {
    if (!this.#entries) {
      this.#entries = foundry.utils.deepClone(game.settings.get(MODULE_ID, "customFunctions"));
    }
    return {
      entries: this.#entries,
      buttons: [
        { type: "submit", icon: "fa-solid fa-save", label: "Save Changes" }
      ]
    };
  }

  #syncFormState() {
    if (!this.element) return;
    const formData = new foundry.applications.ux.FormDataExtended(this.element);
    const expanded = foundry.utils.expandObject(formData.object);
    this.#entries = Object.values(expanded.entries ?? {}).map((row) => ({
      functionName: String(row.functionName ?? ""),
      linearFactor: Number.parseFloat(row.linearFactor, 10) || 1,
      constantFactor: Number.parseFloat(row.constantFactor, 10) || 0
    }));
  }

  static #onAddRow(event, target) {
    this.#syncFormState();
    this.#entries.push({ functionName: "", linearFactor: 1, constantFactor: 0 });
    this.render();
  }

  static #onDeleteRow(event, target) {
    this.#syncFormState();
    const index = Number(target.dataset.index);
    this.#entries.splice(index, 1);
    this.render();
  }

  static async #onSubmit(event, form, formData) {
    const expanded = foundry.utils.expandObject(formData.object);
    const cleaned = Object.values(expanded.entries ?? {}).map((row) => ({
      functionName: String(row.functionName ?? "").trim(),
      linearFactor: Number.parseFloat(row.linearFactor, 10) || 1,
      constantFactor: Number.parseFloat(row.constantFactor, 10) || 0
    }));

    await game.settings.set(MODULE_ID, "customFunctions", cleaned);
  }
}

