const express = require("express");
const bcrypt = require("bcrypt");
const app = express();
const port = 5000;

app.use(express.json());

app.post("/auth/register", async (req, res) => {
  try {
    const { full_name, mobile_number, email, username, password } = req.body;

    if (!full_name || !mobile_number || !email || !username || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // TODO: insert into MySQL here

    res.status(201).json({
      message: "Registration successful",
      user: {
        full_name,
        email,
        username,
        hashedPassword,
        is_verified: false,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(port, () => {
  console.log(`NeoBank backend running on port ${port}`);
});
