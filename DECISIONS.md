# Decisions

This record explains the choices in the FAFSA demonstration and lists the checks that were actually run on December 10, 2026. It does not claim WCAG conformance.

## React, Vite, and TypeScript

The interface is a React 19 application built with Vite 8. TypeScript is strict, `noEmit` is on, and `tsc -b` writes its build info under `node_modules/.tmp`, so the repository does not collect emitted JavaScript. The `@/` alias points at `src` in TypeScript, Vite, and Vitest. App source imports TypeScript files with their extensions.

Supported Node.js versions are `^22.12.0`, `^24.0.0`, and `>=26.0.0`. Verification used Node.js v26.14.0.

## Tailwind and tokens

Tailwind CSS 4 is configured in CSS through `@tailwindcss/vite`. Hex values live once in `src/ui/theme/tokens.css`. `src/index.css` maps those custom properties into Tailwind color utilities with `@theme inline`. The token file is unlayered, so its values win over Tailwind's generated theme layer. The theme is light only. Type is the system sans stack. Body text is 16px, the page heading is 32px, and section headings are 24px.

## Shared UI and the feature

`src/ui` holds controls, layout, feedback, and theme. `src/features/fafsa` holds the page, sections, form hook, schema, defaults, and field metadata. Shared UI does not import from `features/`. Controls receive labels, errors, help text, and native props. They do not know FAFSA field paths or business rules. `AppBanner` receives image sources and the logo text alternative as props. The page composes the header, banner, form or success view, and footer. There is no router and no top-level `src/components` or `src/controls` directory.

## Controls

`FormField` owns the label, the required marker, and the help and error ids. Text, date, number, currency, and select fields keep their native elements. `RadioGroup` is a fieldset and legend. `aria-invalid` is on that fieldset. It is not on the individual radios, because `eslint-plugin-jsx-a11y-x` rejects `aria-invalid` on the implicit radio role. Each radio still points at the group's description with `aria-describedby`.

`SSNField` and `CurrencyField` format on blur and then call the registered React Hook Form change and blur handlers. They do not decide whether a value is valid.

## Form state

React Hook Form holds the form state through `useFAFSAForm`, `FormProvider`, and `useFormContext`. A second copy of the values in React state, or a global store such as Redux, would repeat the same data for a page that has one form. Local state is limited to the success view, whether the error summary is showing, and which heading should receive focus.

Validation mode is `onTouched`, and revalidation is `onChange`. Untouched fields stay quiet until submit. `shouldFocusError` is false because the page moves focus to the error summary itself. `shouldUnregister` drops spouse and parent fields when they unmount, which also drops their values and errors. Showing them again starts them empty. That avoids keeping an inactive Social Security number in memory. The cost is that the person has to type those answers again.

## Zod and validation timing

`createFafsaSchema(referenceDate?)` accepts loose strings, including an unselected radio stored by React Hook Form as `null`, and then runs one evaluation that collects every issue. A bare `z.string()` stopped the whole parse on that `null` and hid the other errors. Empty strings replace null before the rules run. The normalized result omits `spouse` when the student is not married and omits `parentIncome` when the student is not dependent. Names are trimmed and the state code is uppercased only after every rule passes.

When the household count changes, the college count is rechecked if that field was already touched or the form was already submitted. Newly revealed spouse and parent fields do not show errors until the person interacts with them or submits.

The seven required rules:

| Rule | Behavior | Schema tests |
|---|---|---|
| VAL-001 Student age | At least 14 on the calendar date. Exactly 14 on the reference date passes. One day younger fails. A future date fails. | Passed |
| VAL-002 SSN | Student, and spouse when married, must be nine digits in `XXX-XX-XXXX`. Extra digits stay visible and fail. | Passed |
| VAL-003 Parent income | Required when dependent. Zero is valid. Omitted from the result when independent. | Passed |
| VAL-004 Income | Student and applicable parent income cannot be negative. | Passed |
| VAL-005 Household logic | Both counts are whole numbers of at least 1. College cannot exceed household. An equal count passes. | Passed |
| VAL-006 State code | Membership in the allowlist, not length alone. | Passed |
| VAL-007 Marital status | Spouse first name, last name, and SSN are required when married, and absent when single. | Passed |

