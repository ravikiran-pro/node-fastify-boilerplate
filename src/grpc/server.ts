import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { join } from 'path';
import { userService } from '../services/userService';
import { logger } from '../utils';

// Load the proto file
const PROTO_PATH = join(__dirname, '..', '..', 'src', 'grpc', 'proto', 'user.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const userProto = grpc.loadPackageDefinition(packageDefinition) as any;

// gRPC server implementation
const grpcServer = new grpc.Server();

// Add the user service to the gRPC server
grpcServer.addService(userProto.user.UserService.service, {
  // Get all users
  getUsers: async (call: any, callback: any) => {
    try {
      logger.info('gRPC: GetUsers called');
      const users = await userService.getAllUsers();
      
      const response = {
        success: true,
        data: users.map(user => ({
          id: user.id,
          name: user.name,
          email: user.email,
          created_at: user.createdAt.toISOString(),
          updated_at: user.updatedAt.toISOString(),
        })),
        error: '',
      };
      
      callback(null, response);
    } catch (error) {
      logger.error('gRPC: GetUsers error:', error);
      callback({
        code: grpc.status.INTERNAL,
        message: 'Failed to fetch users',
      });
    }
  },

  // Get user by ID
  getUserById: async (call: any, callback: any) => {
    try {
      const { id } = call.request;
      logger.info(`gRPC: GetUserById called with id: ${id}`);
      
      const user = await userService.getUserById(id);
      
      if (!user) {
        callback({
          code: grpc.status.NOT_FOUND,
          message: 'User not found',
        });
        return;
      }
      
      const response = {
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          created_at: user.createdAt.toISOString(),
          updated_at: user.updatedAt.toISOString(),
        },
        error: '',
      };
      
      callback(null, response);
    } catch (error) {
      logger.error('gRPC: GetUserById error:', error);
      callback({
        code: grpc.status.INTERNAL,
        message: 'Failed to fetch user',
      });
    }
  },

  // Create user
  createUser: async (call: any, callback: any) => {
    try {
      const { name, email } = call.request;
      logger.info(`gRPC: CreateUser called with name: ${name}, email: ${email}`);
      
      const newUser = await userService.createUser({ name, email });
      
      const response = {
        success: true,
        data: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          created_at: newUser.createdAt.toISOString(),
          updated_at: newUser.updatedAt.toISOString(),
        },
        error: '',
      };
      
      callback(null, response);
    } catch (error) {
      logger.error('gRPC: CreateUser error:', error);
      callback({
        code: grpc.status.INTERNAL,
        message: 'Failed to create user',
      });
    }
  },

  // Update user
  updateUser: async (call: any, callback: any) => {
    try {
      const { id, name, email } = call.request;
      logger.info(`gRPC: UpdateUser called with id: ${id}`);
      
      const updateData: any = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      
      const updatedUser = await userService.updateUser(id, updateData);
      
      if (!updatedUser) {
        callback({
          code: grpc.status.NOT_FOUND,
          message: 'User not found',
        });
        return;
      }
      
      const response = {
        success: true,
        data: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          created_at: updatedUser.createdAt.toISOString(),
          updated_at: updatedUser.updatedAt.toISOString(),
        },
        error: '',
      };
      
      callback(null, response);
    } catch (error) {
      logger.error('gRPC: UpdateUser error:', error);
      callback({
        code: grpc.status.INTERNAL,
        message: 'Failed to update user',
      });
    }
  },

  // Delete user
  deleteUser: async (call: any, callback: any) => {
    try {
      const { id } = call.request;
      logger.info(`gRPC: DeleteUser called with id: ${id}`);
      
      const deleted = await userService.deleteUser(id);
      
      if (!deleted) {
        callback({
          code: grpc.status.NOT_FOUND,
          message: 'User not found',
        });
        return;
      }
      
      const response = {
        success: true,
        message: 'User deleted successfully',
        error: '',
      };
      
      callback(null, response);
    } catch (error) {
      logger.error('gRPC: DeleteUser error:', error);
      callback({
        code: grpc.status.INTERNAL,
        message: 'Failed to delete user',
      });
    }
  },
});

// Start the gRPC server
export function startGrpcServer(port: number = 50051): void {
  grpcServer.bindAsync(
    `0.0.0.0:${port}`,
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) {
        logger.error('Failed to start gRPC server:', err);
        return;
      }
      
      grpcServer.start();
      logger.info(`gRPC server running on port ${port}`);
    }
  );
}

// Stop the gRPC server
export function stopGrpcServer(): void {
  grpcServer.tryShutdown(() => {
    logger.info('gRPC server stopped');
  });
} 