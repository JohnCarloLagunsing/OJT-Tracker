// Server Configuration
export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration (uncomment when you add a database)
  // database: {
  //   url: process.env.DATABASE_URL || 'mongodb://localhost:27017/your_database'
  // },
  
  // JWT configuration (uncomment when you add authentication)
  // jwt: {
  //   secret: process.env.JWT_SECRET || 'your-secret-key',
  //   expiresIn: '24h'
  // }
}; 