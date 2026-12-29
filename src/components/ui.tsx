import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { PaymentStatus, ReservationStatus, ToastMessage } from '../types';

/**
 * Minimal geometric PickleReserve brand emblem inspired by court service lines.
 */
export function BrandMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="4"
        fill="#143628"
      />
      <rect
        x="6"
        y="6"
        width="16"
        height="16"
        stroke="#F7F5F0"
        strokeWidth="1.5"
      />
      <line x1="6" y1="14" x2="22" y2="14" stroke="#9EC150" strokeWidth="1.75" />
      <line x1="14" y1="6" x2="14" y2="22" stroke="#F7F5F0" strokeWidth="1.25" />
    </svg>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  containerClassName = '',
}: {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#143628] text-[#F7F5F0] p-6 text-center ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <BrandMark className="w-10 h-10 mb-3" />
        <span className="text-sm font-medium text-[#E7F0CF]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#ECEAE4] ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    </div>
  );
}

/**
 * Accessible status indicator — always pairs color with an explicit icon and text label.
 */
export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const styles: Record<
    ReservationStatus,
    { bg: string; ink: string; border: string; icon: React.ReactNode }
  > = {
    Processing: {
      bg: 'bg-[#F6EEDC]',
      ink: 'text-[#6F4B0C]',
      border: 'border-[#E1CF9F]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    Approved: {
      bg: 'bg-[#E2EEE7]',
      ink: 'text-[#174C35]',
      border: 'border-[#B6D3C2]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    Rejected: {
      bg: 'bg-[#F7E4E2]',
      ink: 'text-[#84251E]',
      border: 'border-[#E3B8B3]',
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    Cancelled: {
      bg: 'bg-[#EBEAE5]',
      ink: 'text-[#474E4A]',
      border: 'border-[#D4D2C9]',
      icon: <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };

  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-[4px] whitespace-nowrap shrink-0 ${s.bg} ${s.ink} ${s.border}`}
    >
      {s.icon}
      <span>{status}</span>
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<
    PaymentStatus,
    { bg: string; ink: string; border: string; icon: React.ReactNode }
  > = {
    Unpaid: {
      bg: 'bg-[#EBEAE5]',
      ink: 'text-[#474E4A]',
      border: 'border-[#D4D2C9]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    'Pending Verification': {
      bg: 'bg-[#F6EEDC]',
      ink: 'text-[#6F4B0C]',
      border: 'border-[#E1CF9F]',
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    Verified: {
      bg: 'bg-[#E2EEE7]',
      ink: 'text-[#174C35]',
      border: 'border-[#B6D3C2]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    'Paid Onsite': {
      bg: 'bg-[#E2EEE7]',
      ink: 'text-[#174C35]',
      border: 'border-[#B6D3C2]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    Voided: {
      bg: 'bg-[#F7E4E2]',
      ink: 'text-[#84251E]',
      border: 'border-[#E3B8B3]',
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };

  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-[4px] whitespace-nowrap shrink-0 ${s.bg} ${s.ink} ${s.border}`}
    >
      {s.icon}
      <span>{status}</span>
    </span>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<string, string> = {
    primary: 'bg-[#1F513D] text-[#FFFFFF] hover:bg-[#143628]',
    secondary: 'bg-[#E7F0CF] text-[#143628] hover:bg-[#D9E7B6]',
    outline:
      'bg-transparent border border-[#C6C2B6] text-[#1E2421] hover:bg-[#EFEDE7] hover:border-[#143628]',
    ghost: 'bg-transparent text-[#1E2421] hover:bg-[#EFEDE7]',
    danger: 'bg-[#84251E] text-[#FFFFFF] hover:bg-[#6A1D17]',
  };

  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs min-h-[36px]',
    md: 'px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-6 py-3 text-sm min-h-[46px]',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-sm font-medium text-[#1E2421] mb-1.5"
    >
      {children}
      {required && (
        <span className="text-[#84251E] ml-1" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export const inputBaseClass =
  'w-full bg-white border border-[#C6C2B6] rounded-[4px] px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#7B837E] transition-colors focus:border-[#1F513D] focus:outline-none disabled:bg-[#EFEDE7] disabled:text-[#7B837E]';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#143628]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`w-full ${maxWidth} bg-white border border-[#DCD9D0] rounded-[6px] shadow-xl overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#DCD9D0]">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-[#1E2421]">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-[#555F59] mt-0.5">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-[#555F59] hover:text-[#1E2421] hover:bg-[#EFEDE7] rounded-[4px] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-6 py-4 bg-[#F7F5F0] border-t border-[#DCD9D0] flex flex-wrap items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger';
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={confirmVariant}
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-[#555F59] leading-relaxed">{message}</p>
    </Modal>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[#C6C2B6] rounded-[4px] bg-[#FAF9F6]">
      <div className="text-[#555F59] mb-3">{icon}</div>
      <h3 className="text-base font-semibold text-[#1E2421]">{title}</h3>
      <p className="text-sm text-[#555F59] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="border border-[#DCD9D0] rounded-[4px] overflow-hidden bg-white" aria-busy="true">
      <div className="divide-y divide-[#ECEAE4]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid gap-4 px-4 py-3.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div key={cIdx} className="h-4 bg-[#EFEDE7] rounded-[3px] animate-pulse" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DCD9D0] text-sm">
      <span className="text-[#555F59] tabular-nums">
        Page {page} of {totalPages} · {totalItems} {totalItems === 1 ? 'record' : 'records'}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-[#174C35] shrink-0 mt-0.5" />,
          info: <Info className="w-4 h-4 text-[#1F513D] shrink-0 mt-0.5" />,
          warning: <AlertCircle className="w-4 h-4 text-[#6F4B0C] shrink-0 mt-0.5" />,
          error: <XCircle className="w-4 h-4 text-[#84251E] shrink-0 mt-0.5" />,
        };
        const borderMap = {
          success: 'border-[#B6D3C2]',
          info: 'border-[#DCD9D0]',
          warning: 'border-[#E1CF9F]',
          error: 'border-[#E3B8B3]',
        };
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 bg-white border ${borderMap[toast.type]} rounded-[4px] p-3.5 shadow-lg`}
          >
            {iconMap[toast.type]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#1E2421]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#555F59] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#555F59] hover:text-[#1E2421] p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function SampleDataNotice({ onBookClick }: { onBookClick?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#EFEDE7] border border-[#DCD9D0] rounded-[4px] text-xs text-[#474E4A]">
      <div className="flex items-center gap-2">
        <Info className="w-3.5 h-3.5 shrink-0 text-[#1F513D]" aria-hidden="true" />
        <span>
          Showing clearly identified sample design data for interface preview.
          In production, live records load from Flask and PostgreSQL 18.
        </span>
      </div>
      {onBookClick && (
        <button
          type="button"
          onClick={onBookClick}
          className="font-medium text-[#1F513D] underline underline-offset-2 hover:text-[#143628] whitespace-nowrap cursor-pointer"
        >
          Test guest booking
        </button>
      )}
    </div>
  );
}
