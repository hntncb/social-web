import { NextFunction, Request, Response } from 'express';
import { createBodySchema, paramsSchema } from './comment.schema.js';
import { createLogger } from '../../utils/logger.js';

const log = createLogger('comment');

export const validateParamId = (req: Request, res: Response, next: NextFunction) => {
  const result = paramsSchema.safeParse(req.params);

  if (!result.success) {
    log.warn({ result }, 'validate_params_error');
    return res.status(400).json({
      success: false,
      message: 'Params không hợp lệ',
    });
  }

  req.postId = result.data.postId;
  req.parentId = result.data.parentId;

  next();
};

export const validateBody = (req: Request, res: Response, next: NextFunction) => {
  const result = createBodySchema.safeParse(req.body);

  if (!result.success) {
    log.warn({ result }, 'validate_body_error');
    return res.status(400).json({
      success: false,
      message: 'Params không hợp lệ',
    });
  }

  req.body.content = result.data.content;
  req.body.parentId = result.data.parentId;

  next();
};
