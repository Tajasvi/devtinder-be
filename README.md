# DevTinder backend (devtinder-be)

Use Node.js 18.11 or newer. Install dependencies with `npm install`, copy
`.env.example` to `.env`, and set `DB_CONNECTION_SECRET` to a MongoDB
connection string and `JWT_SECRET` to a private random secret.

Run `npm run dev` for automatic restarts or `npm start` for a normal start.
The service listens on port 3011 by default, matching the frontend's Vite
proxy. If you change `PORT`, update the frontend proxy target as well. Set
`FRONTEND_ORIGIN` if the frontend is served from a different origin.

Razorpay credentials are required for payments; AWS credentials are required
for email notifications. The scheduled email job runs daily at 8 AM.
