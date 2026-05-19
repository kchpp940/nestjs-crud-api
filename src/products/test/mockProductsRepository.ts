import { Product } from '../product.entity';
import { productsStub, productStub } from './product.stub';

export const mockProductsRepository = {
  find: jest.fn().mockResolvedValue(productsStub()),
  findOneOrFail: jest.fn().mockResolvedValue(productStub()),
  findOneBy: jest.fn().mockResolvedValue(productStub()),
  count: jest.fn().mockResolvedValue(1),
  create: jest.fn().mockReturnValue(productStub()),
  save: jest.fn((product: Product) => Promise.resolve(product)),
  delete: jest.fn((id: number) => Promise.resolve(id)),
};
