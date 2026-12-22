import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/index.js';
import { ah, HttpError } from '../lib/util.js';

export const signToken = (userId) => jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

/** Requires a valid Bearer token and loads the user into req.me. */
export const requireAuth = ah(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Please log in.');
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, 'Session expired. Please log in again.');
  }
  const me = await User.findById(payload.sub).select('-resumeData').lean();
  if (!me) throw new HttpError(401, 'Account not found.');
  req.me = me;
  next();
});
