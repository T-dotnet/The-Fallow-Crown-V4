// The demo's entry point chooses a fixed scenario before any game code runs.
// URL options for campaign, preview and save management do not apply here.
export const demo=globalThis.document?.documentElement?.dataset?.edition==='glassfen';
export const demoReturn='./visit/';
