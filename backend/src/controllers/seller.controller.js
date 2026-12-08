import User from '../models/User.js';

export const requestWithdrawal = async (req, res, next) => {
  try {
    const { bankName, accountNumber, accountName } = req.body;
    const user = await User.findById(req.user._id);

    if (user.earningsBalance <= 0) {
      return res.status(400).json({ message: 'You do not have any funds to withdraw.' });
    }

    // Move funds from earningsBalance to pendingPayout
    user.pendingPayout += user.earningsBalance;
    user.earningsBalance = 0;
    
    // Save bank details
    user.bankDetails = { bankName, accountNumber, accountName };
    
    await user.save();

    res.json({ 
      message: 'Withdrawal requested successfully. Admin will process your payment shortly.',
      pendingPayout: user.pendingPayout 
    });
  } catch (error) {
    next(error);
  }
};
