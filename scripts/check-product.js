/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

function slugify(input) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^"|"$/g, "");
    env[key] = value;
  }
  return env;
}

async function main() {
  const [, , rawSlug] = process.argv;
  if (!rawSlug) {
    console.error("Cách dùng: node scripts/check-product.js <slug hoặc tên>");
    process.exit(1);
  }

  const projectRoot = path.resolve(__dirname, "../");
  const envPath = path.join(projectRoot, ".env.local");
  const envFromFile = loadEnv(envPath);

  const mongoUri = process.env.MONGODB_URI || envFromFile.MONGODB_URI;
  const mongoDb = process.env.MONGODB_DB || envFromFile.MONGODB_DB || "next_ecommerce";

  if (!mongoUri) {
    console.error("Không tìm thấy MONGODB_URI. Vui lòng kiểm tra .env.local");
    process.exit(1);
  }

  const normalizedSlug = rawSlug.includes("/") ? rawSlug.split("/").pop() : rawSlug;
  const slugCandidate = slugify(normalizedSlug);

  await mongoose.connect(mongoUri, { dbName: mongoDb });

  const productSchema = new mongoose.Schema(
    {
      name: String,
      slug: String,
      status: String,
      price: Number,
      stock: Number,
      createdAt: Date,
      updatedAt: Date,
    },
    { collection: "products" },
  );

  const Product = mongoose.model("ProductCheck", productSchema);

  const product = await Product.findOne({ slug: slugCandidate }).lean();

  console.log("Sử dụng database:", mongoDb);
  console.log("Slug tra cứu:", slugCandidate);

  if (!product) {
    console.log("→ Không tìm thấy sản phẩm trong database này.");
  } else {
    console.log("→ Tìm thấy sản phẩm:\n", product);
  }

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Lỗi kiểm tra:", error);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
