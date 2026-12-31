/** The look every list or panel that opens next to its trigger shares: select, menu, popover. */
export const popupSurface =
  "origin-(--transform-origin) rounded-[15px] border-2 border-contour bg-popover p-1.5 text-popover-foreground shadow-md outline-none duration-bref ease-douce data-closed:pointer-events-none data-closed:duration-appui data-closed:ease-in data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"

/** One line of such a list. The browser focus ring is replaced by the highlight. */
export const popupItem =
  "flex min-h-9 w-full cursor-pointer items-center rounded-[10px] px-2.5 py-1.5 text-left text-[15px] outline-none select-none doigt:min-h-11 doigt:text-base"
