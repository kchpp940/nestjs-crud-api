import { Product } from '../product.entity';
import { CreateProductDto, UpdateProductDto, ProductResponseDto } from '../dto/index';
import { formatAmountResponse } from '../../common/amount';

export const productsStub = (): Product[] => {
  return [
    {
      product_id: 1,
      name: 'Red Pen',
      price: '2.23',
      description: 'lorem ipsum dolor sit amet',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
    {
      product_id: 2,
      name: 'Painting Brush',
      price: '10.90',
      description: 'some high quality painting brush',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
  ];
};

export const productStub = (): Product => {
  return {
    product_id: 1,
    name: 'Red Pen',
    price: '2.23',
    description: 'lorem ipsum dolor sit amet',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
  };
};

export const createProductDtoStub = (): CreateProductDto => {
  return {
    name: 'Red Pen',
    price: 2.23,
    description: 'lorem ipsum dolor sit amet',
  };
};

export const updateProductDtoStub = (): UpdateProductDto => {
  return {
    name: 'Red Pen',
    price: 2.23,
    description: 'lorem ipsum dolor sit amet',
  };
};

export const productResponseStub = (): ProductResponseDto => {
  const product = productStub();
  return {
    product_id: product.product_id,
    name: product.name,
    price: formatAmountResponse(product.price),
    description: product.description,
    created_at: product.created_at,
    updated_at: product.updated_at,
  };
};

export const productsResponseStub = (): ProductResponseDto[] => {
  return productsStub().map((product) => ({
    product_id: product.product_id,
    name: product.name,
    price: formatAmountResponse(product.price),
    description: product.description,
    created_at: product.created_at,
    updated_at: product.updated_at,
  }));
};
