const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: "postgres", // Por defecto es 'postgres'
  host: "localhost",
  database: "biblioteca_kindle",
  password: "virtual2026",
  port: 5432,
});

module.exports = pool;
