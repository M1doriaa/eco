/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  const envConfig = {};
  const content = fs.readFileSync(filePath, "utf-8");
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const equalIndex = trimmed.indexOf("=");
    if (equalIndex === -1) return;
    const key = trimmed.slice(0, equalIndex).trim();
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^"|"$/g, "");
    envConfig[key] = value;
  });
  return envConfig;
}

async function main() {
  const projectRoot = path.resolve(__dirname, "../");
  const envFile = path.join(projectRoot, ".env.local");
  const envFromFile = loadEnvFile(envFile);

  const mongoUri = process.env.MONGODB_URI || envFromFile.MONGODB_URI;
  const mongoDb = process.env.MONGODB_DB || envFromFile.MONGODB_DB || "next_ecommerce";

  if (!mongoUri) {
    console.error("[create-admin] Không tìm thấy MONGODB_URI trong .env.local hoặc biến môi trường.");
    process.exit(1);
  }

  const [, , emailArg, passwordArg, nameArg] = process.argv;
  if (!emailArg || !passwordArg) {
    console.error("Cách dùng: node scripts/create-admin.js <email> <password> [name]");
    process.exit(1);
  }

  const email = emailArg.toLowerCase();
  const password = passwordArg;
  const name = nameArg || "Admin hangthethao";

  await mongoose.connect(mongoUri, { dbName: mongoDb });

  const userSchema = new mongoose.Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      passwordHash: { type: String, required: true },
      role: { type: String, default: "customer" },
      marketingOptIn: { type: Boolean, default: false },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    },
    { collection: "users" },
  );

  userSchema.pre("save", function (next) {
    this.updatedAt = new Date();
    next();
  });

  const User = mongoose.models.User || mongoose.model("User", userSchema);

  const existing = await User.findOne({ email });
  if (existing) {
    await mongoose.disconnect();
    console.error(`[create-admin] Email ${email} đã tồn tại. Hãy dùng email khác.`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await User.create({
    name,
    email,
    passwordHash,
    role: "admin",
    marketingOptIn: true,
  });

  await mongoose.disconnect();
  console.log("✅ Tạo tài khoản admin thành công:");
  console.log(`   Email: ${email}`);
  console.log(`   Mật khẩu: ${password}`);
  console.log("→ Hãy đăng nhập và đổi mật khẩu ngay sau khi sử dụng.");
}

main().catch(async (error) => {
  console.error("[create-admin] Lỗi:", error);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});
