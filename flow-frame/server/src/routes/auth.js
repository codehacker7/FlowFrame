const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { sign } = require('../utils/auth');
const router = express.Router();

/* POST /api/auth/signup */
router.post(
  '/signup',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    if (await User.exists({ email })) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    const user = await User.create({ email, password });
    res.status(201).json({
      token: sign(user),
      user: { email: user.email, roles: user.roles },
    });
  }
);

/* POST /api/auth/login */
router.post(
  '/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matches(password)))
      return res.status(401).json({ error: 'Invalid credentials' });

    res.json({
      token: sign(user),
      user: { email: user.email, roles: user.roles },
    });
  }
);

module.exports = router;
