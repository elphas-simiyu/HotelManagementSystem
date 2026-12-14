# HotelManagementSystem
This a a hotel management system created as a group work for Web development assignment. Be notified that it may not meet the quality and standards of an enterprise HMS. It's only for educational purposes only.


## To run the system
**What you need to do:**
- Fill in `backend/.env` from `.env.example` with your database URL, JWT secret, Paystack test keys, Cloudinary credentials and a `CURRENCY` your Paystack account supports.
- Run `npm run db:init`, then `npm run db:seed`. The seed creates the admin login (`admin@hotel.com` / `ChangeMe123!` by default), so change that password.
- Add your own map embed URL, hotel name and contact details in `frontend/.env`.
- Set the Paystack webhook to `/api/payments/webhook` (use a tunnel like ngrok locally).
