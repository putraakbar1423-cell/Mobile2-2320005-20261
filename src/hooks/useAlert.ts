import { useState, useCallback } from "react";
import { AlertType } from "@/components/Alert";

interface AlertState {
  visible: boolean;
  type: AlertType;
  message: string;
}

export function useAlert() {
  const [alert, setAlert] = useState<AlertState>({
    visible: false,
    type: "info",
    message: "",
  });

  const showAlert = useCallback(
    (type: AlertType, message: string) => {
      setAlert({
        visible: true,
        type,
        message,
      });
    },
    []
  );

  const showSuccess = useCallback((message: string) => {
    showAlert("success", message);
  }, [showAlert]);

  const showError = useCallback((message: string) => {
    showAlert("error", message);
  }, [showAlert]);

  const showWarning = useCallback((message: string) => {
    showAlert("warning", message);
  }, [showAlert]);

  const showInfo = useCallback((message: string) => {
    showAlert("info", message);
  }, [showAlert]);

  const hideAlert = useCallback(() => {
    setAlert((prev) => ({ ...prev, visible: false }));
  }, []);

  return {
    alert,
    showAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideAlert,
  };
}