An empty submit reports the active required fields together. The invalid assessment fixture reports the nine expected fields, and an unselected radio does not erase the rest of the list.

## Single page, errors, and focus

The reference layout shows a sidebar and a Continue button. This demo keeps every active section on one page and uses one Submit Application button. A wizard would hide later rules until a step change and was not required. In-page section navigation was left out so the time could stay on the required behavior. The header has no links.

An invalid submit leaves the answers in place, lists each invalid field in `fafsa.fields.ts` order, and focuses the summary heading. Summary links move focus to the field, or to the first radio in a group. Later edits update the summary and do not move focus again. A valid submit replaces the form with the success view, focuses that heading, and does not show or log the Social Security number or the income amounts. Start New Application restores the empty form and focuses the page heading. The form uses `noValidate` so the browser does not add its own bubbles next to the summary. Submit stays enabled.

One polite live region announces when spouse questions or parent income appear. It is not an alert, so it does not compete with the summary.

## Banner and responsive layout

The banner is three slices at the same height. `banner-left.gif` is fixed to the left, `banner-right.gif` is fixed to the right, and `banner-mid.gif` repeats between them. The middle file is sky only, so a wide window shows sky between the left hill and the students. The original `public/assets/fafsa-banner.png` is still in the repository and is not referenced.

At the desktop banner height of 176px, the left and right slices meet at 747px. The left image is hidden at 746px and below so the right illustration does not cover it. Both side images are hidden at 600px and below so the wordmark sits on the sky background. The banner is 128px tall below 640px and 176px from 640px up. The logo keeps its aspect ratio, has intrinsic dimensions, and uses the text alternative `FAFSA — Free Application for Federal Student Aid`. The banner images use an empty text alternative.

The form column is `max-w-5xl` (1024px), inside the requested 960–1100px range. Fields are one column below 768px and two columns from 768px up. Long words can wrap, and controls can shrink, so 200% text does not widen the page.

## Semantic HTML and WCAG

The document language is English and the title is "FAFSA Demonstration". The page has a skip link, header, main, sections, one page-level `h1`, and a footer. Labels are visible. Required fields use the native `required` attribute and the visible text "(required)". Help text stays associated when an error is added. Radio groups use fieldset and legend. Focus uses a 2px outline in the focus token, offset by 2px, on `:focus-visible`.

The target is WCAG 2.1 AA. The checks below are the ones that were run. They are not a conformance claim. Criteria these checks speak to include 1.1.1 text alternatives, 1.3.1 info and relationships, 1.4.3 contrast of the measured text pairs, 1.4.10 reflow at the tested widths, 1.4.11 non-text contrast of the measured borders, 1.4.12 text spacing at the tested desktop width, 1.4.13 is not used because no content appears only on hover, 2.1.1 keyboard in the user-event test, 2.4.1 skip link in that same test, 2.4.2 page title, 2.4.6 headings and labels, 3.3.1 and 3.3.2 error identification and labels, 3.3.3 error suggestion through the specific messages, and 4.1.2 name, role, and value through native controls and the axe run. 1.4.4 resize was checked at 200% in the embedded browser. Screen reader behavior for 4.1.3 status messages was not verified with an assistive technology.

## Privacy

There is no network submission, database, `localStorage`, cookie, analytics script, or remote font. The success handler does not read the normalized application into the view. Restarting the form resets it to empty defaults. Spouse and parent values are removed from the form when those sections unmount. A `noscript` notice says the demonstration requires JavaScript and that no application can be submitted.

## USWDS

The U.S. Web Design System was considered. It is not a dependency. Installing and adapting it did not fit the two-hour assessment, and the shared control boundary is the place a later USWDS or agency library could replace the native controls.

## ESLint and static accessibility linting

ESLint 10 uses the flat config. `eslint-plugin-jsx-a11y-x` 0.2.1 declares a peer dependency of ESLint `^9.0.0 || ^10.0.0` and a Node engine of `^20.9.0 || >=21.1.0`. The installed ESLint 10.15.0 and Node.js v26.14.0 satisfy both, and the install did not bypass peer checks. The plugin's recommended rules apply to `src/**/*.{jsx,tsx}`. `npm run lint` completed with no findings. Static analysis does not judge focus order, contrast, or what a screen reader announces.

