import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';

// Helper function to stream memory buffer to Cloudinary
const uploadToCloudinary = (fileBuffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        console.error("Cloudinary stream error:", error);
        reject(error);
      } else {
        resolve(result);
      }
    });
    stream.end(fileBuffer); 
  });
};

export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, formats } = req.body;

    if (!req.files || !req.files.previewImage || !req.files.embroideryFile) {
      return res.status(400).json({ message: 'Both files are required' });
    }

    const previewFile = req.files.previewImage[0];
    const embroideryFile = req.files.embroideryFile[0];

    // 1. Upload preview image to Cloudinary (Public)
    const previewResult = await uploadToCloudinary(previewFile.buffer, {
      folder: 'kaventra_previews',
    });

    // 2. Upload embroidery file to Cloudinary (Private/Authenticated)
    const fileResult = await uploadToCloudinary(embroideryFile.buffer, {
      folder: 'kaventra_files',
      resource_type: 'raw', 
      access_mode: 'authenticated', 
    });

    // 3. Create the product in MongoDB
    const product = await Product.create({
      seller: req.user._id,
      title,
      description,
      price: Number(price),
      category,
      formats: JSON.parse(formats), 
      previewImage: previewResult.secure_url,
      privateFile: {
        originalName: embroideryFile.originalname,
        fileName: embroideryFile.originalname,
        filePath: fileResult.secure_url, 
        fileSize: embroideryFile.size,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ message: error.message || 'Upload failed' });
  }
};

export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort('-createdAt');
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// GET /api/products (Public)
export const getAllProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    
    // Build query
    let query = { status: 'active' };
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' }; // Case-insensitive search
    }

    // Fetch products and populate seller info (name and storeName)
    const products = await Product.find(query)
      .populate('seller', 'name storeName')
      .sort('-createdAt');

    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getSellerStats = async (req, res, next) => {
  try {
    // req.user comes from the protect middleware
    res.json({
      earningsBalance: req.user.earningsBalance,
      storeName: req.user.storeName
    });
  } catch (error) {
    next(error);
  }
};
