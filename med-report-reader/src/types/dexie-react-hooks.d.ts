declare module 'dexie-react-hooks' {
    export function useLiveQuery<T>(querier: () => T | Promise<T>, deps?: any[], defaultResult?: T): T;
}
