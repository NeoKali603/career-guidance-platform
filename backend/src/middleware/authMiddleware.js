const { db, auth, usingMock, mockAuthenticate } = require('../config/firebaseConfig');

// Use mock authentication if Firebase is not configured
if (usingMock) {
  module.exports = { 
    authenticate: mockAuthenticate,
    authorize: (roles) => {
      return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
          return res.status(403).json({ 
            error: 'Access denied. Insufficient permissions.' 
          });
        }
        next();
      };
    },
    optionalAuth: async (req, res, next) => {
      try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (token) {
          req.user = {
            uid: token,
            email: 'user@example.com',
            role: token.includes('admin') ? 'admin' : 
                  token.includes('institution') ? 'institution' : 
                  token.includes('company') ? 'company' : 'student',
            name: 'Test User'
          };
        }
        
        next();
      } catch (error) {
        next();
      }
    }
  };
} else {
  // Original Firebase implementation
  const authenticate = async (req, res, next) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
      }

      const decodedToken = await auth.verifyIdToken(token);
      const userDoc = await db.collection('users').doc(decodedToken.uid).get();
      
      if (!userDoc.exists) {
        return res.status(401).json({ error: 'User not found in database.' });
      }

      req.user = {
        ...decodedToken,
        ...userDoc.data()
      };
      
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      res.status(401).json({ error: 'Invalid token.' });
    }
  };

  const authorize = (roles) => {
    return (req, res, next) => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ 
          error: 'Access denied. Insufficient permissions.' 
        });
      }
      next();
    };
  };

  const optionalAuth = async (req, res, next) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (token) {
        const decodedToken = await auth.verifyIdToken(token);
        const userDoc = await db.collection('users').doc(decodedToken.uid).get();
        
        if (userDoc.exists) {
          req.user = {
            ...decodedToken,
            ...userDoc.data()
          };
        }
      }
      
      next();
    } catch (error) {
      next();
    }
  };

  module.exports = { authenticate, authorize, optionalAuth };
}