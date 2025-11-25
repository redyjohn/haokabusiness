// 测试环境变量和数据库连接
require('dotenv').config({ path: '.env' })

console.log('=== 环境变量检查 ===\n')

// 检查 Supabase 环境变量
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const databaseUrl = process.env.DATABASE_URL

console.log('1. Supabase URL:')
if (supabaseUrl) {
  console.log('   ✅ 存在:', supabaseUrl.substring(0, 30) + '...')
} else {
  console.log('   ❌ 缺失')
}

console.log('\n2. Supabase Anon Key:')
if (supabaseKey) {
  console.log('   ✅ 存在:', supabaseKey.substring(0, 30) + '...')
} else {
  console.log('   ❌ 缺失')
}

console.log('\n3. Database URL:')
if (databaseUrl) {
  // 隐藏密码显示
  const maskedUrl = databaseUrl.replace(/:([^:@]+)@/, ':****@')
  console.log('   ✅ 存在:', maskedUrl)
} else {
  console.log('   ❌ 缺失')
}

// 测试 Supabase 连接
console.log('\n=== Supabase 连接测试 ===\n')
if (supabaseUrl && supabaseKey) {
  try {
    const { createClient } = require('@supabase/supabase-js')
    const supabase = createClient(supabaseUrl, supabaseKey)
    console.log('   ✅ Supabase 客户端创建成功')
  } catch (error) {
    console.log('   ❌ Supabase 客户端创建失败:', error.message)
  }
} else {
  console.log('   ⚠️  跳过（缺少环境变量）')
}

// 测试数据库连接
console.log('\n=== 数据库连接测试 ===\n')
if (databaseUrl) {
  try {
    const { PrismaClient } = require('@prisma/client')
    const prisma = new PrismaClient({
      log: [],
    })
    
    // 尝试简单查询
    prisma.$connect()
      .then(() => {
        console.log('   ✅ 数据库连接成功')
        return prisma.$disconnect()
      })
      .then(() => {
        console.log('\n✅ 所有测试通过！')
        process.exit(0)
      })
      .catch((error) => {
        console.log('   ❌ 数据库连接失败:', error.message)
        console.log('\n❌ 测试失败')
        process.exit(1)
      })
  } catch (error) {
    console.log('   ❌ Prisma 客户端创建失败:', error.message)
    console.log('\n❌ 测试失败')
    process.exit(1)
  }
} else {
  console.log('   ⚠️  跳过（缺少 DATABASE_URL）')
  console.log('\n⚠️  部分测试跳过')
  process.exit(0)
}

