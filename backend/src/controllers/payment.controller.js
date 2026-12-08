import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import crypto from 'crypto';

// 1. Initialize Paystack Checkout
export const initializePayment = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Generate a unique reference for this transaction
    const reference = `KAV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Paystack expects the amount in Kobo (₦1 = 100 Kobo)
    const amountInKobo = product.price * 100;

    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: req.user.email,
        amount: amountInKobo,
        reference,
        callback_url: `${process.env.CLIENT_URL}/?payment=success`,
      }),
    });

    const paystackData = await paystackResponse.json();
    if (!paystackData.status) return res.status(400).json({ message: 'Payment initialization failed' });

    // Save the pending order in MongoDB
    const commission = product.price * 0.15;
    const sellerEarnings = product.price - commission;

    await Order.create({
      buyer: req.user._id,
      seller: product.seller,
      product: product._id,
      amount: product.price,
      commission,
      sellerEarnings,
      paystackReference: reference,
      status: 'pending',
    });

    // Send the Paystack checkout URL to the frontend
    res.json({ authorization_url: paystackData.data.authorization_url });
  } catch (error) {
    next(error);
  }
};

// 2. Verify Payment via Paystack Webhook
export const handleWebhook = async (req, res) => {
  try {
    // Verify the event is actually from Paystack using the secret key
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (hash !== req.headers['x-paystack-signature']) {
      return res.status(401).send('Invalid signature');
    }

    const event = req.body;
    
    if (event.event === 'charge.success') {
      const reference = event.data.reference;
      
      // Find the order and update it
      const order = await Order.findOne({ paystackReference: reference, status: 'pending' });
      
      if (order) {
        order.status = 'paid';
        await order.save();

        // Add the 85% earnings to the seller's balance
        const seller = await User.findById(order.seller);
        if (seller) {
          seller.earningsBalance += order.sellerEarnings;
          await seller.save();
        }
        
        console.log(`✅ Payment successful for order: ${reference}`);
      }
    }

    res.status(200).send('Webhook received');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Webhook error');
  }
};

// 3. Get Buyer's Orders (For the download center)
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id, status: 'paid' })
      .populate('product', 'title previewImage')
      .populate('seller', 'storeName')
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// 4. Secure File Download
export const downloadFile = async (req, res, next) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.orderId, 
      buyer: req.user._id, 
      status: 'paid' 
    }).populate('product');

    if (!order || !order.product) {
      return res.status(403).json({ message: 'You do not have permission to download this file or it was not paid for.' });
    }

    // Return the Cloudinary authenticated URL
    // (Note: For extra security in production, you can generate a time-limited Signed URL here)
    res.json({ downloadUrl: order.product.privateFile.filePath });
  } catch (error) {
    next(error);
  }
};

// 5. Verify Payment manually (Fallback if webhook fails)
export const verifyPayment = async (req, res, next) => {
  try {
    const { reference } = req.params;

    // Check Paystack directly to see if this reference was successful
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    });

    const data = await response.json();

    if (data.status && data.data.status === 'success') {
      // Find the order
      const order = await Order.findOne({ paystackReference: reference });

      if (order && order.status === 'pending') {
        // Mark as paid
        order.status = 'paid';
        await order.save();

        // Add earnings to seller
        const seller = await User.findById(order.seller);
        if (seller) {
          seller.earningsBalance += order.sellerEarnings;
          await seller.save();
        }
      }
      res.json({ message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ message: 'Payment not successful' });
    }
  } catch (error) {
    next(error);
  }
};
