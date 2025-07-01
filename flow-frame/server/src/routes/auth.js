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

/* GET /api/auth/users - Fetch all users for ML service */
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({})
      .select('name email skills roles current_workload max_capacity availability experience_level past_issues_solved')
      .lean();

    const transformedUsers = users.map(user => ({
      id: user._id.toString(),
      name: user.name || 'Unknown',
      email: user.email,
      skills: user.skills || [],
      role: user.roles?.[0] || 'developer',
      current_workload: user.current_workload || 0,
      max_capacity: user.max_capacity || 8,
      availability: user.availability !== false,
      experience_level: user.experience_level || 'junior',
      past_tasks: user.past_issues_solved || []
    }));

    res.json({
      success: true,
      users: transformedUsers,
      total_count: transformedUsers.length
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

module.exports = router;
