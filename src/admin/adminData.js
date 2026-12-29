export function isAdminRecordCollection(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (record) =>
        record &&
        typeof record === "object" &&
        !Array.isArray(record) &&
        record._id !== undefined &&
        record._id !== null
    )
  );
}
