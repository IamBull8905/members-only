const { loadEnvFile } = require("node:process");
loadEnvFile();
const express = require("express");
const path = require("node:path");
const session = require("express-session");
const passport = require("passport");
const pgSession = require("connect-pg-simple")(session);
const { pgPool } = require("./utilities/database");
const { authRouter } = require("./routers/authRouter");
const { holdingRouter } = require("./routers/holdingRouter");
const { messageRouter } = require("./routers/messageRouter");
const { showMessagesToHomepage } = require("./controllers/messageController");
require("./utilities/passport");

const app = express();
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(
  session({
    store: new pgSession({
      pool: pgPool,
      tableName: "user_sessions",
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_COOKIE_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, //equates to one day
    },
  }),
);
app.use(passport.session());
app.use((req, res, next) => {
  // console.log(req.session);
  // console.log(req.user);
  next();
});

app.use("/auth", authRouter);
app.use("/holding", holdingRouter);
app.use("/message", messageRouter);
app.get("/", (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect("/holding/protected-dashboard");
  } else {
    showMessagesToHomepage(req, res);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Members only - listening on port ${PORT}!`);
});
