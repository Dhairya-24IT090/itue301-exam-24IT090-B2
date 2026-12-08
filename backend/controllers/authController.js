// Register and login controllers for customer accounts.
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;

// Shapes a customer for the response: the password hash is never included.
function toPublicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

// POST /api/v1/auth/register - creates a customer account with a bcrypt-hashed password.
async function register(req, res, next) {
  try {
    // Express 5 leaves req.body undefined when no JSON body is sent.
    const { name, email, password, phone } = req.body || {};
    const errors = [];

    if (!name || name.trim() === '') errors.push('name is required');
    if (!email || !EMAIL_PATTERN.test(email)) errors.push('email must be a valid email address');
    if (!password || password.length < 6) errors.push('password must be at least 6 characters');
    if (phone && !PHONE_PATTERN.test(phone)) errors.push('phone must be exactly 10 digits');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Invalid registration data', errors });
    }

    // A duplicate email is a conflict, not a validation error.
    const existingCustomer = await Customer.findOne({ email: email.toLowerCase() });
    if (existingCustomer) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // The role is hardcoded to customer: any role sent by the client is ignored.
    const customer = await Customer.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: 'customer',
    });

    return res.status(201).json({ success: true, data: { customer: toPublicCustomer(customer) } });
  } catch (error) {
    return next(error);
  }
}

// POST /api/v1/auth/login - verifies the password and issues a JWT valid for 1 hour.
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    // password is select:false in the schema, so it must be requested explicitly.
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');

    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, customer.password);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // The token carries only what protected routes need: the customer id and the role.
    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    return res.status(200).json({ success: true, data: { token, customer: toPublicCustomer(customer) } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
