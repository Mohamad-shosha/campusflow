import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { useDialog } from './useDialog';

function Dialog({
  name,
  onClose,
  children,
}: {
  name: string;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const dialog = useDialog(name, onClose, true);
  return (
    <div data-testid={name} {...dialog}>
      <button type="button">{`${name} first`}</button>
      <button type="button">{`${name} last`}</button>
      {children}
    </div>
  );
}

function Opener() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open
      </button>
      {open && <Dialog name="d" onClose={() => setOpen(false)} />}
    </>
  );
}

describe('useDialog', () => {
  it('marks the element as a modal dialog', () => {
    render(<Dialog name="d" onClose={() => {}} />);
    const el = screen.getByTestId('d');
    expect(el).toHaveAttribute('role', 'dialog');
    expect(el).toHaveAttribute('aria-modal', 'true');
  });

  it('Escape closes only the topmost of two stacked dialogs', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <Dialog name="outer" onClose={outer}>
        <Dialog name="inner" onClose={inner} />
      </Dialog>
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it('moves focus into the dialog and gives it back to the opener on close', () => {
    render(<Opener />);
    const opener = screen.getByText('open');
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByTestId('d')).toHaveFocus();

    act(() => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    expect(screen.queryByTestId('d')).toBeNull();
    expect(opener).toHaveFocus();
  });
});
