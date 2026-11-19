const { Router } = require("express");
const messageRouter = Router();
const { isAuth } = require("../controllers/authController");
const { createMessage } = require("../controllers/messageController");

messageRouter.get("/new", isAuth, (req, res) => {
  res.render("new-message-form");
});

messageRouter.post("/new", isAuth, createMessage);

module.exports = { messageRouter };
