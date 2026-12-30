/**
 * Where things are in the animation, before any movement. An element marked
 * `data-anchor="name"` gives its place: what flies from one scene to another
 * goes from an anchor to the next, whatever the width of the card.
 */
export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export type Anchors = Record<string, Box>

const NOWHERE: Box = { x: 0, y: 0, width: 0, height: 0 }

export const boxOf = (anchors: Anchors, name: string): Box => anchors[name] ?? NOWHERE

export const bottomOf = ({ y, height }: Box) => y + height

/** offsetLeft and offsetTop ignore transforms: the place is the same whatever the frame. */
export function measureAnchors(root: HTMLElement): Anchors {
  const anchors: Anchors = {}
  for (const element of root.querySelectorAll<HTMLElement>("[data-anchor]")) {
    let x = 0
    let y = 0
    for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
      // An offset starts inside the border of the parent.
      x += node.offsetLeft + (node === element ? 0 : node.clientLeft)
      y += node.offsetTop + (node === element ? 0 : node.clientTop)
    }
    anchors[element.dataset.anchor!] = { x, y, width: element.offsetWidth, height: element.offsetHeight }
  }
  return anchors
}

/** The transform that lays a box over another one, for an element whose origin is its top left corner. */
export function between(home: Box, from: Box, to: Box, ratio: number) {
  const at = (start: number, end: number) => start + (end - start) * ratio
  const scaleTo = (box: Box) => (home.height > 0 ? box.height / home.height : 1)
  return { x: at(from.x, to.x) - home.x, y: at(from.y, to.y) - home.y, scale: at(scaleTo(from), scaleTo(to)) }
}
