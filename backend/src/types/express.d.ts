declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role?: 'user' | 'admin';
      };
      postId?: string;
      parentId?: string;
      page?: string;
      cursor?: string;
    }
  }
}

export {};
