const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  application: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    groupBy: jest.fn(),
  },
  aIGeneration: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
};

function PrismaClient() {
  return mockPrisma;
}

module.exports = { PrismaClient, __mockPrisma: mockPrisma };