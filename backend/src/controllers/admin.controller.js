import User from '../models/User.js';
import Product from '../models/Product.js';

// Get all users (with optional role filtering)
export const getUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    let query = {};
    if (role) query.role = role;
    if (status) query.sellerStatus = status;

    const users = await User.find(query).select('-password').sort('-createdAt');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// Update seller status (Approve/Reject)
export const updateSellerStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { sellerStatus: status },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// Get platform stats for admin dashboard
export const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSellers = await User.countDocuments({ role: 'seller' });
    const pendingSellers = await User.countDocuments({ sellerStatus: 'pending' });
    const totalProducts = await Product.countDocuments();

    res.json({ totalUsers, totalSellers, pendingSellers, totalProducts });
  } catch (error) {
    next(error);
  }
};

// Pay a seller (Reset their pendingPayout to 0)
export const paySeller = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.role !== 'seller') {
      return res.status(404).json({ message: 'Seller not found' });
    }

    // Check pendingPayout instead of earningsBalance
    if (!user.pendingPayout || user.pendingPayout <= 0) {
      return res.status(400).json({ message: 'Seller has no pending withdrawal requests' });
    }

    const amountPaid = user.pendingPayout;

    // Reset the pending payout to 0
    user.pendingPayout = 0;
    await user.save();
    
    res.json({ message: `Successfully paid out ₦${amountPaid.toLocaleString()} to ${user.storeName}`, amountPaid });
  } catch (error) {
    next(error);
  }
};
