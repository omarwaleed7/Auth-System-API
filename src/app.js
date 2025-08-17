const express = require("express");
const cookieParser = require("cookie-parser");
const authRoute = require("./routes/authRoute");
const oauthRoute = require("./routes/oauthRoute");
const userRoute = require("./routes/userRoute");
const scheduleAllJobs = require("./jobs/index");
const app = new express();

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoute);
app.use("/api/oauth", oauthRoute);
app.use("/api/user", userRoute);

scheduleAllJobs();

module.exports = app;
