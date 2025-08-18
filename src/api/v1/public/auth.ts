const auth = async (fastify: any, opts: any) => {
  // OAuth + MFA Integration endpoints
  
  // POST /api/v1/auth/oauth-callback - Handle OAuth callback with MFA integration
  fastify.post('/oauth-callback', async (request: any, reply: any) => {
    try {
      const { provider, token, user } = request.body;
      
      if (!provider || !token) {
        return reply.status(400).send({
          success: false,
          error: 'Provider and token are required'
        });
      }

      // Extract user information from token
      let userInfo = user;
      if (!userInfo && token.id_token) {
        // Decode ID token to get user info
        const decoded = JSON.parse(Buffer.from(token.id_token.split('.')[1], 'base64').toString());
        userInfo = {
          id: `${provider}_${decoded.sub}`,
          email: decoded.email,
          name: decoded.name || decoded.given_name + ' ' + decoded.family_name,
          provider: provider
        };
      }

      // Check if user has MFA enabled
      const mfaStatus = await fastify.mfaService.getMFAStatus(userInfo.id);
      
      if (mfaStatus.mfaEnabled) {
        // User has MFA enabled - require verification
        return reply.send({
          success: true,
          message: 'OAuth successful, MFA verification required',
          user: userInfo,
          mfaRequired: true,
          mfaStatus: mfaStatus,
          nextStep: 'mfa_verification',
          redirectUrl: `/mfa/verify?userId=${userInfo.id}`
        });
      } else {
        // User doesn't have MFA - redirect to setup
        return reply.send({
          success: true,
          message: 'OAuth successful, MFA setup required',
          user: userInfo,
          mfaRequired: false,
          mfaStatus: mfaStatus,
          nextStep: 'mfa_setup',
          redirectUrl: `/mfa/setup?userId=${userInfo.id}`
        });
      }
    } catch (error) {
      console.error('OAuth callback error:', error);
      return reply.status(500).send({
        success: false,
        error: 'OAuth callback processing failed'
      });
    }
  });

  // POST /api/v1/auth/mfa-verify-oauth - Verify MFA for OAuth users
  fastify.post('/mfa-verify-oauth', async (request: any, reply: any) => {
    try {
      const { userId, token } = request.body;
      
      if (!userId || !token) {
        return reply.status(400).send({
          success: false,
          error: 'User ID and token are required'
        });
      }

      // Verify MFA token
      const result = await fastify.mfaService.verifyMFA(userId, token);
      
      if (result.success) {
        // MFA verification successful - complete login
        return reply.send({
          success: true,
          message: 'MFA verification successful',
          nextStep: 'login_completed',
          redirectUrl: '/dashboard'
        });
      } else {
        return reply.status(400).send({
          success: false,
          error: result.message
        });
      }
    } catch (error) {
      console.error('MFA verification error:', error);
      return reply.status(500).send({
        success: false,
        error: 'MFA verification failed'
      });
    }
  });

  // GET /api/v1/auth/user-info - Get current user info (for testing)
  fastify.get('/user-info', async (request: any, reply: any) => {
    return reply.send({
      success: true,
      message: 'Auth routes are working',
      endpoints: {
        oauthCallback: 'POST /api/v1/auth/oauth-callback',
        mfaVerifyOauth: 'POST /api/v1/auth/mfa-verify-oauth',
        userInfo: 'GET /api/v1/auth/user-info'
      }
    });
  });
};

export default auth; 