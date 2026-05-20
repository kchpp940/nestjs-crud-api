const fs = require('fs');
const path = require('path');

const yaml = fs.readFileSync(
  path.join(__dirname, '..', 'docker-compose.yml'),
  'utf8',
);

let errors = 0;
let checks = [];

function check(description, assertion, fixHint = '') {
  const pass = assertion;
  checks.push({ description, pass, fixHint });
  if (!pass) errors++;
  return pass;
}

check(
  'API 服务存在',
  yaml.includes('services:') && yaml.includes('api:'),
  '需要在 docker-compose.yml 中定义 api 服务',
);

check(
  'API 健康检查配置存在',
  yaml.includes('healthcheck:'),
  'API 服务需要配置 healthcheck',
);

const apiSection = yaml.match(/api:[\s\S]*?(?=\n  [a-z_]+-?[a-z_]*:|$)/)?.[0] || '';

check(
  '健康检查使用 curl 命令',
  !!apiSection.match(/healthcheck:[\s\S]*?test:.*curl/),
  'API healthcheck.test 应使用 curl 命令',
);

check(
  '健康检查使用 /health 路径',
  !!apiSection.match(/healthcheck:[\s\S]*?test:.*\/health/),
  'API healthcheck.test 应使用 /health 路径',
);

check(
  '健康检查使用 ${API_PORT} 变量',
  !!apiSection.match(/healthcheck:[\s\S]*?test:.*\$\{API_PORT\}/),
  'API healthcheck.test 应使用 ${API_PORT} 变量',
);

check(
  'API 依赖 MySQL 健康检查',
  !!apiSection.match(/depends_on:[\s\S]*?mysql-products-db:[\s\S]*?condition: service_healthy/),
  'API 服务 depends_on 下 mysql-products-db 应有 condition: service_healthy',
);

check(
  'MySQL 服务配置了 healthcheck',
  yaml.includes('mysql-products-db:') &&
    yaml.match(/mysql-products-db:[\s\S]*?healthcheck:/),
  'MySQL 服务需要配置 healthcheck',
);

check(
  'MySQL healthcheck 使用 mysqladmin ping',
  yaml.includes('mysqladmin') && yaml.includes('ping'),
  'MySQL healthcheck 应使用 mysqladmin ping 命令',
);

check(
  'Adminer 依赖 MySQL 健康',
  yaml.match(/adminer:[\s\S]*?depends_on:[\s\S]*?mysql-products-db:/),
  'Adminer 应配置 depends_on mysql-products-db',
);

check(
  'API 服务配置了环境变量',
  yaml.match(/api:[\s\S]*?environment:/) &&
    yaml.includes('MYSQL_HOST: mysql-products-db'),
  'API 服务应配置 environment 且 MYSQL_HOST 指向 mysql-products-db',
);

console.log('\n=== Docker Compose 配置静态校验 ===\n');

checks.forEach((c) => {
  const status = c.pass ? '✓ PASS' : '✗ FAIL';
  console.log(`${status}  ${c.description}`);
  if (!c.pass && c.fixHint) {
    console.log(`         提示: ${c.fixHint}`);
  }
});

console.log(`\n总计: ${checks.length - errors}/${checks.length} 通过`);

if (errors > 0) {
  console.log(`\n❌ 发现 ${errors} 个错误，请修复后重试`);
  process.exit(1);
} else {
  console.log('\n✅ 所有检查通过！');
  process.exit(0);
}
