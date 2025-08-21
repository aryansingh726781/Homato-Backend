// const express = require('express');
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const cors = require('cors');
// const app = express();

// // Middleware
// app.use(express.json());
// app.use(cors());

// // Environment variables
// const PORT = process.env.PORT || 5000;
// const JWT_SECRET = 'your_jwt_secret_here';

// // 1. MongoDB connection
// mongoose.connect('mongodb://localhost:27017/foodDelivery', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// })
//   .then(() => console.log("MongoDB connected"))
//   .catch((err) => console.error("MongoDB error:", err));

// // 2. SCHEMAS

// // User schema
// const UserSchema = new mongoose.Schema({
//   name: String,
//   email: { type: String, unique: true },
//   password: String,
// });

// // FoodItem schema
// const FoodItemSchema = new mongoose.Schema({
//   name: String,
//   price: Number,
//   restaurant: String,
//   image: String,
//   description: String, // Added a description field
// });

// // Order schema
// const OrderSchema = new mongoose.Schema({
//   userId: mongoose.Schema.Types.ObjectId,
//   items: [
//     {
//       foodId: mongoose.Schema.Types.ObjectId,
//       quantity: Number,
//     }
//   ],
//   status: { type: String, default: 'Pending' },
//   createdAt: { type: Date, default: Date.now },
// });

// // Models
// const User = mongoose.model('User', UserSchema);
// const FoodItem = mongoose.model('FoodItem', FoodItemSchema);
// const Order = mongoose.model('Order', OrderSchema);

// // 3. Middleware to authenticate JWT
// const authenticate = async (req, res, next) => {
//   const token = req.header('Authorization');
//   if (!token) return res.status(401).send("Access Denied");
//   try {
//     const verified = jwt.verify(token, JWT_SECRET);
//     req.user = verified;
//     next();
//   } catch (err) {
//     res.status(400).send("Invalid Token");
//   }
// };

// // 4. ROUTES

// // Register route
// app.post('/api/register', async (req, res) => {
//   const { name, email, password } = req.body;
//   const hashed = await bcrypt.hash(password, 10);
//   try {
//     const user = new User({ name, email, password: hashed });
//     await user.save();
//     res.send({ message: 'User registered successfully' });
//   } catch (err) {
//     res.status(400).send({ error: 'Email already exists' });
//   }
// });

// // Login route
// app.post('/api/login', async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user) return res.status(400).send({ error: 'Invalid credentials' });

//   const isMatch = await bcrypt.compare(password, user.password);
//   if (!isMatch) return res.status(400).send({ error: 'Invalid credentials' });

//   const token = jwt.sign({ _id: user._id }, JWT_SECRET);
//   res.send({ token });
// });

// // Add food item (only for authenticated users)
// app.post('/api/food', async (req, res) => {
//   const { name, price, restaurant, image, description } = req.body;
//   const food = new FoodItem({ name, price, restaurant, image, description });
//   await food.save();
//   res.send({ message: 'Food item added', food });
// });

// // Get food items
// app.get('/api/food', async (req, res) => {
//   const items = await FoodItem.find();
//   res.send(items);
// });

// // Get food details by ID
// app.get('/api/food/:id', async (req, res) => {
//   const { id } = req.params;
//   const food = await FoodItem.findById(id);
//   if (!food) return res.status(404).send({ error: 'Food item not found' });
//   res.send(food);
// });

// // Place order (only for authenticated users)
// app.post('/api/order', authenticate, async (req, res) => {
//   const { items } = req.body;
//   const order = new Order({ userId: req.user._id, items });
//   await order.save();
//   res.send({ message: 'Order placed successfully', order });
// });

// // Get user orders (only for authenticated users)
// app.get('/api/orders', authenticate, async (req, res) => {
//   const orders = await Order.find({ userId: req.user._id }).populate('items.foodId');
//   res.send(orders);
// });

// // 5. Search route for food items
// app.get('/api/food/search', async (req, res) => {
//   const { query } = req.query;
//   const results = await FoodItem.find({ name: new RegExp(query, 'i') });
//   res.send(results);
// });

// // 6. Start server
// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });






import express from 'express';
import mongoose from 'mongoose';
// import dotenv from 'dotenv';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
// dotenv.config();
import fs from 'fs';


const app = express();
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static('uploads'));

const JWT_SECRET='7f9c5ba4c8b9158a674e4dfb9d8c75adf5415df2497e58984be83b6f85db548c96f5c4a9c1b18e1f79e4d0876c25ea3509b0da8f9cdbcb79b2996f1f94b31b7b'

// MongoDB Connection
mongoose
  .connect('mongodb://localhost:27017/foodDelivery', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB error:', err));

// JWT Helper
const generateToken = (id) => jwt.sign({ id },JWT_SECRET, { expiresIn: '7d' });

// ======= Models =======

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model('User', userSchema);
const foodSchema = new mongoose.Schema({
  // name: String,
  // price: Number,
  // description: String,
  // image: String,
  // category: String,
  name: String,
    price: Number,
    restaurant: String,
    image: String,
    description: String, // Added a description field
});

const Food = mongoose.model('Food', foodSchema);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [
      {
        food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
        quantity: Number,
      },
    ],
    totalPrice: Number,
    status: { type: String, default: 'Pending' },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);

// ======= Middleware =======

// JWT Authentication Middleware
const protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token failed' });
  }
};



// ========= Multer Setup ========= //
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// ======= Routes =======

// ======= Auth Routes =======

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(400).json({ message: 'Invalid input or user data' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken(user._id),
  });
});

// ======= Food Routes =======

// app.post('/api/foods',   async (req, res) => {
//   try {
//     const { name, price, description, image, category } = req.body;
//     const food = new Food({ name, price, description, image, category });
//     await food.save();
//     res.status(201).json(food);
//   } catch (error) {
//     res.status(500).json({ message: 'Failed to add food item' });
//   }
// });




app.post('/api/foods',     upload.single('image'), async (req, res) => {
  try {
    const { name, price, description, restaurant, category } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const food = await Food.create({ name, price, description, image, restaurant, category });
    res.status(201).json(food);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add food item' });
  }
});




app.get('/api/foods', async (req, res) => {
  try {
    const foods = await Food.find();
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching food items' });
  }
});

app.get('/api/foods/:id', async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: 'Food not found' });
    res.json(food);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching food item' });
  }
});

// ======= Order Routes =======
app.post('/api/orders', protect, async (req, res) => {
  try {
    console.log('REQ.USER:', req.user);
    console.log('REQ.BODY:', req.body);

    const { items, totalPrice } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const order = new Order({
      user: req.user._id,
      items,
      totalPrice,
    });

    await order.save();
    res.status(201).json(order);
  } catch (err) {
    console.error('ERROR placing order:', err);
    res.status(500).json({ message: 'Failed to place order' });
  }
});



app.get('/api/orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('items.food');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// ======= Start Server =======

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
