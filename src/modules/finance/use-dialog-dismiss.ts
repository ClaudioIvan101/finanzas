import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from "react";

type DialogPoint = Pick<MouseEvent<HTMLDialogElement>, "target" | "currentTarget" | "clientX" | "clientY">;

function isBackdrop({ target, currentTarget, clientX, clientY }: DialogPoint) {
  if (target !== currentTarget) return false;
  const { left, top, right, bottom } = currentTarget.getBoundingClientRect();
  return clientX < left || clientX >= right || clientY < top || clientY >= bottom;
}

export function useDialogDismiss(dismiss?: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const startedOutside = useRef(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return {
    ref,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      event.preventDefault();
      dismiss?.();
    },
    // A drag from a child to the backdrop can produce a click on the dialog itself.
    onPointerDownCapture(event: DialogPoint) {
      startedOutside.current = !!dismiss && isBackdrop(event);
    },
    onPointerCancelCapture() {
      startedOutside.current = false;
    },
    onClick(event: DialogPoint) {
      const shouldDismiss = startedOutside.current && isBackdrop(event);
      startedOutside.current = false;
      if (shouldDismiss) dismiss?.();
    },
  };
}
