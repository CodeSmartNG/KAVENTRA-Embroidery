import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs';

export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, formats } = req.body;

    if (!req.files || !req.files.previewImage || !req.files.embroideryFile) {
      return res.status(400).json({ message: 'Both a preview image and an embroidery file are required' });
    }

    const previewFile = req.files.previewImage[0];
    const embroideryFile = req.files.embroideryFile[0];

    // 1. Upload preview image to Cloudinary (Public)
    const result = await cloudinary.uploader.upload(previewFile.path, {
      folder: 'kaventra_previews',
    });

    // Delete the local temp image file after uploading to Cloudinary
    fs.unlinkSync(previewFile.path);

    // 2. Create the product in MongoDB
    // We store the local path of the embroidery file. In Phase 5, we will secure this.
    const product = await Product.create({
      seller: req.user._id,
      title,
      description,
      price: Number(price),
      category,
      formats: JSON.parse(formats), // Assuming formats is sent as a JSON string array from frontend
      previewImage: result.secure_url, // Cloudinary HTTPS URL
      privateFile: {
        originalName: embroideryFile.originalname,
        fileName: embroideryFile.filename,
        filePath: embroideryFile.path, // The local path in private-storage
        fileSize: embroideryFile.size,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error('Product creation error:', error);
    next(error);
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
