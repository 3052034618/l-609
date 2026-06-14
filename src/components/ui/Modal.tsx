import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  size?: ModalSize;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  footer?: React.ReactNode;
  className?: string;
  overlayClassName?: string;
}

const sizeStyles: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-6xl",
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "md",
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  footer,
  className,
  overlayClassName,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, closeOnEsc]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === overlayRef.current) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-900/50 backdrop-blur-sm animate-fade-in",
        overlayClassName
      )}
    >
      <div
        className={cn(
          "relative w-full bg-white dark:bg-primary-900 rounded-2xl shadow-2xl overflow-hidden animate-slide-up border border-primary-200 dark:border-primary-800",
          sizeStyles[size],
          className
        )}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400" />

        {(title || showCloseButton) && (
          <div className="flex items-start justify-between p-6 pb-4 border-b border-primary-100 dark:border-primary-800">
            <div className="flex-1">
              {title && (
                <h2 className="text-xl font-bold text-primary-900 dark:text-white font-display">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors"
              >
                <X className="w-5 h-5 text-primary-500 dark:text-primary-400" />
              </button>
            )}
          </div>
        )}

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>

        {footer && (
          <div className="p-6 pt-4 border-t border-primary-100 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConfirmModalProps extends Omit<ModalProps, "children" | "footer"> {
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  confirmVariant?: "primary" | "secondary" | "success" | "warning" | "danger";
  isLoading?: boolean;
}

export function ConfirmModal({
  confirmText = "确认",
  cancelText = "取消",
  onConfirm,
  confirmVariant = "primary",
  isLoading = false,
  ...props
}: ConfirmModalProps) {
  return (
    <Modal
      {...props}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={props.onClose}>
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmText}
          </Button>
        </div>
      }
    >
      {props.children}
    </Modal>
  );
}
