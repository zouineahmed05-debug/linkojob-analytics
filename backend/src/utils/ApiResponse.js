/**
 * Format de réponse unique pour toute l'API, pour que le Front-End
 * puisse toujours lire { success, data, meta } de la même façon.
 */
class ApiResponse {
  static send(res, { statusCode = 200, data = null, message = 'OK', meta = null }) {
    return res.status(statusCode).json({
      success: statusCode < 400,
      message,
      data,
      ...(meta ? { meta } : {})
    });
  }
}

module.exports = ApiResponse;
