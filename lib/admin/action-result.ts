export type ActionResult = {
  ok?: boolean;
  message?: string;
};

/**
 * Estado compartido por los formularios del admin.
 * `errors` usa el mismo formato que Zod (`campo -> mensajes`).
 */
export type FormState = ActionResult & {
  errors?: Record<string, string[]>;
};

export const initialFormState: FormState = {};
