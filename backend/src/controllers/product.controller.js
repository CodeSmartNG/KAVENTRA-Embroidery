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
    const previewResult = await cloudinary.uploader.upload(previewFile.path, {
      folder: 'kaventra_previews',
    });

    // 2. Upload embroidery file to Cloudinary (Private/Authenticated)
    // We use resource_type: 'raw' so it accepts non-image files like DST/PES
    const fileResult = await cloudinary.uploader.upload(embroideryFile.path, {
      folder: 'kaventra_files',
      resource_type: 'raw', 
      access_mode: 'authenticated', // Keeps the file private! (Secure download link needed)
    });

    // 3. Safely try to delete the local temp files (Wrap in try/catch just in case)
    try {
      if (fs.existsSync(previewFile.path)) fs.unlinkSync(previewFile.path);
      if (fs.existsSync(embroideryFile.path)) fs.unlinkSync(embroideryFile.path);
    } catch (cleanupError) {
      console.warn('Could not delete temp files:', cleanupError.message);
    }

    // 4. Create the product in MongoDB
    const product = await Product.create({
      seller: req.user._id,
      title,
      description,
      price: Number(price),
      category,
      formats: JSON.parse(formats), 
      previewImage: previewResult.secure_url, // Cloudinary HTTPS URL
      privateFile: {
        originalName: embroideryFile.originalname,
        fileName: embroideryFile.filename,
        filePath: fileResult.secure_url, // Store the Cloudinary Secure URL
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
