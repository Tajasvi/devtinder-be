const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../src/models/user");
const { userAuth } = require("../src/middlewares/auth");
const connectDB = require("../src/config/database");

test("authentication accepts tokens signed with the configured secret", async () => {
  const previousSecret = process.env.JWT_SECRET;
  const originalFindById = User.findById;
  const user = new User({ firstName: "Test", emailId: "test@example.com" });

  try {
    process.env.JWT_SECRET = "test-only-secret";
    User.findById = async (id) => {
      assert.equal(id, user._id.toString());
      return user;
    };

    const req = { cookies: { token: await user.getJWT() } };
    let responseStatus;
    const res = {
      status(status) {
        responseStatus = status;
        return this;
      },
      send() {},
    };
    let nextCalled = false;
    await userAuth(req, res, () => {
      nextCalled = true;
    });

    assert.equal(responseStatus, undefined);
    assert.equal(nextCalled, true);
    assert.equal(req.user, user);
  } finally {
    User.findById = originalFindById;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("database connection requires explicit configuration", async () => {
  const previousConnection = process.env.DB_CONNECTION_SECRET;
  delete process.env.DB_CONNECTION_SECRET;
  try {
    await assert.rejects(connectDB(), /DB_CONNECTION_SECRET must be set/);
  } finally {
    if (previousConnection !== undefined) {
      process.env.DB_CONNECTION_SECRET = previousConnection;
    }
  }
});
