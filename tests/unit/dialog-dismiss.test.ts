import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { useDialogDismiss } from "@/modules/finance/use-dialog-dismiss";

function setup() {
  const dismiss = vi.fn();
  let handlers!: ReturnType<typeof useDialogDismiss>;
  function Probe() {
    handlers = useDialogDismiss(dismiss);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  const dialog = {
    getBoundingClientRect: () => ({ left: 10, top: 10, right: 90, bottom: 90 }),
  } as HTMLDialogElement;
  const backdrop = { target: dialog, currentTarget: dialog, clientX: 5, clientY: 5 };
  const inside = { ...backdrop, clientX: 20, clientY: 20 };
  return { handlers, dismiss, backdrop, inside };
}

it("ignores a drag from dialog content to the backdrop even if click targets the dialog", () => {
  const { handlers, dismiss, backdrop, inside } = setup();
  handlers.onPointerDownCapture({ ...inside, target: new EventTarget() });
  handlers.onClick(backdrop);
  expect(dismiss).not.toHaveBeenCalled();
});

it("requires both ends on the backdrop, excluding dialog padding and canceled gestures", () => {
  const { handlers, dismiss, backdrop, inside } = setup();
  handlers.onPointerDownCapture(inside);
  handlers.onClick(backdrop);
  handlers.onPointerDownCapture(backdrop);
  handlers.onClick(inside);
  handlers.onPointerDownCapture(backdrop);
  handlers.onPointerCancelCapture();
  handlers.onClick(backdrop);
  expect(dismiss).not.toHaveBeenCalled();
  handlers.onPointerDownCapture(backdrop);
  handlers.onClick(backdrop);
  expect(dismiss).toHaveBeenCalledOnce();
});
