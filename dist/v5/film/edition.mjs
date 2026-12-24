// Version 5 is the packaged diorama campaign. tools/stage-diorama.mjs marks its
// pages, and the shared players ask here before loading the new performance, so
// the other editions are untouched.
export function isV5(){
 return globalThis.document?.documentElement?.dataset?.cinema==='v5';
}