## Tests and coverage

Unit tests sit next to `datetime.ts`, `ssn.ts`, `currency.ts`, and `fafsa.schema.ts`. Page interaction tests and axe tests sit next to `FAFSAApplicationPage.tsx`. Shared rendering, the axe helper, and fixtures live in `src/tests`, which is excluded from the coverage denominator. Dayjs is imported only by `src/utils/datetime.ts`.

Vitest 5.1.2 runs in jsdom with the V8 coverage provider. Thresholds are 90% lines and 90% branches. The latest `npm run test:coverage` result is:

| Metric | Result |
|---|---|
| Statements | 98.65% (293/297) |
| Branches | 95.77% (204/213) |
| Functions | 100% (64/64) |
| Lines | 99.61% (261/262) |

The missed lines and branches are the `main.tsx` bootstrap, a few unused optional paths in `FormField`, `RadioGroup`, and `ErrorSummary`, one field-metadata branch, and the page focus effect when the heading is not mounted yet. `npm run test` ran 7 files and 146 tests, all passed. axe-core 4.14.1 reported no violations for the empty form, the married and dependent form, the error summary, and the success view, using the tags `wcag2a`, `wcag2aa`, `wcag21a`, and `wcag21aa`. In jsdom, `color-contrast` stays incomplete because canvas pixel measurement is unavailable. The helper requires that incomplete set and does not disable the rule. `@napi-rs/canvas` was not installed.

## Dates, Social Security numbers, and currency

`datetime.ts` parses `YYYY-MM-DD` strictly with Dayjs `customParseFormat`. Age uses calendar year, month, and day. A February 29 birthday is observed on March 1 in a non-leap year, including century years that are not leap years. Tests inject `2026-12-09` as the reference date. The live form uses the local date from `currentDateTime()` when no reference date is passed.

`formatSsnOnBlur` regroups a digit-and-hyphen value without dropping digits. Any other character leaves the text unchanged. Formatting happens on blur, not on each keystroke. The schema accepts only the nine-digit dashed form.

Currency is parsed to integer cents, from $0 through $999,999,999.99. Empty, negative, and malformed text is preserved. A valid amount is formatted with `Intl.NumberFormat` for US dollars on blur. `valueAsNumber` is not used, because an empty numeric input would become `NaN` and hide the difference between empty and zero.

## Assumptions

- The District of Columbia is in the state allowlist. Territories are not.
- The minimum age is 14, measured on the calendar, with the leap-day observation above.
- Currency above $999,999,999.99 is rejected so the cent conversion stays inside safe integer precision.
- The visual language follows the supplied concept. The wordmark is a generated mockup, and the page says it is a demonstration.
- The two-hour limit is why section navigation, a wizard, USWDS, persistence, and a real screen reader pass were left out or unfinished.

## Production later

A production system would need an authorized submission path, authenticated storage, server-side validation, retention limits, and a review workflow. This prototype would be the wrong place for those. The schema factory, field metadata, and control props are the extension points for a changed minimum age, another conditional section, or a different summary order.

## Verification

Environment for the browser rows: macOS, Cursor's embedded Chromium (Chrome 150.0.7871.250, Electron 43.8.9). The user agent was `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/3.34.8 Chrome/150.0.7871.250 Electron/43.8.9 Safari/537.36`. Commands used Node.js v26.14.0 in this repository.

