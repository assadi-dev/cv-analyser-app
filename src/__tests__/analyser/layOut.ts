import { vi } from "vitest"

/** jsdom lays nothing out: everything would pass for hidden, and never get the focus. */
export const layOut = () =>
  vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([new DOMRect()] as unknown as DOMRectList)
