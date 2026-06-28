# Stripe Integration TODO (ShopEZ)

- [ ] Verify/align Order schema with required fields/enums (paymentMethod: COD/STRIPE; paymentStatus: Pending/Paid/Failed; stripeSessionId; stripePaymentIntentId)
- [ ] Create `server/config/stripe.js` and refactor Stripe usage in payment controller
- [ ] Update `server/controllers/paymentController.js`:
  - [ ] Use paymentMethod = 'STRIPE' and store stripePaymentIntentId
  - [ ] Confirm session idempotently and update paymentStatus + orderStatus
  - [ ] Restore stock on failure
- [ ] Ensure redirects from Stripe Checkout Session go to:
  - [ ] Success: `/payment/success?payment=success&session_id=...`
  - [ ] Cancel: `/payment/cancelled?payment=cancelled`
- [ ] Update frontend Checkout page:
  - [ ] COD sets paymentMethod 'COD'
  - [ ] Stripe sets paymentMethod 'STRIPE'
- [ ] Add pages:
  - [ ] `client/src/pages/PaymentSuccess.jsx`
  - [ ] `client/src/pages/PaymentCancelled.jsx`
- [ ] Wire new pages in `client/src/App.jsx`
- [x] Update Orders page to avoid double-confirming payments

- [ ] Update AdminDashboard Orders table with payment columns + filtering (Paid/Pending/Failed)
- [ ] Update env guidance (server/client .env) and install missing packages if needed


