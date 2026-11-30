import { AppError } from '../middlewares/validParams.js';

export class AppDatabaseError extends AppError {
  constructor(message: string, statusCode: number) {
    super(message, statusCode);
    this.name = 'AppDatabaseError';
  }
}
