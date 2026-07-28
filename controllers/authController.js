import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// JWT Token ഉണ്ടാക്കുന്ന ഫങ്ഷൻ (30 ദിവസത്തെ വാലിഡിറ്റി)


const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'test_secret_key_123', 
    { expiresIn: '30d' }
  );
};
// const generateToken = (id) => {
//   return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
// };

// 1. User Register (Signup)
export const registerUser = async (req, res) => {
  const { name, email, password, monthlySalary } = req.body;
    
  try {
    const userExists = await User.findOne({ email });
    console.log("-------------------",userExists);
    
    if (userExists) {
      return res.status(400).json({ message: 'ഈ ഇമെയിൽ മുൻപ് രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്' });
    }

    const user = await User.create({ name, email, password, monthlySalary });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      monthlySalary: user.monthlySalary,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. User Login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        monthlySalary: user.monthlySalary,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'തെറ്റായ ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ്' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

