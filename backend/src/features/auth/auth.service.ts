import bcrypt from 'bcrypt';
import { generateAccessToken } from '../../utils/jwt.js';
import { createLogger } from '../../utils/logger.js';
import { LoginInput, AuthResult, RegisterInput, UserDomain } from './auth.types.js';
import { HttpError } from '../../utils/httpError.js';
import { insertUser, findByUsernameWithPassword, findExistsByUsername } from './auth.repository.js';

const SALT_ROUNDS = 10;
const log = createLogger('auth');

export const userLogin = async ({ username, password }: LoginInput): Promise<AuthResult> => {
  log.debug({ username }, 'login attempt');
  //lấy password hash để xác thực
  const user = await findByUsernameWithPassword(username);

  if (!user) {
    log.warn({ username, reason: 'user_not_found' }, 'login fail');

    throw new HttpError('tai khoan hoac mat khau khong dung', 401);
  }
  //xác thực
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    log.warn({ username, reason: 'wrong_password' }, 'login fail');

    throw new HttpError('tai khoan hoac mat khau khong dung', 401);
  }

  //tạo accesssToken
  const accessToken = generateAccessToken(user);

  if (!accessToken) {
    log.info({ username }, 'access token create failed');
    throw new HttpError('access token error', 400);
  }

  const result = {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    },
    accessToken,
  };
  return result;
};

export const createUser = async ({
  email,
  username,
  password,
}: RegisterInput): Promise<UserDomain> => {
  //kiểm tra user có tồn tại không
  const existingUser = await findExistsByUsername(username);

  if (existingUser) {
    log.warn({ email, username, reason: 'username da ton tai' }, 'register fail');
    throw new HttpError('username da ton tai', 409);
  }
  //hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = insertUser({
    email: email ?? null,
    username,
    passwordHash,
  });

  return result;
};
