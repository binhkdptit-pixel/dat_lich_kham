import "express-async-errors";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import doctorRoutes from "./routes/doctor.routes";
import appointmentRoutes from "./routes/appointment.routes";
import userRoutes from "./routes/user.routes";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";
import specialtyRoutes from "./routes/specialty.routes";
import statsRoutes from "./routes/stats.routes";

import bookingRoutes from "./routes/booking.routes";
import scheduleRoutes from "./routes/schedule.routes";

const app = express();

// CLIENT_URL có thể gồm nhiều địa chỉ, cách nhau bằng dấu phẩy (ví dụ link Vercel và localhost)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use("/api/specialties", specialtyRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", bookingRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/users", userRoutes);

// phải đặt sau tất cả route
app.use(notFound);
app.use(errorHandler);

export default app;
