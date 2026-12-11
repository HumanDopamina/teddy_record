"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/action-result";

type ActionButtonProps = {
  action: () => Promise<ActionResult>;
  label: string;
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "xs" | "icon" | "icon-sm";
  confirmTitle?: string;
  confirmDescription?: string;
  confirmLabel?: string;
  /** Ruta a la que navegar después de una acción exitosa (por ejemplo, tras eliminar). */
  redirectTo?: string;
};

export function ActionButton({
  action,
  label,
  variant = "outline",
  size = "sm",
  confirmTitle,
  confirmDescription,
  confirmLabel = "Confirmar",
  redirectTo,
}: ActionButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function ejecutar() {
    setResult(null);
    startTransition(async () => {
      const response = await action();
      setResult(response);

      if (response.ok) {
        setOpen(false);

        if (redirectTo) {
          router.push(redirectTo);
        } else {
          router.refresh();
        }
      }
    });
  }

  const contenido = (
    <>
      {pending ? <Loader2 className="size-4 animate-spin" /> : null}
      {label}
    </>
  );

  return (
    <span className="inline-flex flex-col items-start gap-1">
      {confirmTitle ? (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                variant={variant}
                size={size}
                disabled={pending}
              />
            }
          >
            {contenido}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
              <AlertDialogDescription>
                {confirmDescription}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                variant={variant === "destructive" ? "destructive" : "default"}
                disabled={pending}
                onClick={ejecutar}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {confirmLabel}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button
          type="button"
          variant={variant}
          size={size}
          disabled={pending}
          onClick={ejecutar}
        >
          {contenido}
        </Button>
      )}
      {result?.message ? (
        <span
          className={
            result.ok
              ? "text-xs text-emerald-600 dark:text-emerald-400"
              : "text-xs text-destructive"
          }
        >
          {result.message}
        </span>
      ) : null}
    </span>
  );
}
