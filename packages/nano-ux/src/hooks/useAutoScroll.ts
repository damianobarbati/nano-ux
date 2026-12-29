"use client";

import React from "react";

export type AutoScrollOptions = {
  dependencies: React.DependencyList;
  resetKey?: unknown;
  threshold?: number;
};

export const useAutoScroll = <T extends HTMLElement = HTMLDivElement>({
  dependencies,
  resetKey,
  threshold = 48,
}: AutoScrollOptions) => {
  const container = React.useRef<T | null>(null);
  const following = React.useRef(true);
  const previousResetKey = React.useRef(resetKey);

  const scrollToBottom = React.useCallback(() => {
    const element = container.current;
    if (!following.current || !element) return;

    const { scrollHeight, clientHeight, scrollTop } = element;

    if (scrollTop < scrollHeight - clientHeight) {
      element.scrollTo({ top: scrollHeight, behavior: "instant" });
    }
  }, []);

  const ref = React.useCallback(
    (element: T | null) => {
      container.current = element;
      scrollToBottom();
    },
    [scrollToBottom],
  );

  const onScroll = React.useCallback(
    (event: { currentTarget: T }) => {
      const { scrollHeight, clientHeight, scrollTop } = event.currentTarget;

      following.current = scrollHeight - clientHeight - scrollTop < threshold;
    },
    [threshold],
  );

  React.useLayoutEffect(() => {
    if (!Object.is(previousResetKey.current, resetKey)) {
      previousResetKey.current = resetKey;
      following.current = true;
    }

    scrollToBottom();
  }, [resetKey, scrollToBottom, ...dependencies]);

  const result = { ref, onScroll };
  return result;
};
