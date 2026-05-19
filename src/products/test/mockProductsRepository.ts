import { Product } from '../product.entity';
import { productsStub, productStub } from './product.stub';

const mockQueryBuilder = {
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn().mockResolvedValue([productsStub(), productsStub().length]),
};

export const mockProductsRepository = {
  find: jest.fn().mockResolvedValue(productsStub()),
  findOneOrFail: jest.fn().mockResolvedValue(productStub()),
  findOneBy: jest.fn().mockResolvedValue(productStub()),
  create: jest.fn().mockResolvedValue(productStub()),
  save: jest.fn((product: Product) => product),
  delete: jest.fn((id: number) => id),
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
};
