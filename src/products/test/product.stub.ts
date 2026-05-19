import { Product } from '../product.entity';
import { Category } from '../../categories/category.entity';

const categoryStub = (): Category => {
  return {
    category_id: 1,
    name: 'Writing Tools',
    description: 'Pens, pencils, markers and other writing instruments',
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
    products: [],
  };
};

export const productsStub = (): Product[] => {
  return [
    {
      product_id: 1,
      name: 'Red Pen',
      price: 2.23,
      description: 'lorem ipsum dolor sit amet',
      category_id: 1,
      category: categoryStub(),
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
    {
      product_id: 2,
      name: 'Painting Brush',
      price: 10.9,
      description: 'some high quality painting brush',
      category_id: 2,
      category: { ...categoryStub(), category_id: 2, name: 'Art Supplies' },
      created_at: new Date('2022-07-06T08:13:25.000Z'),
      updated_at: new Date('2022-07-06T08:13:25.000Z'),
    },
  ];
};

export const productStub = (): Product => {
  return {
    product_id: 1,
    name: 'Red Pen',
    price: 2.23,
    description: 'lorem ipsum dolor sit amet',
    category_id: 1,
    category: categoryStub(),
    created_at: new Date('2022-07-06T08:13:25.000Z'),
    updated_at: new Date('2022-07-06T08:13:25.000Z'),
  };
};
