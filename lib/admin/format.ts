const formatoUSD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatoFecha = new Intl.DateTimeFormat("es", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const formatoFechaHora = new Intl.DateTimeFormat("es", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatearPrecio(centavos: number) {
  return formatoUSD.format(centavos / 100);
}

export function formatearFecha(fecha: Date) {
  return formatoFecha.format(fecha);
}

export function formatearFechaHora(fecha: Date) {
  return formatoFechaHora.format(fecha);
}

export function numeroPedido(id: number) {
  return `#${String(id).padStart(4, "0")}`;
}

export function precioParaInput(centavos: number | null | undefined) {
  if (centavos === null || centavos === undefined) {
    return "";
  }

  return (centavos / 100).toFixed(2);
}
