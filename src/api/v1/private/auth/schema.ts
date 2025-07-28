export const authSchemas = {
  // POST /api/v1/auth/login
  login: {
    schema: {
      tags: ["private"],
      summary: "User login",
      description: "Authenticate a user with email and password",
      body: {
        type: "object",
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
        },
        required: ["email", "password"],
      },
      response: {
        200: {
          description: "Login successful",
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: {
              type: "object",
              properties: {
                token: { type: "string" },
                user: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    email: { type: "string" },
                    name: { type: "string" },
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Invalid credentials",
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
          },
        },
        400: {
          description: "Bad Request",
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
          },
        },
      },
    },
  },

  // POST /api/v1/auth/register
  register: {
    schema: {
      tags: ["private"],
      summary: "User registration",
      description: "Register a new user account",
      body: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 2 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
        },
        required: ["name", "email", "password"],
      },
      response: {
        201: {
          description: "Registration successful",
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: {
              type: "object",
              properties: {
                user: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    name: { type: "string" },
                    email: { type: "string" },
                    createdAt: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Bad Request",
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
          },
        },
        409: {
          description: "User already exists",
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
          },
        },
      },
    },
  },

  // POST /api/v1/auth/logout
  logout: {
    schema: {
      tags: ["private"],
      summary: "User logout",
      description: "Logout the current user",
      response: {
        200: {
          description: "Logout successful",
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
          },
        },
      },
    },
  },

  // GET /api/v1/auth/profile
  getProfile: {
    schema: {
      tags: ["private"],
      summary: "Get user profile",
      description: "Get the current user's profile information",
      response: {
        200: {
          description: "Profile retrieved successfully",
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                email: { type: "string" },
                createdAt: { type: "string", format: "date-time" },
                updatedAt: { type: "string", format: "date-time" },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
          },
        },
      },
    },
  },
}; 