export function createId() {
    // getRandomValues funciona também no acesso HTTP pela rede local do celular.
    return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, '0')).join('')
}
