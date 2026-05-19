import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../product.entity';
import { ProductsService } from '../products.service';
import { StockService } from '../stock.service';
import { mockProductsRepository } from './mockProductsRepository';
import { productsStub, productStub } from './product.stub';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let stockService: StockService;

  const mockStockService = {
    increaseStock: jest.fn().mockResolvedValue(productStub()),
    decreaseStock: jest.fn().mockResolvedValue(productStub()),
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
          provide: StockService,
          useValue: mockStockService,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get(getRepositoryToken(Product));
    stockService = module.get<StockService>(StockService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return an array of products', async () => {
      const cats = await service.getAll();
      expect(cats).toEqual(productsStub());
    });
  });

  describe('getOneById', () => {
    it('should get a single product', () => {
      expect(service.getOneById(1)).resolves.toEqual(productStub());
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
      await expect(service.getOneById(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        where: { product_id: id },
      });
    });
  });

  describe('create', () => {
    it('should successfully create a product', () => {
      expect(service.create(productStub())).resolves.toEqual(productStub());
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.create).toBeCalledWith(productStub());
      expect(productRepository.save).toBeCalledTimes(1);
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const updatedProduct = await service.update(1, productStub());
      expect(updatedProduct).toEqual({
        ...productStub(),
        updated_at: updatedProduct.updated_at,
      });
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({
        product_id: 1,
      });
      expect(productRepository.save).toBeCalledTimes(1);
      expect(productRepository.save).toBeCalledWith(updatedProduct);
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
    it('should delete a product', async () => {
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

  describe('addStock', () => {
    it('should add stock to a product in response format', async () => {
      const result = await service.addStock(1, 10);
      expect(result.data.product_id).toEqual(productStub().product_id);
      expect(result.meta.timestamp).toBeDefined();
      expect(stockService.increaseStock).toBeCalledTimes(1);
      expect(stockService.increaseStock).toBeCalledWith(1, 10);
    });
  });

  describe('removeStock', () => {
    it('should remove stock from a product in response format', async () => {
      const result = await service.removeStock(1, 5);
      expect(result.data.product_id).toEqual(productStub().product_id);
      expect(result.meta.timestamp).toBeDefined();
      expect(stockService.decreaseStock).toBeCalledTimes(1);
      expect(stockService.decreaseStock).toBeCalledWith(1, 5);
    });
  });
});
