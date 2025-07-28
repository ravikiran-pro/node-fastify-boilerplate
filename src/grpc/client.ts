import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { join } from 'path';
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

// gRPC client class
export class GrpcClient {
  private client: any;

  constructor(serverAddress: string = 'localhost:50051') {
    this.client = new userProto.user.UserService(
      serverAddress,
      grpc.credentials.createInsecure()
    );
  }

  // Get all users
  async getUsers(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.getUsers({}, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC Client: GetUsers error:', error);
          reject(error);
        } else {
          logger.info('gRPC Client: GetUsers success');
          resolve(response);
        }
      });
    });
  }

  // Get user by ID
  async getUserById(id: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.getUserById({ id }, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC Client: GetUserById error:', error);
          reject(error);
        } else {
          logger.info('gRPC Client: GetUserById success');
          resolve(response);
        }
      });
    });
  }

  // Create user
  async createUser(name: string, email: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.createUser({ name, email }, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC Client: CreateUser error:', error);
          reject(error);
        } else {
          logger.info('gRPC Client: CreateUser success');
          resolve(response);
        }
      });
    });
  }

  // Update user
  async updateUser(id: string, name?: string, email?: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const request: any = { id };
      if (name) request.name = name;
      if (email) request.email = email;

      this.client.updateUser(request, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC Client: UpdateUser error:', error);
          reject(error);
        } else {
          logger.info('gRPC Client: UpdateUser success');
          resolve(response);
        }
      });
    });
  }

  // Delete user
  async deleteUser(id: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.deleteUser({ id }, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC Client: DeleteUser error:', error);
          reject(error);
        } else {
          logger.info('gRPC Client: DeleteUser success');
          resolve(response);
        }
      });
    });
  }

  // Close the client
  close(): void {
    this.client.close();
  }
}

// Export a default client instance
export const grpcClient = new GrpcClient(); 