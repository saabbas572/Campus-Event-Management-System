// pages/api/admin/users/[id].js
import dbConnect from '../../../../lib/dbConnect';
import User from '../../../../models/User';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import { isValidObjectId } from 'mongoose';

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  await dbConnect();

  const { id } = req.query;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: 'Invalid user ID' });
  }

  try {
    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export default authenticate(authorizeRole('admin')(handler));
