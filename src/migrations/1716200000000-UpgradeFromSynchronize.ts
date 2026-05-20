import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class UpgradeExistingDatabase1716200000001
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasCategoriesTable = await queryRunner.hasTable('categories');
    const hasProductsTable = await queryRunner.hasTable('products');

    if (!hasCategoriesTable) {
      await queryRunner.createTable(
        new Table({
          name: 'categories',
          columns: [
            {
              name: 'category_id',
              type: 'int',
              isPrimary: true,
              isGenerated: true,
              generationStrategy: 'increment',
            },
            {
              name: 'name',
              type: 'varchar',
              length: '255',
              isNullable: false,
              isUnique: true,
            },
            {
              name: 'description',
              type: 'text',
              isNullable: true,
            },
            {
              name: 'created_at',
              type: 'datetime',
              isNullable: false,
              default: 'CURRENT_TIMESTAMP',
            },
            {
              name: 'updated_at',
              type: 'datetime',
              isNullable: false,
              default: 'CURRENT_TIMESTAMP',
            },
          ],
        }),
        true,
      );
    }

    if (hasProductsTable) {
      const productsTable = await queryRunner.getTable('products');

      const priceColumn = productsTable.columns.find(
        (col) => col.name === 'price',
      );
      if (priceColumn && priceColumn.type !== 'decimal') {
        await queryRunner.query(
          'ALTER TABLE products MODIFY COLUMN price DECIMAL(10,2) NOT NULL',
        );
      }

      const descriptionColumn = productsTable.columns.find(
        (col) => col.name === 'description',
      );
      if (descriptionColumn && !descriptionColumn.isNullable) {
        await queryRunner.query(
          'ALTER TABLE products MODIFY COLUMN description TEXT NULL',
        );
      }

      const hasCategoryIdColumn = productsTable.columns.find(
        (col) => col.name === 'category_id',
      );
      if (!hasCategoryIdColumn) {
        await queryRunner.query(
          'ALTER TABLE products ADD COLUMN category_id INT NULL AFTER description',
        );
      }

      const hasCreatedAtColumn = productsTable.columns.find(
        (col) => col.name === 'created_at',
      );
      if (!hasCreatedAtColumn) {
        await queryRunner.query(
          'ALTER TABLE products ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER category_id',
        );
      }

      const hasUpdatedAtColumn = productsTable.columns.find(
        (col) => col.name === 'updated_at',
      );
      if (!hasUpdatedAtColumn) {
        await queryRunner.query(
          'ALTER TABLE products ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER created_at',
        );
      }

      const hasForeignKey = productsTable.foreignKeys.find(
        (fk) => fk.name === 'FK_products_category_id',
      );
      if (!hasForeignKey) {
        await queryRunner.createForeignKey(
          'products',
          new TableForeignKey({
            columnNames: ['category_id'],
            referencedColumnNames: ['category_id'],
            referencedTableName: 'categories',
            onDelete: 'SET NULL',
            onUpdate: 'NO ACTION',
            name: 'FK_products_category_id',
          }),
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const productsTable = await queryRunner.getTable('products');
    if (productsTable) {
      const foreignKey = productsTable.foreignKeys.find(
        (fk) => fk.name === 'FK_products_category_id',
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey('products', foreignKey);
      }
    }

    await queryRunner.dropTable('categories');
  }
}
