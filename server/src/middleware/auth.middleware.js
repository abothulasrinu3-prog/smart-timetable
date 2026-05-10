import { User } from '../models/user.model.js';

const demoPrefix = 'demo-token:';

export const protect = async (req, res, next) => {
  try {
    const auth = req.header('Authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const headerEmail = req.header('x-user-email') || req.body.userEmail;

    if (token.startsWith(demoPrefix) || headerEmail) {
      const email = (token.startsWith(demoPrefix) ? token.slice(demoPrefix.length) : headerEmail).toLowerCase();
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({ email, name: email.split('@')[0] });
      }
      req.user = user;
      return next();
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication token is required.' });
    }

    return res.status(401).json({ success: false, message: 'Unsupported token. Please sign in again.' });
  } catch (error) {
    next(error);
  }
};
