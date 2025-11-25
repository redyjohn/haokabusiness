import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const results = {
    timestamp: new Date().toISOString(),
    checks: {
      env: {} as Record<string, boolean>,
      supabase: { connected: false, error: null as string | null },
      database: { connected: false, error: null as string | null },
    },
  }

  // 检查环境变量
  results.checks.env = {
    hasDatabaseUrl: !!process.env.DATABASE_URL,
    hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    hasSupabaseKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }

  // 测试 Supabase 连接
  try {
    const { data, error } = await supabase.from('_prisma_migrations').select('count').limit(1)
    if (error && error.code !== 'PGRST116') {
      // PGRST116 是表不存在的错误，这是正常的
      throw error
    }
    results.checks.supabase.connected = true
  } catch (error: any) {
    results.checks.supabase.error = error.message || 'Unknown error'
  }

  // 测试数据库连接
  try {
    await prisma.$connect()
    // 尝试简单查询
    await prisma.$queryRaw`SELECT 1`
    results.checks.database.connected = true
  } catch (error: any) {
    results.checks.database.error = error.message || 'Unknown error'
  } finally {
    await prisma.$disconnect()
  }

  const allPassed = 
    results.checks.env.hasDatabaseUrl &&
    results.checks.env.hasSupabaseUrl &&
    results.checks.env.hasSupabaseKey &&
    results.checks.database.connected

  return NextResponse.json({
    ...results,
    status: allPassed ? 'success' : 'error',
    message: allPassed 
      ? '所有连接测试通过！' 
      : '部分测试失败，请检查错误信息',
  })
}

