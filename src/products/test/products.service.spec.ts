import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../product.entity';
import { ProductsService } from '../products.service';
import { mockProductsRepository } from './mockProductsRepository';
import {
  productsResponseStub,
  productResponseStub,
  productStub,
  deletedProductStub,
} from './product.stub';
import { GetProductsQueryDto } from '../dto/get-products-query.dto';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductsRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return paginated products with data and meta', async () => {
      const query: GetProductsQueryDto = {
        page: 1,
        limit: 10,
        sortBy: 'created_at',
        sortOrder: 'DESC',
      };

      const result = await service.getAll(query);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect(result.data).toEqual(productsResponseStub());
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.total).toBe(2);
      expect(result.meta.totalPages).toBe(1);
      result.data.forEach((product) => {
        expect(product).not.toHaveProperty('deleted_at');
      });
    });

    it('should use QueryBuilder with deleted_at IS NULL filter', async () => {
      const query: GetProductsQueryDto = {
        page: 1,
        limit: 10,
        sortBy: 'created_at',
        sortOrder: 'DESC',
      };

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );

      await service.getAll(query);

      expect(createQueryBuilderSpy).toBeCalledTimes(1);
      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.where).toBeCalledWith('product.deleted_at IS NULL');
    });

    it('should apply search filter when provided', async () => {
      const query: GetProductsQueryDto = {
        page: 1,
        limit: 10,
        search: 'Pen',
        sortBy: 'created_at',
        sortOrder: 'DESC',
      };

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );

      await service.getAll(query);

      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.andWhere).toBeCalledWith(
        'product.name LIKE :search',
        { search: '%Pen%' },
      );
    });

    it('should apply price filters when provided', async () => {
      const query: GetProductsQueryDto = {
        page: 1,
        limit: 10,
        minPrice: 1,
        maxPrice: 100,
        sortBy: 'created_at',
        sortOrder: 'DESC',
      };

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );

      await service.getAll(query);

      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.andWhere).toBeCalledWith(
        'product.price >= :minPrice',
        { minPrice: 1 },
      );
      expect(mockQueryBuilder.andWhere).toBeCalledWith(
        'product.price <= :maxPrice',
        { maxPrice: 100 },
      );
    });

    it('should apply sorting', async () => {
      const query: GetProductsQueryDto = {
        page: 1,
        limit: 10,
        sortBy: 'price',
        sortOrder: 'ASC',
      };

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );

      await service.getAll(query);

      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.orderBy).toBeCalledWith(
        'product.price',
        'ASC',
      );
    });
  });

  describe('getOneById', () => {
    it('should get a single product without deleted_at', async () => {
      const product = await service.getOneById(1);
      expect(product).toEqual(productResponseStub());
      expect(product).not.toHaveProperty('deleted_at');

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );
      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.where).toBeCalledWith('product.product_id = :id', {
        id: 1,
      });
      expect(mockQueryBuilder.andWhere).toBeCalledWith(
        'product.deleted_at IS NULL',
      );
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOneOrFail: jest.fn().mockImplementationOnce(() => {
          throw new HttpException(
            `Product with id ${id} not found.`,
            HttpStatus.NOT_FOUND,
          );
        }),
      };
      jest
        .spyOn(productRepository,
        'createQueryBuilder',
      )
        .mockReturnValueOnce(mockQueryBuilder as any);

      await expect(service.getOneById(id)).rejects.toThrowError(HttpException);
    });
  });

  describe('create', () => {
    it('should successfully create a product and return without deleted_at', async () => {
      const createdProduct = await service.create(productStub());
      expect(createdProduct).toEqual(productResponseStub());
      expect(createdProduct).not.toHaveProperty('deleted_at');
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.create).toBeCalledWith(productStub());
      expect(productRepository.save).toBeCalledTimes(1);
    });
  });

  describe('update', () => {
    it('should update a product and return without deleted_at', async () => {
      const updatedProduct = await service.update(1, productStub());
      expect(updatedProduct.name).toEqual(productStub().name);
      expect(updatedProduct).not.toHaveProperty('deleted_at');

      const createQueryBuilderSpy = jest.spyOn(
        productRepository,
        'createQueryBuilder',
      );
      const mockQueryBuilder = createQueryBuilderSpy.mock.results[0].value;
      expect(mockQueryBuilder.where).toBeCalledWith('product.product_id = :id', {
        id: 1,
      });
      expect(mockQueryBuilder.andWhere).toBeCalledWith(
        'product.deleted_at IS NULL',
      );
      expect(productRepository.save).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValueOnce(undefined),
      };
      jest
        .spyOn(productRepository,
        'createQueryBuilder',
      )
        .mockReturnValueOnce(mockQueryBuilder as any);

      await expect(service.update(id, productStub())).rejects.toThrowError(
        HttpException,
      );
      expect(productRepository.save).toHaveBeenCalledTimes(0);
    });
  });

  describe('delete', () => {
    it('should soft delete a product', async () => {
      const deletedId = await service.delete(1);
      expect(deletedId).toEqual(1);
      expect(productRepository.findOne).toBeCalledTimes(1);
      expect(productRepository.findOne).toBeCalledWith({
        where: { product_id: 1 },
        withDeleted: true,
      });
      expect(productRepository.softDelete).toBeCalledTimes(1);
      expect(productRepository.softDelete).toBeCalledWith(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOne')
        .mockImplementationOnce(() => undefined);
      await expect(service.delete(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        where: { product_id: id },
        withDeleted: true,
      });
      expect(productRepository.softDelete).toBeCalledTimes(0);
    });

    it('should return an http error when product is already deleted', async () => {
      const id = 3;
      const spy = jest
        .spyOn(productRepository, 'findOne')
        .mockResolvedValue(deletedProductStub());
      await expect(service.delete(id)).rejects.toThrowError(HttpException);
      await expect(service.delete(id)).rejects.toThrow(
        `Product with id ${id} has already been deleted.`,
      );
      expect(spy).toBeCalledTimes(2);
      expect(productRepository.softDelete).toBeCalledTimes(0);
    });
  });

  describe('restore', () => {
    it('should restore a deleted product and return without deleted_at', async () => {
      const restoreSpy = jest
        .spyOn(productRepository, 'findOne')
        .mockImplementationOnce(() => Promise.resolve(deletedProductStub()));

      const restoredProduct = await service.restore(3);
      expect(restoredProduct).not.toHaveProperty('deleted_at');
      expect(restoreSpy).toBeCalledTimes(1);
      expect(restoreSpy).toBeCalledWith({
        where: { product_id: 3 },
        withDeleted: true,
      });
      expect(productRepository.restore).toBeCalledTimes(1);
      expect(productRepository.restore).toBeCalledWith(3);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOne')
        .mockImplementationOnce(() => undefined);
      await expect(service.restore(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        where: { product_id: id },
        withDeleted: true,
      });
      expect(productRepository.restore).toBeCalledTimes(0);
    });

    it('should return an http error when product is not deleted', async () => {
      const id = 1;
      const findOneSpy = jest
        .spyOn(productRepository, 'findOne')
        .mockResolvedValue(productStub());
      await expect(service.restore(id)).rejects.toThrowError(HttpException);
      await expect(service.restore(id)).rejects.toThrow(
        `Product with id ${id} is not deleted.`,
      );
      expect(findOneSpy).toBeCalledTimes(2);
      expect(productRepository.restore).toBeCalledTimes(0);
    });
  });
});
