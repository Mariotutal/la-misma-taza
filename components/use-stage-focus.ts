import { useEffect, useRef } from "react";

export function useStageFocus<Element extends HTMLElement = HTMLHeadingElement>(stage: string) {
  const target = useRef<Element>(null);
  const requestedStage = useRef<string | null>(null);

  useEffect(() => {
    if (requestedStage.current !== stage) return;
    requestedStage.current = null;
    target.current?.focus();
  }, [stage]);

  return { target, requestedStage };
}
