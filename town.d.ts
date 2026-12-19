export interface Site { name: string; x: number; y: number; z: number; note: string; range: number }
export function buildTown(): { shadows: Uint8Array; points: Float32Array; colors: Float32Array; sites: Site[]; parts: {name:string;start:number}[] }
