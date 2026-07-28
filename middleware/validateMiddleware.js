import { check, validationResult } from 'express-validator';

// Signup ഫോം വാലിഡേഷൻ
export const registerValidation = [
  check('name', 'പേര് നിർബന്ധമാണ്').notEmpty(),
  check('email', 'ശരിയായ ഇമെയിൽ നൽകുക').isEmail(),
  check('password', 'പാസ്‌വേഡ് കുറഞ്ഞത് 6 അക്ഷരങ്ങളെങ്കിലും വേണം').isLength({ min: 6 })
];

// Login ഫോം വാലിഡേഷൻ
export const loginValidation = [
  check('email', 'ശരിയായ ഇമെയിൽ നൽകുക').isEmail(),
  check('password', 'പാസ്‌വേഡ് നൽകുക').exists()
];

// എററുകൾ ഉണ്ടെങ്കിൽ കാണിക്കാൻ
export const validate = (req, res, next) => {


  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};


