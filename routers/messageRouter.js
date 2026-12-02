const { Router } = require("express");
const messageRouter = Router();
const { isAuth, isAdmin } = require("../controllers/authController");
const { createMessage, deleteSpecificMessage } = require("../controllers/messageController");

messageRouter.get("/new", isAuth, (req, res) => {
  res.render("new-message-form");
});

messageRouter.post("/new", isAuth, createMessage);

messageRouter.post("/:messageId/delete", isAuth, isAdmin, deleteSpecificMessage);

module.exports = { messageRouter };
