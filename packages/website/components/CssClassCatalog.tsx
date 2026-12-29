import cx from "clsx-tw";
import { productColors } from "nano-ux";
import { IPulse } from "nano-ux/icons";
import React from "react";

type CssClassCatalogProps = { className?: string };

const cards = [
  {
    name: "card",
    classes: "card",
    description: "Filled surface with padding.",
  },
  {
    name: "card-shell",
    classes: "card-shell",
    description: "Filled frame without padding.",
  },
  {
    name: "card-outline",
    classes: "card-outline",
    description: "Transparent surface with a border.",
  },
  {
    name: "card-ghost",
    classes: "card-ghost",
    description: "Transparent surface and border.",
  },
  {
    name: "card-tint",
    classes: "card card-tint",
    description: "Tinted card using the theme accent by default.",
  },
  {
    name: "card-elevated",
    classes: "card card-elevated",
    description: "Add an inner highlight and a soft lift.",
  },
];

const tints = productColors.map((name) => `tint-${name}`);

const tintClasses = ["tint", ...tints];

const glows: { name: string; tint?: string }[] = [
  { name: "glow" },
  ...tints.map((tint) => ({ name: tint.replace(/^tint-/, "glow-"), tint })),
];

const glowIcons = glows.map(({ name, tint }) => ({
  name,
  className: cx("text-[3rem]", tint && tint.replace(/^tint-/, "text-"), name),
}));

const textGlows = ["text-glow", "text-glow-brand", ...tints.map((tint) => tint.replace(/^tint-/, "text-glow-"))];

const colorGridClassName = "m-0 mt-3 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4";

const colorSampleClassName = "grid min-w-0 place-items-center p-3";

const tintedCardSampleClassName = cx("card card-tint card-elevated", colorSampleClassName);

const styles = [
  {
    id: "reference-css-typography",
    entries: [
      ["typo-lg", "Use the larger type scale."],
      ["prose", "Limit text width to 60ch."],
      ["heading-hero", "Use the responsive hero size on an h1."],
      ["text-box-trim", "Trim space to the capital letter height and baseline."],
      ["trim-ex", "Trim space to the lowercase x-height and baseline."],
    ],
  },
  {
    id: "reference-css-theme-modes",
    entries: [
      ["light", "Set the light color scheme."],
      ["dark", "Set the dark color scheme."],
      ["invert", "Swap the theme foreground and background colors."],
    ],
  },
  {
    id: "reference-css-theme-utilities",
    entries: [
      ["bg-surface", "Use the theme surface color as a background."],
      ["text-fg-muted", "Use the muted text color."],
      ["border-border", "Use the theme border color."],
      ["rounded-card", "Use the theme card radius."],
    ],
  },
];

const sections = [
  {
    id: "reference-css-cards",
    names: cards.map(({ name }) => name),
    content: (
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ name, classes, description }) => (
          <li key={name} className="grid min-w-0 grid-rows-[1fr_auto] gap-2">
            <div className={cx("min-h-20", classes)}>
              <code>{`.${name}`}</code>
            </div>
            <p className="text-sm text-fg-muted">{description}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "reference-css-tints",
    names: tintClasses,
    content: (
      <>
        <p>
          Use <code>.tint</code> to tint the background and border with the theme accent. If no accent is set, it uses
          the standard surface and border colors. Add a color class such as <code>.tint-ocean</code> to set the tint.
          Use a hex color in brackets with nano-ux/tailwind.css.
        </p>
        <ul className={colorGridClassName}>
          {[...tintClasses, "tint-[#0ff]"].map((name) => (
            <li key={name} className={cx("tint rounded-card border", colorSampleClassName, name !== "tint" && name)}>
              <code>{`.${name}`}</code>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "reference-css-glows",
    names: glows.map(({ name }) => name),
    content: (
      <>
        <p>
          Use <code>.glow</code> or <code>.glow-*</code> to add a glow with the theme accent or a theme color. Use a hex
          color in brackets with nano-ux/tailwind.css.
        </p>
        <p>The glow follows the rendered shape, so it applies to cards, SVG icons, and masked elements.</p>
        <ul className={colorGridClassName}>
          {[...glows, { name: "glow-[#0ff]" }].map(({ name, tint }) => (
            <li key={name} className={cx(tintedCardSampleClassName, name, tint)}>
              <code>{`.${name}`}</code>
            </li>
          ))}
        </ul>
        <ul className={cx(colorGridClassName, "mt-10")}>
          {glowIcons.map(({ name, className }) => (
            <li key={name} className="grid place-items-center gap-2">
              <IPulse className={className} aria-hidden="true" />
              <code className="text-sm">{`.${name}`}</code>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "reference-css-text-glows",
    names: [...textGlows, "text-glow-[#0ff]"],
    content: (
      <>
        <p>
          Use <code>.text-glow</code> for the primary color or <code>.text-glow-brand</code> for the brand color. Both
          fall back to the text color. Named palette glows use their own colors.
        </p>
        <p>
          nano-ux/theme.css includes the named palette glows. With nano-ux/tailwind.css, use <code>.text-glow-*</code>{" "}
          for additional theme colors or custom colors.
        </p>
        <ul className={colorGridClassName}>
          {[...textGlows, "text-glow-[#0ff]"].map((name) => (
            <li key={name} className={tintedCardSampleClassName}>
              <code className={name}>{`.${name}`}</code>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "reference-css-anchor",
    names: ["anchor"],
    content: (
      <p>
        Use <code>.anchor</code> to underline a link, as in{" "}
        <a className="anchor" href="./#typography">
          Typography
        </a>
        .
      </p>
    ),
  },
  ...styles.map(({ id, entries }) => ({
    id,
    names: entries.map(([name]) => name),
    content: (
      <dl className="mt-3 grid gap-3">
        {entries.map(([name, description]) => (
          <div key={name}>
            <dt>
              <code>{`.${name}`}</code>
            </dt>
            <dd className="text-sm text-fg-muted">{description}</dd>
          </div>
        ))}
      </dl>
    ),
  })),
];

const cssReferences = sections.map(({ id, names, content }) => ({
  id,
  kind: "CSS",
  title: names.map((name) => `.${name}`).join(", "),
  content,
}));

export const cssReferenceLinks = cssReferences.map(({ id, kind, title }) => ({
  id,
  kind,
  title,
}));

export const CssClassCatalog = ({ className }: CssClassCatalogProps) => {
  return (
    <section
      id="reference-classes"
      className={cx("grid min-w-0 scroll-mt-6 gap-8", className)}
      aria-labelledby="reference-classes-heading"
    >
      <h2 id="reference-classes-heading">CSS classes</h2>
      <div>
        {cssReferences.map(({ id, kind, title, content }, index) => (
          <React.Fragment key={id}>
            {index > 0 && <hr />}
            <article id={id} className="min-w-0 scroll-mt-6">
              <h3 className="mb-3">
                <small className="inline text-sm">{kind}</small> {title}
              </h3>
              {content}
            </article>
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
