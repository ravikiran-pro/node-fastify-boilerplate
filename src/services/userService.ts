import { logger } from "../utils";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
}

// In-memory storage for demo purposes
// In production, this would be replaced with database operations
const users: User[] = [];

export const userService = {
  async getAllUsers(): Promise<User[]> {
    logger.info("Fetching all users");
    return users;
  },

  async getUserById(id: string): Promise<User | null> {
    logger.info(`Fetching user with id: ${id}`);
    return users.find(user => user.id === id) || null;
  },

  async createUser(userData: CreateUserData): Promise<User> {
    logger.info("Creating new user", userData);
    
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: userData.name,
      email: userData.email,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    users.push(newUser);
    return newUser;
  },

  async updateUser(id: string, updateData: UpdateUserData): Promise<User | null> {
    logger.info(`Updating user with id: ${id}`, updateData);
    
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return null;
    }
    
    users[userIndex] = {
      ...users[userIndex],
      ...updateData,
      updatedAt: new Date(),
    };
    
    return users[userIndex];
  },

  async deleteUser(id: string): Promise<boolean> {
    logger.info(`Deleting user with id: ${id}`);
    
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return false;
    }
    
    users.splice(userIndex, 1);
    return true;
  },
}; 