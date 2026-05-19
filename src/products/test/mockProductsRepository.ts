import { Product } from '../product.entity';
import { productsStub, productStub } from './product.stub';

export const mockProductsRepository = {
  find: jest.fn().mockResolvedValue(productsStub()),
  findOneOrFail: jest.fn().mockResolvedValue(productStub()),
  findOneBy: jest.fn().mockResolvedValue(productStub()),
  findOneByOrFail: jest.fn().mockResolvedValue(productStub()),
  create: jest.fn().mockResolvedValue(productStub()),
  save: jest.fn((product: Product) => product),
  delete: jest.fn((id: number) => id),
  createQueryBuilder: jest.fn(() => ({
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({ affected: 1 }),
  })),
};
