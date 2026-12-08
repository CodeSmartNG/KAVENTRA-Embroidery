import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    amount: { type: Number, required: true }, // Total price paid by customer
    commission: { type: Number, required: true }, // 15% platform fee
    sellerEarnings: { type: Number, required: true }, // 85% for the seller
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    paystackReference: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
