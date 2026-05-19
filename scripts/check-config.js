#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');

function logSuccess(msg) {
  console.log(`  ✅ ${msg}`);
}

function logError(msg) {
  console.log(`  ❌ ${msg}`);
}

function logSection(title) {
  console.log(`\n📋 ${title}`);
  console.log('─'.repeat(60));
}

function parseEnvFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const vars = new Set();
  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const key = trimmed.split('=')[0].trim();
      if (key) vars.add(key);
    }
  }
  return vars;
}

function parseDockerComposeVars(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const varPattern = /\$\{([A-Z_][A-Z0-9_]*)\}/g;
  const vars = new Set();
  let match;

  while ((match = varPattern.exec(content)) !== null) {
    vars.add(match[1]);
  }
  return vars;
}

function parseTypeOrmVars(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const varPattern = /process\.env\.([A-Z_][A-Z0-9_]*)/g;
  const vars = new Set();
  let match;

  while ((match = varPattern.exec(content)) !== null) {
    vars.add(match[1]);
  }
  return vars;
}

function parseValidationVars(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const vars = new Set();
  const lines = content.split('\n');
  let inClass = false;

  for (const line of lines) {
    if (line.includes('class EnvironmentVariables')) {
      inClass = true;
      continue;
    }
    if (inClass && line.trim() === '}') {
      break;
    }
    if (inClass) {
      const match = line.match(/^\s+([A-Z_][A-Z0-9_]*)\s*[:]/);
      if (match) {
        vars.add(match[1]);
      }
    }
  }
  return vars;
}

function main() {
  console.log('\n' + '═'.repeat(60));
  console.log('  🔍 项目配置一致性检查');
  console.log('═'.repeat(60));

  let hasErrors = false;
  const allRequiredVars = new Set([
    'MYSQL_ROOT_PASSWORD',
    'MYSQL_USER',
    'MYSQL_PASSWORD',
    'MYSQL_DATABASE',
    'MYSQL_PORT',
    'MYSQL_HOST',
    'API_PORT',
  ]);

  logSection('1. 检查必需配置文件是否存在');

  const filesToCheck = [
    '.env.example',
    'docker-compose.yml',
    'init/seed.sql',
    'src/config/typeorm.config.ts',
    'src/config/env.validation.ts',
  ];

  for (const file of filesToCheck) {
    const filePath = path.join(projectRoot, file);
    if (fs.existsSync(filePath)) {
      logSuccess(`${file} 存在`);
    } else {
      logError(`${file} 缺失!`);
      hasErrors = true;
    }
  }

  logSection('2. 解析各文件中的环境变量');

  const envExampleVars = parseEnvFile(path.join(projectRoot, '.env.example'));
  console.log(`  📄 .env.example 定义的变量: ${Array.from(envExampleVars).join(', ')}`);

  const composeVars = parseDockerComposeVars(path.join(projectRoot, 'docker-compose.yml'));
  console.log(`  🐳 docker-compose.yml 引用的变量: ${Array.from(composeVars).join(', ')}`);

  const typeOrmVars = parseTypeOrmVars(path.join(projectRoot, 'src/config/typeorm.config.ts'));
  console.log(`  💾 typeorm.config.ts 使用的变量: ${Array.from(typeOrmVars).join(', ')}`);

  const validationVars = parseValidationVars(path.join(projectRoot, 'src/config/env.validation.ts'));
  console.log(`  ✅ env.validation.ts 校验的变量: ${Array.from(validationVars).join(', ')}`);

  logSection('3. 验证 docker-compose.yml 引用的变量都在 .env.example 中定义');

  for (const v of composeVars) {
    if (envExampleVars.has(v)) {
      logSuccess(`${v} 在 .env.example 中定义`);
    } else {
      logError(`${v} 在 docker-compose.yml 中引用，但 .env.example 中未定义!`);
      hasErrors = true;
    }
  }

  logSection('4. 验证 TypeORM 使用的变量都在 .env.example 中定义');

  for (const v of typeOrmVars) {
    if (envExampleVars.has(v)) {
      logSuccess(`${v} 在 .env.example 中定义`);
    } else {
      logError(`${v} 在 typeorm.config.ts 中使用，但 .env.example 中未定义!`);
      hasErrors = true;
    }
  }

  logSection('5. 验证 env.validation.ts 校验的变量与 .env.example 一致');

  for (const v of validationVars) {
    if (v === 'NODE_ENV') continue;
    if (envExampleVars.has(v)) {
      logSuccess(`${v} 在 .env.example 中定义`);
    } else {
      logError(`${v} 在 env.validation.ts 中校验，但 .env.example 中未定义!`);
      hasErrors = true;
    }
  }

  for (const v of envExampleVars) {
    if (v === 'NODE_ENV') continue;
    if (validationVars.has(v)) {
      logSuccess(`${v} 在 env.validation.ts 中校验`);
    } else {
      logError(`${v} 在 .env.example 中定义，但 env.validation.ts 中未校验!`);
      hasErrors = true;
    }
  }

  logSection('6. 验证 TypeORM 没有兜底默认值');

  const typeormContent = fs.readFileSync(
    path.join(projectRoot, 'src/config/typeorm.config.ts'),
    'utf8',
  );
  const fallbackPattern = /process\.env\.[A-Z_]+\s*\|\|/;

  if (fallbackPattern.test(typeormContent)) {
    logError('TypeORM 配置中发现兜底默认值 (||)，这是不允许的!');
    hasErrors = true;
  } else {
    logSuccess('TypeORM 配置中没有兜底默认值');
  }

  logSection('7. 验证 docker-compose.yml 端口映射格式');

  if (composeVars.has('MYSQL_PORT')) {
    const composeContent = fs.readFileSync(
      path.join(projectRoot, 'docker-compose.yml'),
      'utf8',
    );
    const portMappingPattern = /-\s*\$\{MYSQL_PORT\}:3306/;

    if (portMappingPattern.test(composeContent)) {
      logSuccess('端口映射格式正确: ${MYSQL_PORT}:3306');
    } else {
      logError('端口映射格式不正确! 应为 ${MYSQL_PORT}:3306');
      hasErrors = true;
    }
  }

  logSection('8. 验证 init/seed.sql 挂载配置');

  const composeContent = fs.readFileSync(
    path.join(projectRoot, 'docker-compose.yml'),
    'utf8',
  );
  const volumePattern = /-\s+\.\/init:\/docker-entrypoint-initdb\.d/;

  if (volumePattern.test(composeContent)) {
    logSuccess('init/seed.sql 挂载配置正确');
  } else {
    logError('init/seed.sql 挂载配置缺失或不正确!');
    hasErrors = true;
  }

  console.log('\n' + '═'.repeat(60));
  if (hasErrors) {
    console.log('  ❌ 配置一致性检查失败! 请修复上述错误。');
    console.log('═'.repeat(60) + '\n');
    process.exit(1);
  } else {
    console.log('  ✅ 所有配置检查通过!');
    console.log('═'.repeat(60) + '\n');
    process.exit(0);
  }
}

main();
