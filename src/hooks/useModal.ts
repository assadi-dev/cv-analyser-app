"use client"

import { useState, useCallback } from "react"

interface ModalState<T = undefined> {
  isOpen: boolean
  props: T | undefined
  locked: boolean
}

interface UseModalOptions {
  /** Neither a click outside nor Escape closes the modal. Pass it on to `Modal`. */
  locked?: boolean
}

export function useModal<T = undefined>(options: UseModalOptions = {}) {
  const [state, setState] = useState<ModalState<T>>({
    isOpen: false,
    props: undefined,
    locked: options.locked ?? false,
  })

  const open = useCallback((props?: T) => {
    setState((prev) => ({ ...prev, isOpen: true, props }))
  }, [])

  const close = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false, props: undefined }))
  }, [])

  return {
    isOpen: state.isOpen,
    modalProps: state.props,
    locked: state.locked,
    open,
    close,
  }
}
