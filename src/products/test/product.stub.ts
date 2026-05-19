import { Product } from '../product.entity';
import { ProductResponseDto } from '../dto/index';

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

export const productResponseStub = (): ProductResponseDto => {
  return {
    product_id: 1,
    name: 'Red Pen',
    price: '2.23',
    description: 'lorem ipsum dolor sit amet',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
  };
};

export const productsResponseStub = (): ProductResponseDto[] => {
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
