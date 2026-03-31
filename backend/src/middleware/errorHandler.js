export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.originalUrl} was not found.` });
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode ?? 500;
  const message = error.message ?? "Something went wrong.";

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({ message });
}
