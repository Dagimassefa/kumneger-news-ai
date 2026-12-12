"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Stops the enclosing <form> from submitting while an upload is still in flight,
 * so images that have not finished uploading are never silently dropped.
 * React 19 form actions do not run when the submit event is default-prevented.
 */
export function useBlockSubmitWhileUploading(
  elementRef: RefObject<HTMLElement | null>,
  isUploading: boolean,
  onBlocked: () => void
) {
  const stateRef = useRef({ isUploading, onBlocked });
  stateRef.current = { isUploading, onBlocked };

  useEffect(() => {
    const form = elementRef.current?.closest("form");
    if (!form) {
      return;
    }

    function handleSubmit(event: SubmitEvent) {
      if (stateRef.current.isUploading) {
        event.preventDefault();
        event.stopImmediatePropagation();
        stateRef.current.onBlocked();
      }
    }

    form.addEventListener("submit", handleSubmit, { capture: true });
    return () => form.removeEventListener("submit", handleSubmit, { capture: true });
  }, [elementRef]);
}
