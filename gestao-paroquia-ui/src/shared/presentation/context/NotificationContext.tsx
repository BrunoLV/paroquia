import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

type NotificationSeverity = 'success' | 'error' | 'warning' | 'info';

interface QueuedNotification {
  key: number;
  message: string;
  severity: NotificationSeverity;
}

interface NotificationContextType {
  showNotification: (message: string, severity?: NotificationSeverity) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

/**
 * Fila centralizada de notificações (toast): preserva mensagens consecutivas sem sobrescrita
 * e oferece tempo estendido de leitura (7s) para erros críticos.
 */
export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [queue, setQueue] = useState<QueuedNotification[]>([]);
  const [current, setCurrent] = useState<QueuedNotification | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const nextKeyRef = useRef(1);

  useEffect(() => {
    if (queue.length > 0 && !current) {
      setCurrent(queue[0]);
      setQueue((prev) => prev.slice(1));
      setOpen(true);
    } else if (queue.length > 0 && current && open) {
      setOpen(false);
    }
  }, [queue, current, open]);

  const showNotification = useCallback((msg: string, sev: NotificationSeverity = 'info') => {
    const key = nextKeyRef.current++;
    setQueue((prev) => [...prev, { key, message: msg, severity: sev }]);
  }, []);

  const showSuccess = useCallback((msg: string) => showNotification(msg, 'success'), [showNotification]);
  const showError = useCallback((msg: string) => showNotification(msg, 'error'), [showNotification]);
  const showWarning = useCallback((msg: string) => showNotification(msg, 'warning'), [showNotification]);
  const showInfo = useCallback((msg: string) => showNotification(msg, 'info'), [showNotification]);

  const handleClose = useCallback((_event?: React.SyntheticEvent | Event | null, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  }, []);

  const handleExited = useCallback(() => {
    setCurrent(undefined);
  }, []);

  const contextValue = useMemo(
    () => ({ showNotification, showSuccess, showError, showWarning, showInfo }),
    [showNotification, showSuccess, showError, showWarning, showInfo],
  );

  const duration = current?.severity === 'error' ? 7000 : 5000;

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        autoHideDuration={duration}
        onClose={handleClose}
        slotProps={{ transition: { onExited: handleExited } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleClose}
          severity={current?.severity ?? 'info'}
          sx={{ width: '100%', whiteSpace: 'pre-line' }}
          variant="filled"
        >
          {current?.message ?? ''}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};
