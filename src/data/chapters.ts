export type Kind = 'city' | 'river' | 'hill' | 'palace' | 'harbor'
export interface Chapter {
  id: string
  /** journey progress (0..1) where the chapter begins */
  start: number
  kind: Kind
  sky: string
  ground: string
  fog: string
  palette: string[]
  crown: string
  /** building height range, spacing between buildings */
  h: [number, number]
  spacing: number
  cam: { dist: number; height: number; fov: number; look?: number }
}

export const CHAPTERS: Chapter[] = [
  { id: 'roots', start: 0, kind: 'city', sky: '#f4dcbc', ground: '#b9c98a', fog: '#f4dcbc',
    palette: ['#ead9bd', '#d9b99b', '#e6c9a8', '#f1e6cf'], crown: '#7fae6a', h: [5, 11], spacing: 11,
    cam: { dist: 5.4, height: 2.7, fov: 52 } },
  { id: 'ambition', start: 0.11, kind: 'city', sky: '#9fbbd8', ground: '#a7b0b8', fog: '#b4c8dc',
    palette: ['#8fa8c4', '#b8c6d6', '#6f86a3', '#dde5ee'], crown: '#6c9a7c', h: [16, 46], spacing: 9,
    cam: { dist: 6.2, height: 3.1, fov: 56, look: 2.6 } },
  { id: 'change', start: 0.23, kind: 'river', sky: '#c4e0ee', ground: '#6fb0cf', fog: '#d3e9f2',
    palette: ['#cfd8de'], crown: '#8cbf9c', h: [2, 4], spacing: 40,
    cam: { dist: 6.8, height: 3.4, fov: 60, look: 1.4 } },
  { id: 'diversity', start: 0.35, kind: 'city', sky: '#f0cdb3', ground: '#c9b38f', fog: '#f0d5c0',
    palette: ['#e86f5a', '#f2b84b', '#5aa9a3', '#8e6fc0', '#f2e2c4'], crown: '#8dae5f', h: [4, 10], spacing: 8,
    cam: { dist: 5.2, height: 2.6, fov: 54 } },
  { id: 'perspective', start: 0.47, kind: 'hill', sky: '#b9d3e6', ground: '#8fb67d', fog: '#cfe0ea',
    palette: ['#9aa89a', '#c9c2a8'], crown: '#4f8a5b', h: [2, 5], spacing: 26,
    cam: { dist: 6.6, height: 3.8, fov: 60, look: 2.2 } },
  { id: 'connection', start: 0.58, kind: 'city', sky: '#f2c9a0', ground: '#bfae8c', fog: '#f2d6b6',
    palette: ['#f0a35e', '#e5c07b', '#d98e73', '#f6e3c0'], crown: '#93a85f', h: [6, 16], spacing: 7,
    cam: { dist: 5.0, height: 2.5, fov: 54 } },
  { id: 'identity', start: 0.70, kind: 'palace', sky: '#e9d3c0', ground: '#c9b99a', fog: '#ecdccb',
    palette: ['#b5524a', '#8b6b4a', '#d8c6a4'], crown: '#5f8f5a', h: [3, 6], spacing: 16,
    cam: { dist: 6.0, height: 3.0, fov: 50, look: 1.9 } },
  { id: 'beyond', start: 0.82, kind: 'harbor', sky: '#9fdcee', ground: '#4fb3c7', fog: '#bfeaf3',
    palette: ['#f4f4f0', '#dfe9ee'], crown: '#6fbf8a', h: [3, 8], spacing: 22,
    cam: { dist: 6.8, height: 3.3, fov: 58, look: 1.7 } },
  { id: 'mywork', start: 0.93, kind: 'harbor', sky: '#cbe6f0', ground: '#8cc9d6', fog: '#d9eef4',
    palette: ['#f4f4f0'], crown: '#6fbf8a', h: [2, 4], spacing: 40,
    cam: { dist: 5.8, height: 2.8, fov: 52 } },
]

export function chapterIndexAt(t: number): number {
  let idx = 0
  for (let i = 0; i < CHAPTERS.length; i++) if (t >= CHAPTERS[i].start) idx = i
  return idx
}
