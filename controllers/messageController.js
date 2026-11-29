const { body, validationResult, matchedData } = require("express-validator");
const {
  insertMessageIntoDb,
  getMessagesBasedOnStatus,
} = require("../utilities/database");

const messageChecks = [
  body("messageTitle")
    .trim()
    .notEmpty()
    .withMessage("Message title can't be left empty!"),
  body("messageText")
    .trim()
    .notEmpty()
    .withMessage("Blank messages aren't supported.")
    .isLength({ min: 2 })
    .withMessage("Messages must be at least two characters long."),
];

const createMessage = [
  ...messageChecks,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("new-message-form", {
        errors: errors.array(),
        messageTitle: req.body.messageTitle,
        messageText: req.body.messageText,
      });
    }
    const { messageTitle, messageText } = matchedData(req);
    const authorId = req.user.id;
    await insertMessageIntoDb(messageTitle, messageText, authorId);
    res.redirect("/holding/protected-dashboard");
  },
];

async function showMessages(req, res) {
  let messages = null;
  if (req.user.membership_status === "Member") {
    messages = await getMessagesBasedOnStatus(true);
  } else {
    messages = await getMessagesBasedOnStatus(false);
  }
  console.log(messages.rows);
  res.render("dashboard", { messages: messages.rows });
}

module.exports = { createMessage, showMessages };
