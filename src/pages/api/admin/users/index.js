// pages/api/admin/users/index.js
import dbConnect from '../../../../lib/dbConnect';
import User from '../../../../models/User';
import { authenticate, authorizeRole } from '../../../../middleware/auth';

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  await dbConnect();

  const role = req.query.role;

  if (role && !['student', 'organizer'].includes(role)) {
    return res.status(400).json({ success: false, error: 'Invalid role' });
  }

  const roleQuery = { $in: ['student', 'organizer'] }

  if (role) {
    roleQuery.$in = [role];
  }

  try {
    // Find users whose role is either "student" or "organizer"
    const users = await User.find({ role: roleQuery }).select('-password');
    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export default authenticate(authorizeRole('admin')(handler));
