const admin = (req, res, next) => {
  if (req.user && req.user.usertype === 'ADMIN') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
};

export default admin;
