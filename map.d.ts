import type { Site } from './town'
export const vertexShader: string
export const fragmentShader: string
export function mountMap(canvas: HTMLCanvasElement, root: HTMLElement, sites: Site[], render: (camera:number[], aspect:number, night:number)=>void): ()=>void
