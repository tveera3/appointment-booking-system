export class DateUtils {
  /**
   * Format date to YYYY-MM-DD
   */
  static formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Parse date string
   */
  static parseDate(dateString: string): Date {
    return new Date(dateString);
  }

  /**
   * Check if date is in the past
   */
  static isPastDate(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date < today;
  }

  /**
   * Get day of week from date
   */
  static getDayOfWeek(date: Date): number {
    return date.getDay();
  }

  /**
   * Add days to a date
   */
  static addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}

export class ApiResponse<T = any> {
  constructor(
    public success: boolean,
    public data?: T,
    public error?: string,
    public statusCode: number = 200
  ) {}

  static ok<T>(data: T): ApiResponse<T> {
    return new ApiResponse(true, data, undefined, 200);
  }

  static created<T>(data: T): ApiResponse<T> {
    return new ApiResponse(true, data, undefined, 201);
  }

  static badRequest(error: string): ApiResponse {
    return new ApiResponse(false, undefined, error, 400);
  }

  static unauthorized(error: string = 'Unauthorized'): ApiResponse {
    return new ApiResponse(false, undefined, error, 401);
  }

  static forbidden(error: string = 'Forbidden'): ApiResponse {
    return new ApiResponse(false, undefined, error, 403);
  }

  static notFound(error: string = 'Not found'): ApiResponse {
    return new ApiResponse(false, undefined, error, 404);
  }

  static serverError(error: string = 'Internal server error'): ApiResponse {
    return new ApiResponse(false, undefined, error, 500);
  }
}

