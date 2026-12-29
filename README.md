# nano-ux

**Write less. Ship more.**

`nano-ux` is an opinionated UI kit built with React and Tailwind CSS.
Set your theme once with CSS variables, then use it across HTML elements and React components.

See live demo [here](https://damianobarbati.github.io/nano-ux/).

## Usage

Install:

```sh
npm install nano-ux
```

Configure:

```css
@import "nano-ux/theme.css";

:root {
  --color-brand: var(--theme-lime);
  --font-family: Georgia, serif;
}
```

Use:

```tsx
import { createRoot } from "react-dom/client";
import { Button } from "nano-ux";

const App = () => <Button>Save</Button>;

createRoot(document.getElementById("root")).render(<App />);
```

## Development

Use pnpm 12.31.0 from the repository root.

| Command           | Purpose                           |
| ----------------- | --------------------------------- |
| `pnpm install`    | Install workspace dependencies.   |
| `pnpm dev`        | Start development.                |
| `pnpm build`      | Build all packages.               |
| `pnpm lint`       | Apply safe fixes and check types. |
| `pnpm test`       | Run the test suites.              |
| `pnpm bump patch` | Increment the patch version.      |
| `pnpm bump minor` | Increment the minor version.      |
| `pnpm bump major` | Increment the major version.      |
| `pnpm release`    | Publish to npm in GitHub Actions. |

Run `pnpm build` before the first check. CI fails if lint changes tracked files.

Open the [playground](http://localhost:9000) or [website](http://localhost:9001/nano-ux/).
After a build, run `pnpm -F website preview` to preview the site.

## Release

1. Start with a clean working tree. Run one `pnpm bump` command and check that the root and public package versions match.
2. Commit the changes and merge them into `main`.
3. On the merged commit, create and push the matching tag.

```sh
tag="v$(node -p 'JSON.parse(process.getBuiltinModule("fs").readFileSync("package.json")).version')"
git tag "$tag"
git push origin "$tag"
```

GitHub Actions runs `test`, checks the tag and runs `pnpm release`.
Set the repository secret `NPM_TOKEN` and set `NPM_PACKAGE_MANIFEST` to `packages/nano-ux/package.json`.
Set `PAGES_PATH` to `packages/website/dist` for the `pages` job on pushes to `main`.
