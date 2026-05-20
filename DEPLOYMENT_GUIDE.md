# Nexus Live Deployment Guide (Free Tier)

This guide walks you through deploying your chat application completely for free using three robust cloud services: **MongoDB Atlas** (Database), **Render** (Backend), and **Vercel** (Frontend).

## Step 1: Set up the Database (MongoDB Atlas)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free account.
2. Build a **Shared Cluster (Free Tier)**.
3. In the Database Access tab, create a new user and password (save the password!).
4. In the Network Access tab, click "Add IP Address" and select **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Go to your cluster, click **Connect**, choose "Connect your application", and copy the connection string (it looks like `mongodb+srv://<username>:<password>@cluster0...`).
6. Replace `<password>` in the URL with the password you just created. This is your `MONGO_URI`.

---

## Step 2: Push your code to GitHub
If you haven't already, push your `pro-chat-app` project to a public or private repository on GitHub. Both Render and Vercel will pull your code directly from there.

---

## Step 3: Deploy the Backend (Render)
1. Go to [Render.com](https://render.com) and sign in with GitHub.
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Fill in the following settings:
   - **Name:** `nexus-backend` (or similar)
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Scroll down to **Environment Variables** and add two keys:
   - `MONGO_URI` -> Paste the connection string from Step 1.
   - `JWT_SECRET` -> Type any long random string (e.g., `my_super_secret_nexus_key_123`).
6. Click **Create Web Service**. 
7. Once deployed, Render will give you a live URL (e.g., `https://nexus-backend.onrender.com`). **Copy this URL**.

---

## Step 4: Deploy the Frontend (Vercel)
1. Go to [Vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New -> Project** and import your GitHub repository.
3. In the project configuration:
   - **Framework Preset:** `Vite` (Vercel usually detects this automatically).
   - **Root Directory:** Edit this and select `frontend`.
4. Open the **Environment Variables** section and add:
   - `VITE_BACKEND_URL` -> Paste the backend URL you copied from Render in Step 3.
5. Click **Deploy**.

## You're Live! 🎉
Once Vercel finishes building, they will provide you with a live `.vercel.app` domain. You can click it to open your fully functional, production-ready Nexus application! You can now share this link on your resume.
