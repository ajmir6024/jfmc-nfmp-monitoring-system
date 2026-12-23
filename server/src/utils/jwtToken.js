
import jwt from 'jsonwebtoken';
import ApiError from './ApiError.js';

const MIN_SECRET_BYTES = 32;

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < MIN_SECRET_BYTES) {
    throw new ApiError(
      500,
      'JWT_SECRET must be set and contain at least 32 bytes.'
    );
  }

  return secret;
};

export const signAuthToken = (userId, tokenVersion) => {
  return jwt.sign(
    {
      sub: String(userId),
      tokenVersion,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      algorithm: 'HS256',
    }
  );
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
  });
};
