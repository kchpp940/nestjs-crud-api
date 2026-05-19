import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterProductPriceToDecimal1680000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE products MODIFY COLUMN price DECIMAL(10,2) NOT NULL',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE products MODIFY COLUMN price FLOAT(10,2) NOT NULL',
    );
  }
}
