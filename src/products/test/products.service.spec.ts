import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities';
import { ProductsService } from '../products.service';
import { ProductsQueryBuilder } from '../repositories';
import { ProductMapper } from '../mappers';
import {
  mockProductsRepository,
  mockProductsQueryBuilder,
  mockProductMapper,
} from './mockProductsRepository';
import {
  productResponseStub,
  productListResponseStub,
  productEntityStub,
  productDeletedResponseStub,
} from './product.stub';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let queryBuilder: ProductsQueryBuilder;
  let mapper: ProductMapper;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductsRepository,
        },
        {
          provide: ProductsQueryBuilder,
          useValue: mockProductsQueryBuilder,
        },
        {
          provide: ProductMapper,
          useValue: mockProductMapper,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get(getRepositoryToken(Product));
    queryBuilder = module.get<ProductsQueryBuilder>(ProductsQueryBuilder);
    mapper = module.get<ProductMapper>(ProductMapper);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return a product list response', async () => {
      const result = await service.findAll();
      expect(result).toEqual(productListResponseStub());
      expect(queryBuilder.buildFindAll).toBeCalledWith({});
      expect(mapper.toListResponse).toBeCalled();
    });
  });

  describe('findOne', () => {
    it('should get a single product response', async () => {
      const result = await service.findOne(1);
      expect(result).toEqual(productResponseStub());
      expect(productRepository.findOneOrFail).toBeCalledWith({
        where: { product_id: 1 },
      });
      expect(mapper.toResponse).toBeCalled();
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
      expect(mapper.toResponse).not.toBeCalled();
    });
  });

  describe('create', () => {
    it('should successfully create a product and return response', async () => {
      const dto = {
        name: 'Red Pen',
        price: 2.23,
        description: 'lorem ipsum dolor sit amet',
      };
      const result = await service.create(dto);
      expect(result).toEqual(productResponseStub());
      expect(productRepository.create).toBeCalledTimes(1);
      expect(productRepository.create).toBeCalledWith(dto);
      expect(productRepository.save).toBeCalledTimes(1);
      expect(mapper.toResponse).toBeCalled();
    });
  });

  describe('update', () => {
    it('should update a product and return response', async () => {
      const dto = { name: 'Updated Pen' };
      const updatedProduct = { ...productEntityStub(), ...dto };
      jest
        .spyOn(productRepository, 'save')
        .mockResolvedValueOnce(updatedProduct);

      const result = await service.update(1, dto);
      expect(result).toEqual(productResponseStub());
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({
        product_id: 1,
      });
      expect(productRepository.save).toBeCalledTimes(1);
      expect(mapper.toResponse).toBeCalled();
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.update(id, {})).rejects.toThrowError(HttpException);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        product_id: id,
      });
      expect(productRepository.save).toHaveBeenCalledTimes(0);
      expect(mapper.toResponse).not.toBeCalled();
    });
  });

  describe('remove', () => {
    it('should delete a product and return deleted response', async () => {
      const result = await service.remove(1);
      expect(result).toEqual(productDeletedResponseStub());
      expect(productRepository.findOneBy).toBeCalledTimes(1);
      expect(productRepository.findOneBy).toBeCalledWith({
        product_id: 1,
      });
      expect(productRepository.delete).toBeCalledTimes(1);
      expect(mapper.toDeletedResponse).toBeCalledWith(1);
    });

    it("should return an http error when product id doesn't exist", async () => {
      const id = 10;
      const spy = jest
        .spyOn(productRepository, 'findOneBy')
        .mockImplementationOnce(() => undefined);
      await expect(service.remove(id)).rejects.toThrowError(HttpException);
      expect(spy).toBeCalledTimes(1);
      expect(spy).toBeCalledWith({
        product_id: id,
      });
      expect(productRepository.delete).toBeCalledTimes(0);
      expect(mapper.toDeletedResponse).not.toBeCalled();
    });
  });
});
