const { body, validationResult, matchedData } = require("express-validator");
const {
  updateMembershipStatusInDb,
  updateAdminStatusInDb,
} = require("../utilities/database");
const { loadEnvFile } = require("node:process");
loadEnvFile();

const submittedPasswordChecks = (fieldToCheck) => [
  body(fieldToCheck)
    .trim()
    .notEmpty()
    .withMessage("Submitted password cannot be left empty."),
];

const updateMembership = [
  ...submittedPasswordChecks("memberPassword"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("become-member-form", {
        errors: errors.array(),
      });
    }
    const { memberPassword } = matchedData(req);
    if (memberPassword === process.env.MEMBERSHIP_PASSWORD) {
      await updateMembershipStatusInDb(req.user.id);
      res.redirect("/holding/protected-dashboard");
    } else {
      return res.status(403).render("become-member-form", {
        errors: [
          {
            type: "field",
            value: req.body.memberPassword,
            msg: "Incorrect membership password",
            location: "body",
          },
        ],
      });
    }
  },
];

const updateAdminStatus = [
  ...submittedPasswordChecks("adminPassword"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("become-admin-form", {
        errors: errors.array(),
      });
    }
    const { adminPassword } = matchedData(req);
    if (adminPassword === process.env.ADMIN_PASSWORD) {
      await updateAdminStatusInDb(req.user.id);
      await updateMembershipStatusInDb(req.user.id);
      res.redirect("/holding/protected-dashboard");
    } else {
      return res.status(403).render("become-admin-form", {
        errors: [
          {
            type: "field",
            value: req.body.adminPassword,
            msg: "Incorrect admin password",
            location: "body",
          },
        ],
      });
    }
  },
];

module.exports = { updateMembership, updateAdminStatus };
