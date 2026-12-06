import { registerStudent } from './support/api';
import {
  test,
  expect,
  LOCALES,
  tag,
  goTo,
  hasHorizontalOverflow,
  WALK_TIMEOUT,
} from './support/fixtures';
import { PAGES } from './support/pages';

for (const locale of LOCALES) {
  test(`every page fits a 360px phone ${tag(locale)}`, async ({ page, request, openApp }) => {
    // Walks all 11 pages; under a full parallel run (axe scans in other workers) this can pass 60s.
    test.setTimeout(WALK_TIMEOUT);
    const session = await registerStudent(request);
    await openApp({ ...locale, session });
    for (const tab of PAGES) {
      await goTo(page, tab);
      expect(await hasHorizontalOverflow(page), `${tab}: no horizontal scroll at 360px`).toBe(
        false
      );
    }
  });
}
