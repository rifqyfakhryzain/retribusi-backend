/**
 * Kelas dasar error kustom aplikasi (Operational Error)
 */
class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message = "Bad Request") {
    super(message, 400);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource tidak ditemukan") {
    super(message, 404);
  }
}

class ConflictError extends AppError {
  constructor(message = "Konflik data") {
    super(message, 409);
  }
}

class FraudAlertError extends BadRequestError {
  constructor(
    message = "Peringatan integritas lokasi / fraud terdeteksi",
    details = null,
  ) {
    super(message);
    this.isFraud = true;
    this.details = details;
  }
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  FraudAlertError,
};
