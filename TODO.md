# ShopEZ Extension TODO

## Backend (models + APIs)
- [x] Extend `server/models/User.js` with required profile + account fields.



- [x] Extend `server/models/Order.js` with required admin tracking/invoice fields.

- [ ] Update/extend auth controller
- [ ] Add admin APIs: dashboard, users, orders, products.
- [ ] Add admin product delete endpoint already exists; ensure it matches required signature.
- [ ] Add admin order update endpoint matching `PUT /api/admin/orders/:id`.
- [ ] Add user order history APIs: `GET /api/orders/history` and `GET /api/orders/:id`.

## Frontend (admin + user dashboard UX)
- [ ] Replace `client/src/pages/AdminDashboard.jsx` with professional analytics dashboard + sidebar/top navigation + sections.
- [ ] Implement product management table (search/filter/pagination/modal/confirm delete).
- [ ] Implement order management table (status dropdown, payment status, update/cancel actions).
- [ ] Implement user management table (search/pagination/actions).
- [ ] Implement analytics charts using Chart.js.
- [ ] Build User Dashboard layout with sidebar navigation.
- [ ] Upgrade Profile page (profile image upload, edit fields).
- [ ] Create Order History page.
- [ ] Create Order Details page with timeline placeholder.

## Integration + Security
- [ ] Update `client/src/services/api.js` with all new endpoints.
- [ ] Ensure admin pages are protected and only admins can access.
- [ ] Ensure user pages show only user-specific data.

## Verification
- [ ] Run backend and frontend, verify flows:
  - [ ] Admin dashboard loads overview cards.
  - [ ] Product CRUD works.
  - [ ] Admin can update order status.
  - [ ] User can edit profile + view order history/details.

