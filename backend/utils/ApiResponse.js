/**
 * Standardized success response wrapper so every endpoint returns
 * a consistent shape: { success, statusCode, message, data }.
 */
class ApiResponse {
  constructor(statusCode, data = null, message = 'Success') {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}

export default ApiResponse;
