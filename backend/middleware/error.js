// Throw this anywhere (Express 5 forwards async throws too); errorHandler turns it into a JSON response.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (req, res, next) => next(new HttpError(404, 'Not found'));

// Keep all 4 parameters: Express only treats 4-argument functions as error handlers
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  // body-parser errors (bad JSON, body too large) carry their own 4xx status
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status >= 500) console.error(err);
  // Never leak internals (SQL errors, stack traces) to the client
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : err.message });
}
