import bcrypt from "bcrypt";
import { storage } from "../storage";

class AuthService {
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async authenticateUser(email: string, password: string) {
    const user = await storage.getUserByEmail(email);
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValid = await this.verifyPassword(password, user.password);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      subscriptionTier: user.subscriptionTier,
      usageCount: user.usageCount,
      monthlyLimit: user.monthlyLimit,
    };
  }

  async registerUser(email: string, username: string, password: string) {
    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      throw new Error("User already exists");
    }

    const existingUsername = await storage.getUserByUsername(username);
    if (existingUsername) {
      throw new Error("Username already taken");
    }

    const hashedPassword = await this.hashPassword(password);
    
    const user = await storage.createUser({
      email,
      username,
      password: hashedPassword,
    });

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      subscriptionTier: user.subscriptionTier,
      usageCount: user.usageCount,
      monthlyLimit: user.monthlyLimit,
    };
  }
}

export const authService = new AuthService();
