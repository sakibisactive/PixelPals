import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
  let token = req.headers.authorization;

  if (token && token.startsWith('Bearer ')) {
    try {
      token = token.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'pixelpals_secret_key');
      req.userId = decoded.userId;
      return next();
    } catch (err) {
      return res.status(401).json({ success: false, error: 'Not authorized, token failed.' });
    }
  }

  return res.status(401).json({ success: false, error: 'Not authorized, no token provided.' });
};
