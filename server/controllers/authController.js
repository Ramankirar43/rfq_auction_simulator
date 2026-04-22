const { loginDemo, getDemoUsers } = require('../services/authService');
async function login(req,res,next){
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = await loginDemo(email,password);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ user });
  } catch (e) { next(e); }
}
async function demoUsers(req, res, next) {
  try {
    const users = await getDemoUsers();
    res.json(users);
  } catch (e) {
    next(e);
  }
}
module.exports = { login, demoUsers };
