import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Header } from './Header';
import { AppPreferencesProvider } from '../context/AppPreferencesContext';
import type { AppUser } from '../types/navigation';

const user: AppUser = {
  id: 'u1',
  name: 'طالب',
  nameEn: 'Student',
  role: 'طالب',
  roleEn: 'Student',
  walletBalance: 0,
};

function renderHeader() {
  const onTabChange = vi.fn();
  const view = render(
    <AppPreferencesProvider>
      <Header activeTab="map" onTabChange={onTabChange} currentUser={user} />
    </AppPreferencesProvider>
  );
  const groupButton = view.container.querySelector<HTMLButtonElement>(
    '.cf-nav [data-nav-group="parking"]'
  )!;
  return { ...view, groupButton, onTabChange };
}

describe('Header navigation dropdowns', () => {
  it('a click right after the hover that opened the dropdown keeps it open', () => {
    const { groupButton } = renderHeader();
    // Hover opens it, and React re-renders before the click lands (as on a slow device).
    fireEvent.mouseEnter(groupButton.parentElement!);
    expect(groupButton).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(groupButton, { detail: 1 });
    expect(groupButton).toHaveAttribute('aria-expanded', 'true');
    // A second click closes it.
    fireEvent.click(groupButton, { detail: 1 });
    expect(groupButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('keyboard activation toggles the dropdown', () => {
    const { groupButton } = renderHeader();
    fireEvent.click(groupButton, { detail: 0 });
    expect(groupButton).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(groupButton, { detail: 0 });
    expect(groupButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('choosing an item navigates and closes the dropdown', () => {
    const { groupButton, container, onTabChange } = renderHeader();
    fireEvent.mouseEnter(groupButton.parentElement!);
    fireEvent.click(groupButton, { detail: 1 });
    fireEvent.click(container.querySelector('.cf-nav [data-nav="booking"]')!);
    expect(onTabChange).toHaveBeenCalledWith('booking');
    expect(groupButton).toHaveAttribute('aria-expanded', 'false');
  });
});
