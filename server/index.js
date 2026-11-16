require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Campus Hive API is running");
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/houses", require("./routes/houses"));
app.use("/api/landlord", require("./routes/landlord"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/rooms", require("./routes/rooms"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Database connected");
    app.listen(5000, () => console.log("Server running on port 5000"));
  })
  .catch((err) => console.log("Database error:", err.message));