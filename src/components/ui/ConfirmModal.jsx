import Button from './Button';
import Icon from './Icon';
import Modal from './Modal';

/** Modal konfirmasi untuk aksi penting (bayar, hapus riwayat, reset data, keluar). */
export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  children,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  danger = false,
  icon,
  confirmDisabled = false,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose} className="sm:min-w-[110px]">
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={confirmDisabled}
            loading={loading}
            className="sm:min-w-[140px]"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {(icon || message) && (
          <div className="flex items-start gap-3">
            {icon && (
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  danger ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                <Icon name={icon} />
              </span>
            )}
            {message && <p className="pt-2 text-body-md text-on-surface-variant">{message}</p>}
          </div>
        )}
        {children}
      </div>
    </Modal>
  );
}
