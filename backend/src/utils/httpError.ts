import { AppError } from '../middlewares/validParams.js';

export class HttpError extends AppError {
  constructor(message: string, statusCode: number) {
    super(message, statusCode);
    this.name = 'HttpError';
  }
}
