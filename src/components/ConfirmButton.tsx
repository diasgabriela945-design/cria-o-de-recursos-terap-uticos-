"use client";

/** Botão que pede confirmação antes de enviar (usado para excluir). */
export function ConfirmButton({
  message,
  children,
  className = "btn-secondary w-full text-danger",
  formAction,
}: {
  message: string;
  children: React.ReactNode;
  className?: string;
  formAction?: (fd: FormData) => void | Promise<void>;
}) {
  return (
    <button
      type="submit"
      formAction={formAction}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
