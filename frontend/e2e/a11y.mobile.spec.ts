import { registerStudent } from './support/api';
import { expectNoA11yViolations } from './support/a11y';
import { test, expect, LOCALES, tag, goTo, WALK_TIMEOUT } from './support/fixtures';
import { PAGES } from './support/pages';

for (const locale of LOCALES) {
  test(`accessibility on a 360px phone ${tag(locale)}`, async ({ page, request, openApp }) => {
    test.setTimeout(WALK_TIMEOUT);
    const student = await registerStudent(request, 'A11y');
    await openApp({ ...locale, session: student });
    await expectNoA11yViolations(page, 'home (360px)');

    // The mobile menu panel itself.
    await page.locator('.cf-menu-toggle').click();
    await expect(page.locator('.cf-mobile-panel')).toBeVisible();
    await expectNoA11yViolations(page, 'mobile menu (360px)');
    await page.locator('.cf-menu-toggle').click();

    for (const tab of PAGES) {
      await goTo(page, tab);
      await expectNoA11yViolations(page, `${tab} (360px)`);
    }
  });
}
