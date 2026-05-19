import { Product } from '../product.entity';
import { productsStub, productStub, deletedProductStub } from './product.stub';

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest
    .fn()
    .mockResolvedValue([productsStub(), productsStub().length]),
  getOneOrFail: jest.fn().mockResolvedValue(productStub()),
  getOne: jest.fn().mockResolvedValue(productStub()),
};

export const mockProductsRepository = {
  find: jest.fn().mockResolvedValue(productsStub()),
  findOneOrFail: jest.fn().mockResolvedValue(productStub()),
  findOneBy: jest.fn().mockResolvedValue(productStub()),
  findOne: jest.fn().mockImplementation((options) => {
    if (options?.withDeleted && options?.where?.product_id === 3) {
      return Promise.resolve(deletedProductStub());
    }
    return Promise.resolve(productStub());
  }),
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
  create: jest.fn().mockResolvedValue(productStub()),
  save: jest.fn((product: Product) => product),
  delete: jest.fn((id: number) => id),
  softDelete: jest.fn((id: number) => id),
  restore: jest.fn((id: number) => id),
};
