import Modal from './Modal';
import Button from './Button';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title = 'Are you sure?', message, children, confirmLabel, confirmText = 'Confirm', variant = 'danger', loading = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      {message && <p className="mb-4 text-sm text-surface-600">{message}</p>}
      {children && <div className="mb-4">{children}</div>}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel || confirmText}</Button>
      </div>
    </Modal>
  );
}
