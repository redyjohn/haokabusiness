// 简单检查 .env 文件
const fs = require('fs')
const path = require('path')

console.log('=== .env 文件检查 ===\n')

const envPath = path.join(process.cwd(), '.env')

if (!fs.existsSync(envPath)) {
  console.log('❌ .env 文件不存在')
  process.exit(1)
}

console.log('✅ .env 文件存在\n')

// 读取文件内容
const envContent = fs.readFileSync(envPath, 'utf8')
const lines = envContent.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'))

console.log('=== 环境变量检查 ===\n')

let hasError = false

// 检查每个必需的环境变量
const requiredVars = {
  'DATABASE_URL': '数据库连接字符串',
  'NEXT_PUBLIC_SUPABASE_URL': 'Supabase URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY': 'Supabase Anon Key'
}

for (const [varName, description] of Object.entries(requiredVars)) {
  // 使用更灵活的正则表达式，支持跨行和引号
  const regex = new RegExp(`^${varName}=(.+?)(?:\\r?\\n|$)`, 'm')
  const match = envContent.match(regex)
  
  if (match && match[1]) {
    const value = match[1].trim().replace(/^["']|["']$/g, '')
    if (value && value !== '' && value !== 'undefined') {
      // 隐藏敏感信息
      let displayValue = value
      if (varName === 'DATABASE_URL') {
        displayValue = value.replace(/:([^:@]+)@/, ':****@')
      } else if (varName === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') {
        displayValue = value.substring(0, 30) + '...'
      }
      console.log(`✅ ${varName} (${description})`)
      console.log(`   值: ${displayValue}\n`)
    } else {
      console.log(`❌ ${varName} (${description}) - 值为空\n`)
      hasError = true
    }
  } else {
    // 尝试另一种方式：按行查找
    const lines = envContent.split(/\r?\n/)
    const found = lines.find(line => line.trim().startsWith(varName + '='))
    if (found) {
      const value = found.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '')
      if (value && value !== '' && value !== 'undefined') {
        let displayValue = value
        if (varName === 'DATABASE_URL') {
          displayValue = value.replace(/:([^:@]+)@/, ':****@')
        } else if (varName === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') {
          displayValue = value.substring(0, 30) + '...'
        }
        console.log(`✅ ${varName} (${description})`)
        console.log(`   值: ${displayValue}\n`)
      } else {
        console.log(`❌ ${varName} (${description}) - 值为空\n`)
        hasError = true
      }
    } else {
      console.log(`❌ ${varName} (${description}) - 未找到\n`)
      hasError = true
    }
  }
}

// 检查格式问题
console.log('=== 格式检查 ===\n')

// 检查是否有未引用的特殊字符
const unquotedSpecialChars = envContent.match(/^[A-Z_]+=.*[ \t].*$/m)
if (unquotedSpecialChars) {
  console.log('⚠️  发现可能未引用的值（包含空格）')
  console.log('   建议：如果值包含空格或特殊字符，请用引号包裹\n')
}

// 检查 DATABASE_URL 格式
const dbUrlMatch = envContent.match(/^DATABASE_URL=(.+)$/m)
if (dbUrlMatch) {
  const dbUrl = dbUrlMatch[1].trim().replace(/^["']|["']$/g, '')
  if (!dbUrl.startsWith('postgresql://')) {
    console.log('⚠️  DATABASE_URL 格式可能不正确')
    console.log('   应该以 postgresql:// 开头\n')
  } else {
    console.log('✅ DATABASE_URL 格式正确\n')
  }
}

if (hasError) {
  console.log('❌ 发现错误，请检查上述问题')
  process.exit(1)
} else {
  console.log('✅ 所有检查通过！')
  console.log('\n提示：运行 npm run test:env 进行连接测试')
  process.exit(0)
}

