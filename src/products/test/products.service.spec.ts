import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../product.entity';
import { ProductsService } from '../products.service';
import { CategoriesService } from '../../categories/categories.service';
import { mockProductsRepository } from './mockProductsRepository';
import { productsStub, productStub } from './product.stub';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let categoriesService: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductsRepository,
        },
        {
          provide: CategoriesService,
          useValue: {
            validateExists: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get(getRepositoryToken(Product));
    categoriesService = module.get<CategoriesService>(CategoriesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return an array of product response DTOs', async () => {
      const result = await service.getAll();
      expect(result).toHaveLength(productsStub().length);
      expect(productRepository.find).toBeCalledWith({
        where: {},
        relations: ['category'],
      });
    });

    it('should return products filtered by category_id', async () => {
      const category_id = 1;
      const result = await service.getAll(category_id);
      expect(result).toHaveLength(productsStub().length);
      expect(productRepository.find).toBeCalledWith({
        where: { category_id },
        relations: ['category'],
      });
    });
  });

  describe('getOneById', () => {
    it('should get a single product response DTO', async () => {
      const result = await service.getOneById(1);
      expect(result.product_id).toEqual(productStub().product_id);
      expect(result.category_id).toEqual(productStub().category_id);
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
      expect(spy).toBeCalledWith({
        where: { product_id: id },
        relations: ['category'],
      });
    });
  });

  describe('create', () => {
    it('should successfully create a product', async () => {
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...createDto
      } = productStub();
      const result = await service.create(createDto);
      expect(result.product_id).toEqual(productStub().product_id);
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.save).toBeCalledTimes(1);
    });

    it('should call validateExists when category_id is provided', async () => {
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...createDto
      } = productStub();
      await service.create(createDto);
      expect(categoriesService.validateExists).toBeCalledWith(
        productStub().category_id,
      );
    });

    it('should throw error when category does not exist', async () => {
      jest
        .spyOn(categoriesService, 'validateExists')
        .mockRejectedValueOnce(
          new HttpException(
            'Category with id 999 not found.',
            HttpStatus.NOT_FOUND,
          ),
        );
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...createDto
      } = productStub();
      await expect(
        service.create({ ...createDto, category_id: 999 }),
      ).rejects.toThrowError(HttpException);
      expect(categoriesService.validateExists).toBeCalledWith(999);
      expect(productRepository.create).not.toBeCalled();
    });

    it('should throw 400 when category_id is null', async () => {
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...createDto
      } = productStub();
      await expect(
        service.create({
          ...createDto,
          category_id: null as unknown as number,
        }),
      ).rejects.toThrowError(HttpException);
      await expect(
        service.create({
          ...createDto,
          category_id: null as unknown as number,
        }),
      ).rejects.toThrow('category_id must not be null');
      expect(productRepository.create).not.toBeCalled();
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...updateDto
      } = productStub();
      const result = await service.update(1, updateDto);
      expect(result.product_id).toEqual(1);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({ product_id: 1 });
      expect(productRepository.save).toBeCalledTimes(1);
    });

    it('should throw error when updating with non-existent category', async () => {
      jest
        .spyOn(categoriesService, 'validateExists')
        .mockRejectedValueOnce(
          new HttpException(
            'Category with id 999 not found.',
            HttpStatus.NOT_FOUND,
          ),
        );
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...updateDto
      } = productStub();
      await expect(
        service.update(1, { ...updateDto, category_id: 999 }),
      ).rejects.toThrowError(HttpException);
      expect(categoriesService.validateExists).toBeCalledWith(999);
      expect(productRepository.save).not.toBeCalled();
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      const {
        category: _category,
        created_at: _created_at,
        updated_at: _updated_at,
        ...updateDto
      } = productStub();
      await expect(service.update(id, updateDto)).rejects.toThrowError(
        HttpException,
      );
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ product_id: id });
      expect(productRepository.save).toHaveBeenCalledTimes(0);
    });
  });

  describe('delete', () => {
    it('should delete a product', async () => {
      const deletedId = await service.delete(1);
      expect(deletedId).toEqual(1);
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({ product_id: 1 });
      expect(productRepository.delete).toBeCalledTimes(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.delete(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({ product_id: id });
      expect(productRepository.delete).toBeCalledTimes(0);
    });
  });
});