| Check | Tool | Environment | Result | Notes |
|---|---|---|---|---|
| Typecheck | `npm run typecheck` | Node.js v26.14.0 | Passed | `tsc -b` exited 0 |
| Lint, including jsx-a11y-x recommended | `npm run lint` | Node.js v26.14.0 | Passed | No findings |
| Unit and component tests | `npm run test` | Vitest 5.1.2, jsdom | Passed | 7 files, 146 tests |
| Coverage | `npm run test:coverage` | Vitest V8 | Passed | 98.65% statements, 95.77% branches, 100% functions, 99.61% lines |
| Production build | `npm run build` | Vite 8.4.2 | Passed | `dist/` produced |
| Preview | `npm run preview` | `http://127.0.0.1:4173/` | Passed | HTTP 200 for the page, logo, and script. Server stopped after the check |
| Schema rules VAL-001 through VAL-007 | Vitest, `fafsa.schema.test.ts` | jsdom | Passed | Includes simultaneous errors and a null radio |
| axe WCAG 2.0/2.1 A and AA | axe-core 4.14.1 | jsdom | Passed | No violations on four states. `color-contrast` incomplete |
| Keyboard order | Testing Library user-event | jsdom | Passed | Tab, Shift+Tab, radio arrows, and Enter |
| Invalid submit moves focus to the summary | Cursor embedded Chromium | macOS | Passed | Heading text was "There are 10 fields that need your attention" |
| Summary link, success, and restart focus | Cursor embedded Chromium | macOS | Passed | Link focused the first name. Restart focused the page heading |
| Skip link, tab order, and focus ring in the live browser | Cursor embedded Chromium | macOS | Pending Manual Verification | The embedded browser did not move focus when Tab was sent. The ring is styled with `:focus-visible` and was not observed on a keyboard-focused control |
| Screen reader | VoiceOver | Not run | Pending Manual Verification | Not started, so it would not take over the Mac |
| Responsive widths 320, 375, 768, 1024, and 1440 | Device metrics and layout measurements | Cursor embedded Chromium | Passed | One column below 768px, two columns from 768px. No page-level horizontal scrolling. Logo stayed inside the banner |
| Banner at 600, 746, and 747 | Device metrics | Cursor embedded Chromium | Passed | Both side images hidden at 600. Left hidden at 746. Both visible at 747 with a 0.375px gap |
| 200% text and text spacing | Computed layout | Cursor embedded Chromium, about 992px and 320px | Passed | Page `scrollWidth` stayed equal to the viewport. At 320px and 200% text, some radio labels and the state select scroll inside their own boxes |
| Contrast of rendered text, borders, and feedback | `getComputedStyle` and WCAG relative luminance | Cursor embedded Chromium | Passed | Measured pairs are below. All met the 4.5:1 text or 3:1 non-text threshold used for the check |
| Success and selected-state contrast | CSS custom properties | Same calculation | Passed | Computed from the tokens those styles use, not from a separate screenshot sample |
| Focus blue on white | CSS custom property `--color-focus` | Same calculation | Passed | 6.72:1. The painted ring was not confirmed in the browser |
| Safari, Firefox, Edge, and Chrome outside Cursor | — | — | Not Run | |
| Lighthouse, WAVE, and axe DevTools | — | — | Not Run | The accessibility tree used was the Cursor browser snapshot |

Contrast ratios from the rendered page, rounded to two decimals:

| Pair | Ratio |
|---|---:|
| Headings `#003B64` on white | 11.60:1 |
| Body `#111827` on `#F0F6FA` | 16.28:1 |
| Labels `#111827` on white | 17.74:1 |
| Help and footer `#374151` on white | 10.31:1 |
| Info `#164E75` on `#EAF4FC` | 7.92:1 |
| Submit label white on `#004B76` | 9.26:1 |
| Error text `#8B1725` on white | 9.35:1 |
| Summary link `#8B1725` on `#FDECEF` | 8.20:1 |
| Error border `#B91C2C` on white | 6.43:1 |
| Control border `#7B8794` on white | 3.66:1 |
| Success text `#14532D` on `#EAF6ED` | 8.20:1 |
| Selected text `#003B64` on `#E8F3FA` | 10.30:1 |
| Focus `#005EA2` on white | 6.72:1 |

## Git

History was kept as separate commits and merge commits. As of this documentation pass, `main` includes:

- `3c8d11a` task-init project
- `5b17ed9` Configure the demo toolchain, theme tokens, and Vitest setup.
- `6dad1e6` Add the FAFSA schema and date, SSN, and currency helpers.
- `edef43e` Add the accessible FAFSA form, conditional sections, and submission flow.
- `da440ff` Add accessibility checks and keep enlarged text inside the viewport.
- `a0379e9` banner images and breakpoints updated

Those commits are on `main` through merge commits for the corresponding pull requests. This documentation is on `task-7-documentation` and was not committed by the implementation pass. `node_modules/`, `dist/`, `coverage/`, and the local `specs/` folder are ignored.
