"use client";

import React from "react";
import { initNavScroll } from "../helpers/initNavScroll.ts";

export type AnchorScrollOptions = {
  initialScroll?: boolean;
  sections?: string[];
  syncHash?: boolean;
};

const autoSections = "section[id], h1[id], h2[id]";

export const useAnchorScroll = ({
  initialScroll = true,
  sections,
  syncHash = true,
}: AnchorScrollOptions = {}): void => {
  const ids = sections ? sections.join(" ") : null;

  React.useEffect(initNavScroll, []);

  React.useEffect(() => {
    if (!initialScroll) return;

    const target = document.getElementById(window.location.hash.slice(1));

    if (target) {
      target.scrollIntoView();
      return;
    }

    window.scrollTo(0, 0);
  }, [initialScroll]);

  React.useEffect(() => {
    if (!syncHash) return;

    const elements =
      ids === null
        ? Array.from(document.querySelectorAll(autoSections)).filter(
            (element) => !element.parentElement?.closest(autoSections),
          )
        : ids
            .split(" ")
            .map((id) => document.getElementById(id))
            .filter((element) => element !== null);

    if (!elements.length) return;

    let scrollFrame = 0;

    const updateFragment = () => {
      scrollFrame = 0;

      const atPageEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;

      const readingLine = Math.min(160, window.innerHeight * 0.4);

      const activeElement = atPageEnd
        ? elements.at(-1)
        : elements.findLast((element) => element.getBoundingClientRect().top <= readingLine);

      if (!activeElement) {
        if (window.location.hash)
          window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);

        return;
      }

      const activeSection = activeElement.closest("section");

      const currentTarget = document.getElementById(window.location.hash.slice(1));
      if (activeSection && currentTarget && activeSection.contains(currentTarget)) return;

      const url = new URL(window.location.href);

      url.hash = activeElement.id;

      if (url.hash !== window.location.hash) window.history.replaceState(window.history.state, "", url);
    };

    const handleScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateFragment);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(scrollFrame);
    };
  }, [ids, syncHash]);
};
