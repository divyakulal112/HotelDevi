# Supabase Custom SMTP Setup Guide — Sri Devi Hotel

This guide explains how to permanently resolve the `over_email_send_rate_limit` error in your Supabase project while keeping email verification enabled for production security.

---

## 1. Why the Rate Limit Occurs

Supabase projects on the free tier initially share a default transactional email service. To prevent spam and abuse, Supabase applies an automatic rate limit:
- **Default rate limit**: Approximately **3 to 4 verification emails per hour**.
- **The error**: When you submit multiple signups or email resends in a short period, Supabase rejects the request with HTTP 429 and error code `over_email_send_rate_limit`.

---

## 2. The Solution: Custom SMTP Provider

Connecting a **Custom SMTP provider** completely removes the shared 3-email/hour restriction. All verification emails are then sent directly through your dedicated email service with:
- **Unlimited verification emails** (within your provider's quota).
- **Custom sender name and address** (e.g., `Sri Devi Hotel <orders@yourdomain.com>`).
- **High deliverability** (avoiding spam filters).

---

## 3. Recommended Free SMTP Providers

### Option A: Resend (Officially Recommended by Supabase)
- **Free tier**: 3,000 emails/month (100 emails/day).
- **Setup time**: ~2 minutes.
1. Sign up at [resend.com](https://resend.com).
2. Go to **API Keys** ➔ **Create API Key** (name it `Supabase Sri Devi Hotel`). Copy the key (`re_...`).
3. Your SMTP credentials:
   - **Host**: `smtp.resend.com`
   - **Port**: `465` (SSL) or `587` (TLS)
   - **Username**: `resend`
   - **Password**: `<your-resend-api-key>`
   - **Sender Email**: `onboarding@resend.dev` (for initial testing) or your verified domain.

---

### Option B: Brevo (formerly Sendinblue)
- **Free tier**: 300 emails/day (9,000/month).
1. Sign up at [brevo.com](https://www.brevo.com).
2. Go to **Transactional** ➔ **Settings** ➔ **Configuration**.
3. Copy your SMTP key:
   - **Host**: `smtp-relay.brevo.com`
   - **Port**: `587`
   - **Username**: `<your-brevo-login-email>`
   - **Password**: `<your-brevo-smtp-master-key>`
   - **Sender Email**: `<your-verified-brevo-sender-email>`

---

### Option C: Gmail SMTP (For Development Testing)
1. In your Google Account, enable **2-Step Verification**.
2. Go to **Security** ➔ **App Passwords**. Generate a new app password for "Mail".
3. Your credentials:
   - **Host**: `smtp.gmail.com`
   - **Port**: `465`
   - **Username**: `your-gmail-address@gmail.com`
   - **Password**: `<16-character-app-password>`
   - **Sender Email**: `your-gmail-address@gmail.com`

---

## 4. Exactly Which Supabase Dashboard Settings to Configure

Open your Supabase project dashboard at:
`https://supabase.com/dashboard/project/odtaxwwzokuottjczcxw`

### Step 1: Configure Custom SMTP
1. In the left navigation, click on **Project Settings** (gear icon at the bottom).
2. Under "Configuration", select **Authentication**.
3. Scroll down to the **SMTP Settings** card.
4. Toggle **Enable Custom SMTP** to **ON**.
5. Fill in the fields:
   - **Sender email**: Your verified sender address (e.g. `orders@sridevihotel.com` or `onboarding@resend.dev`).
   - **Sender name**: `Sri Devi Hotel`
   - **Host**: `smtp.resend.com` (or your provider's host).
   - **Port**: `465` or `587`.
   - **Minimum encryption**: `SSL/TLS` (for port 465) or `TLS` (for port 587).
   - **Username**: Your SMTP username.
   - **Password**: Your SMTP password or API key.
6. Click **Save** at the bottom right.

---

### Step 2: Keep Email Verification Enabled
1. In the left navigation, click **Authentication** ➔ **Providers**.
2. Expand the **Email** provider.
3. Ensure **Enable Email provider** is **ON**.
4. Ensure **Confirm email** is **ON** (preserves production security).
5. Click **Save**.

---

### Step 3: Verify Site URL and Redirect URLs
1. In the left navigation, click **Authentication** ➔ **URL Configuration**.
2. Ensure **Site URL** is:
   `http://localhost:5173` (or `http://127.0.0.1:5173`)
3. Under **Redirect URLs**, ensure:
   `http://localhost:5173/**` and `http://127.0.0.1:5173/**` are listed.
4. Click **Save**.

---

## 5. Frontend Graceful Error Handling Summary

The Sri Devi Hotel application frontend has been updated with the following protections:
1. **Graceful Error Detection**: Catches `over_email_send_rate_limit` and HTTP 429 errors cleanly.
2. **Rate Limit Notice**: Displays an informative message explaining that verification emails are temporarily rate limited by the free mailer, prompting the user to check their spam/inbox for existing emails.
3. **No Repeated Retries / 60-Second Cooldown**:
   - The "Create Account" button is automatically disabled during a 60-second cooldown period with a live countdown timer (`Rate limited — wait 58s`).
   - Prevents users from spamming the signup button.
4. **Resend Email Flow**: When signed up, users can click *"Didn't receive verification email? Click to resend"* to trigger a single, controlled resend after the cooldown expires.
5. **No Fake Accounts**: All accounts remain 100% authenticated through real Supabase Auth instances.
