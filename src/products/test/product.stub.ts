import { Product } from '../product.entity';
import { ProductResponseDto } from '../dto/product-response.dto';

export const productsStub = (): Product[] => {
  return [
    {
      product_id: 1,
      name: 'Red Pen',
      price: 2.23,
      description: 'lorem ipsum dolor sit amet',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
      deleted_at: null,
    },
    {
      product_id: 2,
      name: 'Painting Brush',
      price: 10.9,
      description: 'some high quality painting brush',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
      deleted_at: null,
    },
  ];
};

export const productStub = (): Product => {
  return {
    product_id: 1,
    name: 'Red Pen',
    price: 2.23,
    description: 'lorem ipsum dolor sit amet',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
    deleted_at: null,
  };
};

export const productResponseStub = (): ProductResponseDto => {
  return {
    product_id: 1,
    name: 'Red Pen',
    price: 2.23,
    description: 'lorem ipsum dolor sit amet',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
  };
};

export const productsResponseStub = (): ProductResponseDto[] => {
  return productsStub().map((product) => ({
    product_id: product.product_id,
    name: product.name,
    price: product.price,
    description: product.description,
    created_at: product.created_at,
    updated_at: product.updated_at,
  }));
};

export const deletedProductStub = (): Product => {
  return {
    product_id: 3,
    name: 'Deleted Product',
    price: 9.99,
    description: 'This product is deleted',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
    deleted_at: new Date('2022-08-01T12:00:00.000Z'),
  };
};
