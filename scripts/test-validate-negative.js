const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const originalPath = path.join(__dirname, '..', 'docker-compose.yml');
const backupPath = path.join(__dirname, '..', 'docker-compose.yml.bak');

let passed = 0;
let failed = 0;

function backup() {
  fs.copyFileSync(originalPath, backupPath);
}

function restore() {
  fs.copyFileSync(backupPath, originalPath);
  fs.unlinkSync(backupPath);
}

function runValidate(expectFail = true, scenario) {
  try {
    execSync('npm run validate:docker', { stdio: 'pipe' });
    if (expectFail) {
      console.log(`✗ FAIL [${scenario}] 预期非零退出但实际成功`);
      failed++;
    } else {
      console.log(`✓ PASS [${scenario}] 正常配置校验通过`);
      passed++;
    }
  } catch (err) {
    if (expectFail) {
      console.log(`✓ PASS [${scenario}] 正确检测到错误并非零退出`);
      passed++;
    } else {
      console.log(`✗ FAIL [${scenario}] 正常配置但校验失败`);
      console.log(err.stdout?.toString());
      failed++;
    }
  }
}

function modifyYaml(modifier, description) {
  const content = fs.readFileSync(originalPath, 'utf8');
  const modified = modifier(content);
  fs.writeFileSync(originalPath, modified, 'utf8');
  console.log(`\n→ ${description}`);
}

console.log('=== Docker Compose 静态校验 - 负向测试 ===\n');

try {
  backup();

  modifyYaml(
    (c) => c.replace('/health', '/wrong-path'),
    '场景1: /health 路径错误 → /wrong-path',
  );
  runValidate(true, '路径错误');

  restore();
  backup();

  modifyYaml(
    (c) => c.replace(/(api:[\s\S]*?healthcheck:[\s\S]*?test:.*)\$\{API_PORT\}/, '$13000'),
    '场景2: API healthcheck 中 ${API_PORT} 改为硬编码 3000',
  );
  runValidate(true, '缺少 ${API_PORT} 变量');

  restore();
  backup();

  modifyYaml(
    (c) => c.replace(/(api:[\s\S]*?depends_on:[\s\S]*?mysql-products-db:[\s\S]*?)condition: service_healthy/, '$1'),
    '场景3: API depends_on 中去掉 condition: service_healthy',
  );
  runValidate(true, '缺少 condition: service_healthy');

  restore();

  console.log('\n→ 场景4: 恢复正常配置');
  runValidate(false, '正常配置');

  console.log(`\n=== 测试结果: ${passed}/${passed + failed} 通过 ===`);

  if (failed > 0) {
    console.log(`\n❌ 有 ${failed} 个负向测试失败`);
    process.exit(1);
  } else {
    console.log('\n✅ 所有负向测试通过！');
    process.exit(0);
  }
} catch (err) {
  console.error('测试执行出错:', err.message);
  if (fs.existsSync(backupPath)) {
    restore();
    console.log('已恢复原始 docker-compose.yml');
  }
  process.exit(1);
}
