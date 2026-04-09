import { Toast } from './Toast';
import { useToastStore } from '../../stores/toast.store';

export function ToastProvider() {
  const { message, type, isVisible, hideToast } = useToastStore();

  return (
    <Toast
      message={message}
      type={type}
      isVisible={isVisible}
      onClose={hideToast}
    />
  );
}
