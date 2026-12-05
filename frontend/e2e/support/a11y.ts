import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** WCAG 2.1 A + AA: the level P8-03 holds the app to. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Impacts that fail the build. Moderate/minor findings are reported but do not block. */
const BLOCKING = new Set(['critical', 'serious']);

/**
 * Runs axe on the current page state and fails on any critical or serious WCAG 2.1 AA violation.
 * `where` names the state in the failure message (page, modal, viewport, locale).
 */
export async function expectNoA11yViolations(page: Page, where: string) {
  const result = await new AxeBuilder({ page })
    .withTags(TAGS)
    // axe re-downloads cross-origin stylesheets (Google Fonts) by default; our CSP rightly blocks
    // that and the console fixture would flag it. Computed styles are enough for every rule here.
    .options({ preload: false } as never)
    .analyze();

  const blocking = result.violations
    .filter(v => BLOCKING.has(v.impact ?? ''))
    .map(v => ({
      rule: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes
        .slice(0, 5)
        .map(
          n =>
            `${n.target.join(' ')} :: ${(n.failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 220)}`
        ),
    }));
  expect(blocking, `${where}: critical/serious a11y violations`).toEqual([]);
}
