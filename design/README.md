# Design system

One source of truth. Web and the Mac app are generated from it, so matching the site is mechanical.

| What | Where | Edited by hand? |
| --- | --- | --- |
| Tokens (color, spacing, type, radii, motion, materials) | `design/tokens.json` | Yes. The only place values change. |
| Web output | `src/styles/tokens.css` | No. `pnpm tokens` |
| Swift output | `design/DesignTokens.swift` | No. `pnpm tokens` |
| Component inventory | `design/components.json` | Yes. Add a row before adding a component. |
| Inventory doc | `design/COMPONENTS.md` | No. `pnpm check:design` |
| Canonical Swift components | `design/DesignComponents.swift` | Yes |
| Reference screenshots | `design/reference/` | No. `pnpm shots` |

## The loop

1. Change a value in `tokens.json`.
2. `pnpm tokens` rewrites the CSS and the Swift. It fails if any text and background pair drops below its contrast minimum.
3. `pnpm check:design` fails the build for: a missing canonical file or export, a raw hex color, hand-rolled glass, a flat grey class, an em dash, a banned word, `any`, a headline over six words, or a token utility that does not exist.
4. `pnpm shots` retakes the reference screenshots so a diff shows exactly what moved.

## Rules the checks enforce

- Glass is built in one place: the `glass-*` utilities in `tokens.css`, applied through `<Glass>`.
- Every input is a `Field`. Every button is a `Button`. Every pill is a `Chip`. Do not write a second one.
- Type comes from the ramp (`t-display`, `t-h1`, `t-body`, and the rest). Do not set a font size by hand.
- Corners come from the radius role table. Do not invent a corner.
- One rainbow ring per screen. It marks the one thing we want chosen.
- Motion has three jobs. Hover is 180ms on the soft curve. Press shrinks to 0.96 and springs back. Anything that appears on click pops in from 0.92 on the pop spring.
- Reduced motion removes ambient loops, parallax, reveals and pop scale. Hover color and press feedback stay.

## Material usage

| Material | Use it for | Web blur | SwiftUI |
| --- | --- | --- | --- |
| chip | Pills and small controls on sky | 12 | `.ultraThinMaterial` |
| field | Inputs, selects, OTP cells | 16 | `.thinMaterial` |
| card | Default content card | 24 | `.thinMaterial` |
| panel | The one hero object on a screen | 32 | `.regularMaterial` |
| overlay | Dialogs, menus, popovers | 40 | `.thickMaterial` |
| bar | Nav, titlebar, toolbars | 24 | `.bar` |

Nest glass one level at most. Inner items use a fill with no blur.

## Matching the site in the Mac app

1. Add `DesignTokens.swift` and `DesignComponents.swift` to the app target.
2. Put `HorizonBackground()` under every window.
3. Build every surface with `.glass(.card)` and friends. Never a raw `Material` or a flat fill.
4. Use `GlassButtonStyle`, `GlassField`, `PromptCard`, `PillChip`, `Badge`, `ProgressRing` and `CountdownTiles`. If one is missing, add it to `DesignComponents.swift` and to `components.json` in the same change.
5. Text uses `.textStyle(Design.Typography.App.body)` and the other app styles.
6. Animate with `Design.Motion.*` only.

The Swift files were generated and written without a Swift toolchain on hand. Compile them before you trust them.
