import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useToast, ToastProvider } from '@/components/Toast';

const mockToast = vi.hoisted(() => ({
  success: vi.fn(() => 'toast-id'),
  error: vi.fn(() => 'toast-id'),
  warning: vi.fn(() => 'toast-id'),
  info: vi.fn(() => 'toast-id'),
}));

vi.mock('sonner', () => ({
  toast: mockToast,
  success: mockToast.success,
  error: mockToast.error,
  warning: mockToast.warning,
  info: mockToast.info,
}));

const TestComponent = () => {
  const { toast } = useToast();
  return (
    <div>
      <button onClick={() => toast('success', 'Operation successful')} data-testid="success-toast">
        Success
      </button>
      <button onClick={() => toast('error', 'Something went wrong')} data-testid="error-toast">
        Error
      </button>
      <button onClick={() => toast('warning', 'Be careful')} data-testid="warning-toast">
        Warning
      </button>
      <button onClick={() => toast('info', 'Here is info')} data-testid="info-toast">
        Info
      </button>
    </div>
  );
};

describe('Toast', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('useToast returns a toast function', () => {
    const HookTester = () => {
      const { toast } = useToast();
      return <button data-testid="hook-tester" onClick={() => toast('success', 'hi')}>test</button>;
    };
    render(<ToastProvider><HookTester /></ToastProvider>);
    expect(screen.getByTestId('hook-tester')).toBeInTheDocument();
  });

  it('calls sonner success on success type', () => {
    render(<ToastProvider><TestComponent /></ToastProvider>);
    fireEvent.click(screen.getByTestId('success-toast'));
    expect(mockToast.success).toHaveBeenCalledWith('Operation successful', expect.any(Object));
  });

  it('calls sonner error on error type', () => {
    render(<ToastProvider><TestComponent /></ToastProvider>);
    fireEvent.click(screen.getByTestId('error-toast'));
    expect(mockToast.error).toHaveBeenCalledWith('Something went wrong', expect.any(Object));
  });

  it('calls sonner warning on warning type', () => {
    render(<ToastProvider><TestComponent /></ToastProvider>);
    fireEvent.click(screen.getByTestId('warning-toast'));
    expect(mockToast.warning).toHaveBeenCalledWith('Be careful', expect.any(Object));
  });

  it('calls sonner info on info type', () => {
    render(<ToastProvider><TestComponent /></ToastProvider>);
    fireEvent.click(screen.getByTestId('info-toast'));
    expect(mockToast.info).toHaveBeenCalledWith('Here is info', expect.any(Object));
  });

  it('ToastProvider renders children', () => {
    render(<ToastProvider><span data-testid="toast-provider-child">Child</span></ToastProvider>);
    expect(screen.getByTestId('toast-provider-child')).toBeInTheDocument();
  });
});
