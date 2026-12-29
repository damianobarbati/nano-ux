"use client";

import cx from "clsx-tw";
import * as React from "react";
import * as z from "zod/mini";

export const FadeInPropsSchema = z.object({
  className: z.optional(z.string()),
});

export type FadeInProps = z.infer<typeof FadeInPropsSchema> & React.ComponentPropsWithoutRef<"section">;

export const FadeIn = ({ children, className, ...sectionProps }: FadeInProps) => {
  const section = React.useRef<HTMLElement>(null);
  const [isPending, setIsPending] = React.useState(false);

  React.useEffect(() => {
    const element = section.current;
    if (!element || !("IntersectionObserver" in window)) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let isInitialCheck = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (isInitialCheck) {
          isInitialCheck = false;

          if (entry.isIntersecting) {
            observer.disconnect();
            return;
          }

          setIsPending(true);
          return;
        }

        if (!entry.isIntersecting) return;

        setIsPending(false);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      {...sectionProps}
      className={cx(
        "motion-reduce:translate-none motion-reduce:opacity-100 motion-reduce:transition-none",
        isPending
          ? "translate-y-3 opacity-0"
          : "translate-y-0 opacity-100 transition-[opacity,translate] duration-1500 ease-out",
        className,
      )}
      ref={section}
    >
      {children}
    </section>
  );
};
