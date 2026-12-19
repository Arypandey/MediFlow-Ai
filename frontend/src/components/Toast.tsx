import React, { useCallback } from 'react';
import { toast as sonnerToast } from 'sonner';

type ToastType = 'success' | 'error' | 'warning' | 'info';

export const useToast = () => {
  const toast = useCallback(
    (type: ToastType, message: string, options?: any) => {
      const config = {
        position: 'top-right',
        ...options,
      };
      if (type === 'success') return sonnerToast.success(message, config);
      if (type === 'error') return sonnerToast.error(message, config);
      if (type === 'warning') return sonnerToast.warning(message, config);
      return sonnerToast.info(message, config);
    },
    []
  );

  return { toast };
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};
