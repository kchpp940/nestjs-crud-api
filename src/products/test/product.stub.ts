import { Product } from '../entities';
import {
  ProductResponse,
  ProductListResponse,
  ProductDeletedResponse,
} from '../responses';

export const productResponseStub = (): ProductResponse => ({
  product_id: 1,
  name: 'Red Pen',
  price: 2.23,
  description: 'lorem ipsum dolor sit amet',
  created_at: new Date('2022-07-06T08:13:25.000Z'),
  updated_at: new Date('2022-07-06T08:13:25.000Z'),
});

export const productsResponseStub = (): ProductResponse[] => {
  return [
    productResponseStub(),
    {
      product_id: 2,
      name: 'Painting Brush',
      price: 10.9,
      description: 'some high quality painting brush',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
  ];
};

export const productListResponseStub = (): ProductListResponse => ({
  items: productsResponseStub(),
  total: 2,
});

export const productDeletedResponseStub = (): ProductDeletedResponse => ({
  deleted_id: 1,
  message: 'Product with id 1 has been deleted.',
});

export const productEntityStub = (): Product => ({
  product_id: 1,
  name: 'Red Pen',
  price: 2.23,
  description: 'lorem ipsum dolor sit amet',
  created_at: new Date('2022-07-06T08:13:25.000Z'),
  updated_at: new Date('2022-07-06T08:13:25.000Z'),
});

export const productsEntityStub = (): Product[] => {
  return [
    productEntityStub(),
    {
      product_id: 2,
      name: 'Painting Brush',
      price: 10.9,
      description: 'some high quality painting brush',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
  ];
};
