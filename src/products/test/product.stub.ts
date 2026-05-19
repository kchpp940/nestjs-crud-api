import { Product } from '../product.entity';

export const productsStub = (): Product[] => {
  return [
    {
      product_id: 1,
      name: 'Red Pen',
      price: 2.23,
      description: 'lorem ipsum dolor sit amet',
      category: 'Stationery',
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
      deleted_at: null,
    },
    {
      product_id: 2,
      name: 'Painting Brush',
      price: 10.9,
      description: 'some high quality painting brush',
      category: 'Art Supplies',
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
    category: 'Stationery',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
    deleted_at: null,
  };
};
