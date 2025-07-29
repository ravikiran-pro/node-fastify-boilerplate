const auth = async (fastify: any, opts: any) => {
  // Google OAuth2 callback
  fastify.get('/auth/google/callback', async (request: any, reply: any) => {
    const { token } = await (fastify as any)['googleOAuth2'].getAccessTokenFromAuthorizationCodeFlow(request);
    // For boilerplate: just return the token and profile info
    reply.send({ provider: 'google', token });
  });

  // Microsoft OAuth2 callback
  fastify.get('/auth/microsoft/callback', async (request: any, reply: any) => {
    const { token } = await (fastify as any)['microsoftOAuth2'].getAccessTokenFromAuthorizationCodeFlow(request);
    reply.send({ provider: 'microsoft', token });
  });
};

export default auth; 