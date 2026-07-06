const { Sequelize } = require("sequelize");

// Most cloud MySQL providers (e.g. Aiven) require SSL. Set DB_SSL=true
// in your .env when connecting to one of those; leave unset for local MySQL.
const useSSL = process.env.DB_SSL === "true";

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: false,
    dialectOptions: useSSL
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {}
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`MySQL connected: ${process.env.DB_HOST}/${process.env.DB_NAME}`);

    // Creates the tables automatically if they don't exist yet
    // (alter:true keeps the schema in sync with the models below during development)
    await sequelize.sync({ alter: true });
    console.log("Database tables synced");
  } catch (err) {
    console.error(`MySQL connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
