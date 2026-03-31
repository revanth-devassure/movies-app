export function toNumber(value) {
  return typeof value === "bigint" ? Number(value) : value;
}

export function mapRow(row) {
  if (!row) {
    return row;
  }

  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [key, toNumber(value)]),
  );
}

export function mapRows(rows) {
  return rows.map((row) => mapRow(row));
}
