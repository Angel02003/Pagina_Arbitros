// Este archivo permite usar la base de datos desde cualquier parte del backend.

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

module.exports = prisma;
