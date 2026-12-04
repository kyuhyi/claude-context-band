export type Row = { name: string; tokens: number; color: string; kind: string }
export type Snap = { used: number; max: number; percent: number; free: number; rows: Row[] }

declare module 'claude-code' {
  interface PluginState {
    'context-band': { snap: Snap | null }
  }
}
