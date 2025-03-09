// pages/api/admin/events/index.js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import { authenticate, authorizeRole } from '../../../../middleware/auth';

async function handler(req, res) {
  const { method, query } = req;
  await dbConnect();

  const params = {};

  if (['pending', 'approved', 'rejected'].includes(query.status)) {
    params.status = query.status;
  }

  switch (method) {
    case 'GET':
      try {
        // Admin can view all events or events of a specific status
        const events = await Event.find(params);
        return res.status(200).json({ success: true, data: events });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }
    default:
      res.setHeader('Allow', ['GET']);
      return res.status(405).end(`Method ${method} Not Allowed`);
  }
}

export default authenticate(authorizeRole('admin')(handler));
