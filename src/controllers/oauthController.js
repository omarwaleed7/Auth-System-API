const axios = require("axios");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prismaClient");
const redis = require("../config/redisClient");
const { errorResponse } = require("../utils/responseFormatter");

// Handlers for Google OAuth login
exports.googleLogin = (req, res) => {
  // Google OAuth 2.0 authorization endpoint
  const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";

  // Prepare the options for the OAuth request
  const options = {
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    client_id: process.env.GOOGLE_CLIENT_ID,
    access_type: "offline",
    response_type: "code",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
    ].join(" "),
  };
  const qs = new URLSearchParams(options).toString();

  res.redirect(`${rootUrl}?${qs}`);
};

// Callback handler for Google OAuth login
exports.googleCallback = async (req, res) => {
  const code = req.query.code;
  if (!code) return errorResponse(res, "No code provided", 400);

  try {
    // Exchange authorization code for access token
    const { data } = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const access_token = data.access_token;

    // Get user info
    const userInfo = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${access_token}` } }
    );

    const { id, email, given_name, family_name, picture } = userInfo.data;

    // Check if user exists
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          first_name: given_name,
          last_name: family_name,
          email,
          image_path: picture,
          is_email_verified: true,
          oauth_provider: "google",
          oauth_provider_id: id,
        },
      });
    }

    const jwtAccessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: parseInt(process.env.JWT_EXPIRATION_TIME, 10) }
    );

    const jwtRefreshToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) }
    );

    await prisma.refreshToken.create({
      data: {
        token: jwtRefreshToken,
        user_id: user.id,
        expires_at: new Date(
          Date.now() +
            parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) * 1000
        ),
      },
    });

    await redis.set(
      `refreshToken:${jwtRefreshToken}`,
      user.id,
      "EX",
      parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10)
    );

    // Set http cookie for refresh token
    res.cookie("refreshToken", jwtRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) * 1000,
    });

    res.redirect(
      `${process.env.FRONTEND_URL}/oauth-success?token=${jwtAccessToken}`
    );
  } catch (err) {
    return errorResponse(res, "OAuth login failed", 500);
  }
};
