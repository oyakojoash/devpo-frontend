$ErrorActionPreference = 'Stop'
$root = 'C:\Users\hp\Desktop\memo\proto1\new\devpo-backend'
$utf8 = [System.Text.UTF8Encoding]::new($false)
function Write-BackendFile([string]$name, [string]$text) {
  [System.IO.File]::WriteAllText((Join-Path $root $name), $text, $utf8)
}

$imagePath = Join-Path $root 'routes/imageRoutes.js'
$image = [System.IO.File]::ReadAllText($imagePath)
$image = $image.Replace("const crypto = require('crypto');`r`nconst path = require('path');`r`nconst crypto = require('crypto');`r`nconst path = require('path');", "const crypto = require('crypto');`r`nconst path = require('path');")
$image = $image.Replace("folder: 'website_uploads', public_id: filename", "folder: process.env.CLOUDINARY_FOLDER || 'website_seed', public_id: filename")
[System.IO.File]::WriteAllText($imagePath, $image, $utf8)

$adminPath = Join-Path $root 'routes/admin.js'
$admin = [System.IO.File]::ReadAllText($adminPath)
$duplicateLimiter = "const rateLimit = require('express-rate-limit');`r`nconst adminLoginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });`r`nconst rateLimit = require('express-rate-limit');`r`nconst adminLoginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });"
$singleLimiter = "const rateLimit = require('express-rate-limit');`r`nconst adminLoginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });"
$admin = $admin.Replace($duplicateLimiter, $singleLimiter)
[System.IO.File]::WriteAllText($adminPath, $admin, $utf8)

Write-BackendFile 'routes/cart.js' @'
const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.productId').lean();
    return res.json({ items: cart?.items || [] });
  } catch (error) {
    console.error('Cart fetch failed:', error.message);
    return res.status(500).json({ message: 'Failed to load cart' });
  }
});

router.post('/', protect, async (req, res) => {
  const { productId, quantity } = req.body;
  if (!mongoose.isValidObjectId(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res.status(400).json({ message: 'Invalid product or quantity' });
  }
  try {
    if (!await Product.exists({ _id: productId })) return res.status(404).json({ message: 'Product not found' });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const index = cart.items.findIndex((item) => item.productId.toString() === productId);
    if (index >= 0) cart.items[index].quantity = quantity;
    else {
      if (cart.items.length >= 100) return res.status(400).json({ message: 'Cart item limit reached' });
      cart.items.push({ productId, quantity });
    }
    await cart.save();
    await cart.populate('items.productId');
    return res.json({ items: cart.items });
  } catch (error) {
    console.error('Cart update failed:', error.message);
    return res.status(500).json({ message: 'Failed to update cart' });
  }
});

router.delete('/:productId', protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) return res.status(400).json({ message: 'Invalid product ID' });
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.items = cart.items.filter((item) => item.productId.toString() !== req.params.productId);
    await cart.save();
    await cart.populate('items.productId');
    return res.json({ items: cart.items });
  } catch (error) {
    console.error('Cart removal failed:', error.message);
    return res.status(500).json({ message: 'Failed to remove item from cart' });
  }
});

module.exports = router;
'@

Write-BackendFile 'routes/vendors.js' @'
const express = require('express');
const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const { protectAdmin } = require('../middleware/protectAdmin');

const router = express.Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  try {
    return res.json(await Vendor.find().limit(200).lean());
  } catch (error) {
    console.error('Vendor listing failed:', error.message);
    return res.status(500).json({ message: 'Failed to load vendors' });
  }
});

router.post('/', protectAdmin, async (req, res) => {
  const { id, name, logo, description } = req.body;
  if (![id, name, logo, description].every((value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 500)) {
    return res.status(400).json({ message: 'Invalid vendor details' });
  }
  try {
    const vendor = await Vendor.create({ id: id.trim(), name: name.trim(), logo: logo.trim(), description: description.trim() });
    return res.status(201).json(vendor);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Vendor already exists' });
    console.error('Vendor creation failed:', error.message);
    return res.status(500).json({ message: 'Failed to add vendor' });
  }
});

router.delete('/:id', protectAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid vendor ID' });
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    return res.json({ message: 'Vendor deleted' });
  } catch (error) {
    console.error('Vendor deletion failed:', error.message);
    return res.status(500).json({ message: 'Failed to delete vendor' });
  }
});

router.get('/:vendorId/products', async (req, res) => {
  try {
    const products = await Product.find({ vendorId: req.params.vendorId })
      .select('name price image description vendorId').limit(100).lean();
    return res.json(products);
  } catch (error) {
    console.error('Vendor products fetch failed:', error.message);
    return res.status(500).json({ message: 'Failed to load vendor products' });
  }
});

router.get('/:vendorId', async (req, res) => {
  if (req.params.vendorId.length > 100) return res.status(400).json({ message: 'Invalid vendor ID' });
  try {
    const vendor = await Vendor.findOne({ id: new RegExp(`^${escapeRegex(req.params.vendorId)}$`, 'i') }).lean();
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    return res.json(vendor);
  } catch (error) {
    console.error('Vendor lookup failed:', error.message);
    return res.status(500).json({ message: 'Failed to load vendor' });
  }
});

module.exports = router;
'@
