const { Router } = require("express");
const { isAuth } = require("../controllers/authController");
const { updateMembership, updateAdminStatus } = require("../controllers/memberController");
const { showMessagesToDashboard } = require("../controllers/messageController");
const holdingRouter = Router();

holdingRouter.get("/protected-dashboard", isAuth, showMessagesToDashboard);

holdingRouter.get("/membership-portal", isAuth, (req, res) => {
  if (req.user.membership_status === "Member") {
    res.send("You are already a member!");
  } else {
    res.render("become-member-form");
  }
});

holdingRouter.post("/membership-portal", isAuth, updateMembership);

holdingRouter.get("/admin-panel", isAuth, (req, res) => {
  if (req.user.admin === true) {
    res.send("You are already an admin!");
  } else {
    res.render("become-admin-form");
  }
});

holdingRouter.post("/admin-panel", isAuth, updateAdminStatus);

module.exports = { holdingRouter };
