import mongoose from 'mongoose';

const orderProductSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
    },
    products: [orderProductSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'STRIPE'],
      default: 'COD',
    },

    // Backward compatible aliases (old documents might already have these fields)
    // No schema changes here; just ensuring admin APIs rely on these fields.

    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed'],
      default: 'Pending',
    },

    trackingNumber: {
      type: String,
      default: '',
      trim: true,
    },

    estimatedDelivery: {
      type: Date,
    },

    invoiceNumber: {
      type: String,
      default: '',
      trim: true,
    },

    stripeSessionId: {
      type: String,
    },

    stripePaymentIntentId: {
      type: String,
    },

    orderStatus: {
      type: String,
      enum: [
        'Order Placed',
        'Processing',
        'Packed',
        'Shipped',
        'Out For Delivery',
        'Delivered',
        'Cancelled',
      ],
      default: 'Order Placed',
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
