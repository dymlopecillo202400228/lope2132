const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


let users = [];
let riders = [];
let rides = [];

let userId = 1;
let riderId = 1;
let rideId = 1;

/* ================= ROOT ================= */
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ================= USERS ================= */
app.post("/api/users/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const user = { id: userId++, name, email, password };
  users.push(user);

  res.json({ message: "User registered", user });
});

app.get("/api/users", (req, res) => res.json(users));

app.delete("/api/users/:id", (req, res) => {
  users = users.filter(u => u.id !== Number(req.params.id));
  res.json({ message: "User deleted" });
});

/* ================= RIDERS ================= */
app.post("/api/riders/register", (req, res) => {
  const { name, motorcycle, plateNumber } = req.body;

  const rider = {
    id: riderId++,
    name,
    motorcycle,
    plateNumber,
    available: true
  };

  riders.push(rider);
  res.json({ message: "Rider registered", rider });
});

app.get("/api/riders", (req, res) => res.json(riders));

app.delete("/api/riders/:id", (req, res) => {
  riders = riders.filter(r => r.id !== Number(req.params.id));
  res.json({ message: "Rider deleted" });
});

/* ================= RIDES ================= */
app.post("/api/rides/book", (req, res) => {
  const { userId: uid, pickupLocation, dropoffLocation } = req.body;

  const rider = riders.find(r => r.available);

  const ride = {
    id: rideId++,
    userId: Number(uid),
    riderId: rider ? rider.id : null,
    pickupLocation,
    dropoffLocation,
    status: rider ? "on-going" : "pending"
  };

  if (rider) rider.available = false;

  rides.push(ride);
  res.json({ message: "Ride booked", ride });
});

app.get("/api/rides", (req, res) => res.json(rides));

/*  COMPLETE */
app.put("/api/rides/:id/complete", (req, res) => {
  const ride = rides.find(r => r.id === Number(req.params.id));
  if (!ride) return res.status(404).json({ message: "Ride not found" });

  ride.status = "completed";

  const rider = riders.find(r => r.id === ride.riderId);
  if (rider) rider.available = true;

  res.json({ message: "Ride completed", ride });
});

/*  CANCEL */
app.put("/api/rides/:id/cancel", (req, res) => {
  const ride = rides.find(r => r.id === Number(req.params.id));
  if (!ride) return res.status(404).json({ message: "Ride not found" });

  ride.status = "cancelled";

  const rider = riders.find(r => r.id === ride.riderId);
  if (rider) rider.available = true;

  res.json({ message: "Ride cancelled", ride });
});

/*  DELETE */
app.delete("/api/rides/:id", (req, res) => {
  const index = rides.findIndex(r => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Ride not found" });

  const ride = rides[index];

  const rider = riders.find(r => r.id === ride.riderId);
  if (rider) rider.available = true;

  rides.splice(index, 1);

  res.json({ message: "Ride deleted permanently" });
});

/* ================= START ================= */
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});