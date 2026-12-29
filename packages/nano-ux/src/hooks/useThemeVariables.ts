"use client";

import * as React from "react";
import { getThemeColor } from "../components/themeColor.ts";

export type ThemeVariables = Record<string, string>;

type ThemeVariablesInput = {
  element: HTMLElement;
};

const readThemeVariables = ({ element }: ThemeVariablesInput): ThemeVariables => {
  const computed = getComputedStyle(element);
  const variables: ThemeVariables = {};

  for (let index = 0; index < computed.length; index++) {
    const name = computed[index];
    if (!name.startsWith("--")) continue;

    const value = computed.getPropertyValue(name).trim();

    variables[name] = CSS.supports("color", value) ? getThemeColor(name, element) : value;
  }

  return variables;
};

type UseThemeVariablesInput = {
  element?: HTMLElement | null;
};

export const useThemeVariables = ({ element }: UseThemeVariablesInput = {}): ThemeVariables => {
  const [variables, setVariables] = React.useState<ThemeVariables>({});

  React.useEffect(() => {
    const target = element ?? document.documentElement;

    const update = () => setVariables(readThemeVariables({ element: target }));

    update();

    const observer = new MutationObserver(update);

    observer.observe(document.documentElement, {
      attributeFilter: ["class", "style"],
      attributes: true,
    });

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    colorScheme.addEventListener("change", update);

    return () => {
      observer.disconnect();
      colorScheme.removeEventListener("change", update);
    };
  }, [element]);

  return variables;
};
