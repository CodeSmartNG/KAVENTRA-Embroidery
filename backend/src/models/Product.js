import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    
    // Formats supported by this design (e.g., ['DST', 'PES'])
    formats: [{ type: String, required: true }],
    
    // Public preview image URL (Cloudinary)
    previewImage: { type: String, required: true },
    
    // Private file info (Must NEVER be publicly accessible)
    // In Phase 5, we will use this path to generate secure download links
    privateFile: {
      originalName: String,
      fileName: String, // The saved filename on the server/storage
      filePath: String, // The path/URL to the private storage
      fileSize: Number,
    },

    status: {
      type: String,
      enum: ['draft', 'active', 'suspended'],
      default: 'active', // Set to 'active' for now, admin can moderate later
    },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
