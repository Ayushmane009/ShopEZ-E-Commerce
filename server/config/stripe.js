import Stripe from 'stripe';

const createStripeInstance = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not defined in the environment variables');
  }
  return new Stripe(secretKey);
};

export default createStripeInstance;

