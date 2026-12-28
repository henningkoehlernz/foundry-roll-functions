import { FunctionsConfigApp } from './functions-config.js';

const MODULE_ID = "roll-functions";
const REGISTERED_FUNCTIONS = new Set();

function syncDiceFunctions() {
  // 1. Remove functions previously registered by this module
  for (const name of REGISTERED_FUNCTIONS) {
    delete CONFIG.Dice.functions[name];
  }
  REGISTERED_FUNCTIONS.clear();

  // 2. Register current functions from the world setting
  const entries = game.settings.get(MODULE_ID, "customFunctions") ?? [];
  for (const { functionName, linearFactor, constantFactor } of entries) {
    const cleanName = functionName?.trim();
    if (!cleanName) continue;

    CONFIG.Dice.functions[cleanName] = (x) => {
      const value = Number(x) || 0;
      return Math.floor(linearFactor * value + constantFactor);
    };
    REGISTERED_FUNCTIONS.add(cleanName);
  }
}

Hooks.once("init", () => {
  const { ArrayField, SchemaField, StringField, NumberField } = foundry.data.fields;

  game.settings.register(MODULE_ID, "customFunctions", {
    scope: "world",
    config: false,
    type: new ArrayField(
      new SchemaField({
        functionName: new StringField({ required: true, blank: false, initial: "myFunc" }),
        linearFactor: new NumberField({ required: true, nullable: false, integer: false, initial: 1 }),
        constantFactor: new NumberField({ required: true, nullable: false, integer: false, initial: 0 })
      })
    ),
    default: [
      { functionName: "doublePlusOne", linearFactor: 2, constantFactor: 1 }
    ],
    // Re-sync automatically for all connected clients whenever the setting saves
    onChange: () => syncDiceFunctions()
  });

  game.settings.registerMenu(MODULE_ID, "customFunctionsMenu", {
    name: "Custom Functions",
    label: "Configure Functions",
    hint: "Add or remove function scaling rules.",
    icon: "fa-solid fa-function",
    type: FunctionsConfigApp,
    restricted: true
  });
});

// Populate CONFIG.Dice.functions once settings are ready
Hooks.once("ready", () => {
  syncDiceFunctions();
});
