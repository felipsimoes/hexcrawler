import type { HexOrientation } from '../data/hex-layout'

export type { HexOrientation }

export interface FactionGoal {
  text: string
  clockSlots: number
}

export interface Faction {
  name: string
  resources: string[]
  goals: FactionGoal[]
}

export type ImageRotation = 0 | 90 | 180 | 270

export interface HexCell {
  id: number
  name: string
  description: string
  imageDataUrl: string | null
  /** Rotation applied to the hex's artwork, in degrees clockwise. */
  imageRotation?: ImageRotation
  /** Mirror the hex's artwork horizontally. */
  imageFlipH?: boolean
  /** Mirror the hex's artwork vertically. */
  imageFlipV?: boolean
  /** Optional nested hexcrawl map for this hex. */
  subMap?: HexCrawlerMap
}

export interface HexCrawlerMap {
  version: 1
  title: string
  hexes: HexCell[]
  encounters: string[]
  rumours: string[]
  factions: Faction[]
  /** Visual orientation of the hex grid for this map (defaults to pointy-top). */
  hexOrientation?: HexOrientation
}

export type AppMode = 'edit' | 'print'

/** Path of hex ids from root into nested sub-maps (empty = root map). */
export type MapPath = number[]

export interface PrintPage {
  map: HexCrawlerMap
  path: MapPath
  /** Human-readable trail, e.g. "Oakwood › Appleburgh" */
  label: string
}
