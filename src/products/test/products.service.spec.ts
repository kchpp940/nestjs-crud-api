import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../product.entity';
import { Category } from '../category.entity';
import { ProductsService } from '../products.service';
import { mockProductsRepository } from './mockProductsRepository';
import { productsStub, productStub } from './product.stub';
import { CreateProductDto, UpdateProductDto } from '../dto';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let categoryRepository: Repository<Category>;

  const mockCategoryRepository = {
    findOneBy: jest.fn().mockResolvedValue({
      category_id: 1,
      name: 'Test Category',
      description: 'Test',
      created_at: new Date(),
      updated_at: new Date(),
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductsRepository,
        },
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get(getRepositoryToken(Product));
    categoryRepository = module.get(getRepositoryToken(Category));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return an array of products', async () => {
      const result = await service.getAll();
      expect(result).toHaveLength(productsStub().length);
    });

    it('should filter by category_id', async () => {
      const result = await service.getAll(1);
      expect(result).toHaveLength(productsStub().length);
      expect(categoryRepository.findOneBy).toHaveBeenCalledWith({
        category_id: 1,
      });
    });
  });

  describe('getOneById', () => {
    it('should get a single product', async () => {
      const result = await service.getOneById(1);
      expect(result.product_id).toEqual(1);
      expect(productRepository.findOneOrFail).toBeCalledWith({
        where: { product_id: 1 },
        relations: ['category'],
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
      await expect(service.getOneById(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
    });
  });

  describe('create', () => {
    it('should successfully create a product', async () => {
      const createDto: CreateProductDto = {
        name: 'Test Product',
        price: 10.99,
        description: 'Test',
        category_id: 1,
      };
      const result = await service.create(createDto);
      expect(result).toBeDefined();
      expect(result.product_id).toBeDefined();
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.create).toBeCalledWith(createDto);
      expect(productRepository.save).toBeCalledTimes(1);
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const updateDto: UpdateProductDto = {
        name: 'Updated Product',
        price: 15.99,
      };
      const result = await service.update(1, updateDto);
      expect(result.name).toEqual(productStub().name);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.save).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.update(id, { name: 'Test' })).rejects.toThrowError(
        HttpException,
      );
      expect(productRepository.save).toHaveBeenCalledTimes(0);
    });
  });

  describe('delete', () => {
    it('should delete a product', async () => {
      const deletedId = await service.delete(1);
      expect(deletedId).toEqual(1);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.delete).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.delete(id)).rejects.toThrowError(HttpException);
      expect(productRepository.delete).toBeCalledTimes(0);
    });
  });
});
