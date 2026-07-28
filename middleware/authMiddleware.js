import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Token-ൽ നിന്ന് User ID എടുത്ത് വിവരങ്ങൾ req.user-ൽ ചേർക്കുന്നു
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'അനുമതിയില്ല, Token കാലാവധി കഴിഞ്ഞു' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'അനുമതിയില്ല, Token ലഭിച്ചില്ല' });
  }
};