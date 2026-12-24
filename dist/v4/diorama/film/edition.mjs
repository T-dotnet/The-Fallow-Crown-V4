// V5 is V4 with its cut scenes performed again. Shared players ask here
// before loading the performance, so earlier editions are untouched.
export function isV5(){
 return globalThis.document?.documentElement?.dataset?.cinema==='v5';
}
