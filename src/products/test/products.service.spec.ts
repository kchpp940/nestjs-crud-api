import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product } from '../product.entity';
import { ProductsService } from '../products.service';
import { mockProductsRepository } from './mockProductsRepository';
import { productsStub, productStub } from './product.stub';
import { SortField, SortOrder } from '../dto/product-query.dto';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let queryBuilder: Partial<SelectQueryBuilder<Product>>;

  beforeEach(async () => {
    queryBuilder = {
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest
        .fn()
        .mockResolvedValue([productsStub(), productsStub().length]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: {
            ...mockProductsRepository,
            createQueryBuilder: jest.fn(() => queryBuilder),
          },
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

  describe('findAll', () => {
    it('should return paginated products with meta', async () => {
      const queryDto = {
        page: 1,
        limit: 10,
        sortBy: SortField.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const result = await service.findAll(queryDto);
      expect(result.data).toHaveLength(productsStub().length);
      expect(result.data[0]).toHaveProperty('product_id');
      expect(result.data[0]).toHaveProperty('name');
      expect(result.data[0]).toHaveProperty('price');
      expect(typeof result.data[0].price).toBe('string');
      expect(result.data[0].price).toBe('2.23');
      expect(result.data[0]).toHaveProperty('description');
      expect(result.meta).toEqual({
        page: 1,
        limit: 10,
        total: productsStub().length,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });
      expect(queryBuilder.skip).toBeCalledWith(0);
      expect(queryBuilder.take).toBeCalledWith(10);
      expect(queryBuilder.orderBy).toBeCalledWith('product.created_at', 'DESC');
    });

    it('should apply search filter', async () => {
      const queryDto = {
        page: 1,
        limit: 10,
        search: 'pen',
        sortBy: SortField.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      await service.findAll(queryDto);
      expect(queryBuilder.andWhere).toBeCalled();
    });

    it('should apply price range filter', async () => {
      const queryDto = {
        page: 1,
        limit: 10,
        minPrice: 1,
        maxPrice: 100,
        sortBy: SortField.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      await service.findAll(queryDto);
      expect(queryBuilder.andWhere).toBeCalledTimes(2);
    });

    it('should sort by specified field', async () => {
      const queryDto = {
        page: 1,
        limit: 10,
        sortBy: SortField.PRICE,
        sortOrder: SortOrder.ASC,
      };
      await service.findAll(queryDto);
      expect(queryBuilder.orderBy).toBeCalledWith('product.price', 'ASC');
    });

    it('should calculate correct pagination meta for multiple pages', async () => {
      const totalItems = 25;
      const mockProducts = Array(totalItems).fill(productStub());
      queryBuilder.getManyAndCount = jest
        .fn()
        .mockResolvedValueOnce([mockProducts, totalItems]);

      const queryDto = {
        page: 2,
        limit: 10,
        sortBy: SortField.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const result = await service.findAll(queryDto);
      expect(result.meta).toEqual({
        page: 2,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasNext: true,
        hasPrev: true,
      });
      expect(queryBuilder.skip).toBeCalledWith(10);
      expect(queryBuilder.take).toBeCalledWith(10);
    });
  });

  describe('findOne', () => {
    it('should get a single product with { data, meta } structure', async () => {
      const result = await service.findOne(1);
      expect(result.data).toEqual({
        ...productStub(),
        price: '2.23',
      });
      expect(typeof result.data.price).toBe('string');
      expect(result.meta).toEqual({
        id: productStub().product_id,
        createdAt: productStub().created_at,
        updatedAt: productStub().updated_at,
      });
      expect(productRepository.findOneOrFail).toBeCalledWith({
        where: { product_id: 1 },
      });
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneOrFail')
        .mockImplementationOnce(() => {
          throw new HttpException(
            `Product with id ${id} not found.`,
            HttpStatus.NOT_FOUND,
          );
        });
      await expect(service.findOne(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        where: { product_id: id },
      });
    });
  });

  describe('create', () => {
    it('should successfully create a product with { data, meta } structure', async () => {
      const result = await service.create(productStub());
      expect(result.data).toEqual({
        ...productStub(),
        price: '2.23',
      });
      expect(typeof result.data.price).toBe('string');
      expect(result.meta).toEqual({
        id: productStub().product_id,
        createdAt: productStub().created_at,
        updatedAt: productStub().updated_at,
      });
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.create).toBeCalledWith(productStub());
      expect(productRepository.save).toBeCalledTimes(1);
    });
  });

  describe('update', () => {
    it('should update a product with { data, meta } structure', async () => {
      const result = await service.update(1, productStub());
      expect(result.data).toMatchObject({
        ...productStub(),
        price: '2.23',
        updated_at: expect.any(Date),
      });
      expect(typeof result.data.price).toBe('string');
      expect(result.meta.id).toEqual(productStub().product_id);
      expect(result.meta.createdAt).toEqual(productStub().created_at);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({
        product_id: 1,
      });
      expect(productRepository.save).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.update(id, productStub())).rejects.toThrowError(
        HttpException,
      );
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        product_id: id,
      });
      expect(productRepository.save).toHaveBeenCalledTimes(0);
    });
  });

  describe('delete', () => {
    it('should delete a product and return the id', async () => {
      const deletedId = await service.delete(1);
      expect(deletedId).toEqual(1);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({
        product_id: 1,
      });
      expect(productRepository.delete).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.delete(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        product_id: id,
      });
      expect(productRepository.delete).toBeCalledTimes(0);
    });
  });
});
