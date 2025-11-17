import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return null;
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  return user ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }

  return user;
}

export async function requireRole(roles: string[]) {
  const user = await requireAuth();

  if (!roles.includes(user.role)) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }

  return user;
}



