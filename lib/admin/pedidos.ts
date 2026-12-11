export const ESTADOS_PEDIDO = [
  "pendiente",
  "pagado",
  "enviado",
  "entregado",
  "cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

export const ETIQUETAS_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

/**
 * Transiciones permitidas según el flujo del documento de admin:
 * pendiente -> pagado -> enviado -> entregado
 * pendiente/pagado -> cancelado
 */
export const TRANSICIONES_PEDIDO: Record<EstadoPedido, EstadoPedido[]> = {
  pendiente: ["pagado", "cancelado"],
  pagado: ["enviado", "cancelado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
};

export function esEstadoPedido(value: string): value is EstadoPedido {
  return ESTADOS_PEDIDO.includes(value as EstadoPedido);
}
