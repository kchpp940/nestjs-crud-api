import { Product } from '../entities';
import { ProductMapper } from '../mappers';
import {
  productsEntityStub,
  productEntityStub,
  productResponseStub,
  productsResponseStub,
  productDeletedResponseStub,
} from './product.stub';

const mockQueryBuilder = {
  getManyAndCount: jest
    .fn()
    .mockResolvedValue([productsEntityStub(), productsEntityStub().length]),
};

export const mockProductsQueryBuilder = {
  buildFindAll: jest.fn().mockReturnValue(mockQueryBuilder),
};

export const mockProductMapper: jest.Mocked<ProductMapper> = {
  toResponse: jest.fn().mockReturnValue(productResponseStub()),
  toListResponse: jest.fn().mockReturnValue({
    items: productsResponseStub(),
    total: 2,
  }),
  toDeletedResponse: jest.fn().mockReturnValue(productDeletedResponseStub()),
};

export const mockProductsRepository = {
  findOneOrFail: jest.fn().mockResolvedValue(productEntityStub()),
  findOneBy: jest.fn().mockResolvedValue(productEntityStub()),
  create: jest.fn().mockReturnValue(productEntityStub()),
  save: jest.fn((product: Product) => product),
  delete: jest.fn(),
};
