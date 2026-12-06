import { login, registerStudent, SEEDED } from './support/api';
import { expectNoA11yViolations } from './support/a11y';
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

/** Desktop and tablet widths. The 360px phone run lives in a11y.mobile.spec.ts. */
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 768, height: 1024 },
];

for (const viewport of VIEWPORTS) {
  for (const locale of LOCALES) {
    test.describe(`accessibility ${viewport.width}px ${tag(locale)}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize(viewport);
      });

      test('signed out: home and the sign-in dialog', async ({ page, openApp }) => {
        await openApp(locale);
        await expectNoA11yViolations(page, 'home (signed out)');
        await page.getByTestId('header-auth-btn').click();
        await expect(page.getByTestId('auth-modal-overlay')).toBeVisible();
        await expectNoA11yViolations(page, 'sign-in dialog');
      });

      test('signed in: every page fits and passes WCAG 2.1 AA', async ({
        page,
        request,
        openApp,
      }) => {
        test.setTimeout(WALK_TIMEOUT);
        const student = await registerStudent(request, 'A11y');
        await openApp({ ...locale, session: student });
        await expectNoA11yViolations(page, 'home');
        for (const tab of PAGES) {
          await goTo(page, tab);
          await expectNoA11yViolations(page, tab);
          expect(await hasHorizontalOverflow(page), `${tab}: no horizontal scroll`).toBe(false);
        }
      });

      test('signed in: the main dialogs', async ({ page, request, openApp }) => {
        // Up to eight axe scans (one per dialog and bay status); each takes seconds under load.
        test.setTimeout(WALK_TIMEOUT);
        const student = await registerStudent(request, 'A11y');
        await openApp({ ...locale, session: student });

        await page.getByTestId('header-notifications-btn').click();
        await expect(page.getByTestId('notifications-modal')).toBeVisible();
        await expectNoA11yViolations(page, 'notifications dialog');
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('notifications-modal')).toHaveCount(0);

        await page.getByTestId('header-auth-btn').click();
        await expect(page.getByTestId('profile-modal-overlay')).toBeVisible();
        await expectNoA11yViolations(page, 'profile dialog');
        await page.getByTestId('profile-modal-close').click();

        // One bay of each status the lot shows (badge colours differ per status).
        await goTo(page, 'map');
        for (const status of ['available', 'occupied', 'flex-share', 'faculty-spot']) {
          const card = page.locator(`[data-testid="spot-card"].${status}`).first();
          if ((await card.count()) === 0) continue;
          await card.locator('.card-action-btn').click();
          await expect(page.getByTestId('spot-details-modal')).toBeVisible();
          await expectNoA11yViolations(page, `bay details dialog (${status})`);
          await page.keyboard.press('Escape');
          await expect(page.getByTestId('spot-details-modal')).toHaveCount(0);
        }

        await goTo(page, 'rooms');
        await page.locator('[data-testid^="book-room-btn-"]:enabled:visible').first().click();
        await expect(page.getByTestId('book-room-modal')).toBeVisible();
        await expectNoA11yViolations(page, 'book room dialog');
      });
    });
  }
}

for (const locale of LOCALES) {
  test(`accessibility: the form dialogs ${tag(locale)}`, async ({ page, request, openApp }) => {
    test.setTimeout(WALK_TIMEOUT);
    // Registration form (signed out).
    await openApp(locale);
    await page.getByTestId('header-auth-btn').click();
    await page.getByTestId('tab-register').click();
    await expect(page.getByTestId('register-form')).toBeVisible();
    await expectNoA11yViolations(page, 'registration form');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('auth-modal-overlay')).toHaveCount(0);

    // A seeded student with tuition invoices: profile tabs, wallet and tuition dialogs.
    const student = await login(request, SEEDED.student);
    await page.evaluate(
      ([a, r]) => {
        localStorage.setItem('fbsu_access_token', a!);
        localStorage.setItem('fbsu_refresh_token', r!);
      },
      [student.accessToken, student.refreshToken]
    );
    await page.reload();
    await expect(page.getByTestId('header-logout-btn')).toBeVisible();

    await page.getByTestId('header-auth-btn').click();
    for (const tab of ['account', 'vehicles', 'security']) {
      await page.getByTestId(`profile-tab-${tab}`).click();
      await expectNoA11yViolations(page, `profile ${tab} tab`);
    }
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('profile-modal-overlay')).toHaveCount(0);

    await goTo(page, 'wallet');
    for (const [open, dialog] of [
      ['btn-open-topup', 'top-up-modal'],
      ['btn-open-transfer', 'transfer-modal'],
    ]) {
      await page.getByTestId(open!).click();
      await expect(page.getByTestId(dialog!)).toBeVisible();
      await expectNoA11yViolations(page, dialog!);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId(dialog!)).toHaveCount(0);
      // Focus goes back to the button that opened the dialog.
      await expect(page.getByTestId(open!)).toBeFocused();
    }

    await goTo(page, 'tuition');
    await page.locator('[data-testid^="btn-pay-tuition-"]:enabled').first().click();
    await expect(page.getByTestId('pay-tuition-modal')).toBeVisible();
    await page.getByTestId('pay-mode-custom').click();
    await expectNoA11yViolations(page, 'pay tuition dialog');
    await page.keyboard.press('Escape');

    await goTo(page, 'tutoring');
    await page.getByTestId('open-create-tutoring-btn').click();
    await expect(page.getByTestId('create-tutoring-modal')).toBeVisible();
    await expectNoA11yViolations(page, 'publish tutoring session dialog');
  });

  test(`accessibility: every admin panel tab ${tag(locale)}`, async ({
    page,
    request,
    openApp,
  }) => {
    const admin = await login(request, SEEDED.admin);
    await openApp({ ...locale, session: admin });
    await page.getByTestId('header-auth-btn').click();
    await page.getByTestId('open-admin-panel-btn').click();
    await expect(page.getByTestId('admin-panel-content')).toBeVisible();
    for (const tab of ['spots', 'tariffs', 'rooms', 'transit', 'users', 'gate', 'audit']) {
      await page.getByTestId(`admin-tab-${tab}`).click();
      await expect(page.getByTestId(`admin-${tab}-panel`)).toBeVisible();
      await expectNoA11yViolations(page, `admin ${tab} tab`);
    }

    // The create dialogs, and Escape closes only the dialog on top (not the admin panel too).
    for (const [tab, open, dialog] of [
      ['rooms', 'admin-create-room-btn', 'admin-room-modal'],
      ['transit', 'admin-create-route-btn', 'admin-route-modal'],
    ]) {
      await page.getByTestId(`admin-tab-${tab}`).click();
      await page.getByTestId(open!).click();
      await expect(page.getByTestId(dialog!)).toBeVisible();
      await expectNoA11yViolations(page, dialog!);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId(dialog!)).toHaveCount(0);
      await expect(page.getByTestId('admin-panel-content')).toBeVisible();
    }
  });
}

test.describe('keyboard only', () => {
  test('a bay card opens with Tab + Enter, and each card is a single tab stop', async ({
    page,
    request,
    openApp,
  }) => {
    const student = await registerStudent(request, 'Keys');
    await openApp({ lang: 'en', theme: 'dark', session: student });
    await goTo(page, 'map');

    const card = page.getByTestId('spot-card').first();
    // Exactly one focusable control per card (no role="button" wrapper around a button).
    const focusables = await card.evaluate(
      el =>
        [el, ...el.querySelectorAll('*')].filter(
          n => (n as HTMLElement).tabIndex >= 0 && !(n as HTMLButtonElement).disabled
        ).length
    );
    expect(focusables).toBe(1);

    const cta = card.locator('.card-action-btn');
    await cta.focus();
    await expect(cta).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('spot-details-modal')).toBeVisible();
  });

  test('a dialog keeps Tab inside, closes with Escape and returns focus', async ({
    page,
    request,
    openApp,
  }) => {
    const student = await registerStudent(request, 'Keys');
    await openApp({ lang: 'en', theme: 'dark', session: student });
    const opener = page.getByTestId('header-notifications-btn');
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByTestId('notifications-modal');
    await expect(dialog).toBeVisible();

    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press(key);
        const inside = await dialog.evaluate(el => el.contains(document.activeElement));
        expect(inside, `${key} #${i + 1} stays in the dialog`).toBe(true);
      }
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('the booking wizard pickers work from the keyboard', async ({ page, request, openApp }) => {
    const student = await registerStudent(request, 'Keys');
    await openApp({ lang: 'ar', theme: 'light', session: student });
    await goTo(page, 'booking');

    const options = page.locator('#pattern-picker .pattern-option');
    await expect(options).toHaveCount(3);
    await options.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(options.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await options.nth(2).focus();
    await page.keyboard.press('Space');
    await expect(options.nth(2)).toHaveAttribute('aria-pressed', 'true');

    // Every form control in the wizard has a label a screen reader announces.
    await expect(page.getByLabel(/الكلية المستهدفة/)).toBeVisible();
    await expect(page.getByTestId('wizard-spot-select')).toHaveAccessibleName(/اختيار الموقف/);
  });
});
