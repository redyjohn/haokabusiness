'use server'

import { prisma } from '@/lib/prisma'
import { UserRole } from '@prisma/client'

// 获取当前用户（需要替换为实际认证逻辑）
async function getCurrentUser() {
  // TODO: 从 session 或 token 获取当前用户
  return {
    id: '1',
    role: 'ADMIN' as UserRole,
  }
}

// 月度营收数据
export interface MonthlyRevenue {
  month: number // 1-12
  monthName: string // "一月", "二月"...
  revenue: number // 总营收
  orders: number // 订单数量
}

/**
 * 获取指定年份的月度营收数据
 * @param year 年份
 */
export async function getMonthlyRevenue(year: number): Promise<MonthlyRevenue[]> {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以查看报表')
  }

  const startDate = new Date(year, 0, 1) // 1月1日
  const endDate = new Date(year, 11, 31, 23, 59, 59) // 12月31日

  // 查询该年份的所有订单
  const orders = await prisma.dailyOrder.findMany({
    where: {
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      date: true,
      receivableAmount: true,
    },
  })

  // 按月份分组统计
  const monthlyData: { [key: number]: { revenue: number; orders: number } } = {}

  // 初始化12个月
  for (let month = 1; month <= 12; month++) {
    monthlyData[month] = { revenue: 0, orders: 0 }
  }

  // 统计每个月的营收和订单数
  for (const order of orders) {
    const month = order.date.getMonth() + 1 // getMonth() 返回 0-11
    monthlyData[month].revenue += Number(order.receivableAmount)
    monthlyData[month].orders += 1
  }

  // 转换为数组格式
  const monthNames = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ]

  const result: MonthlyRevenue[] = []
  for (let month = 1; month <= 12; month++) {
    result.push({
      month,
      monthName: monthNames[month - 1],
      revenue: monthlyData[month].revenue,
      orders: monthlyData[month].orders,
    })
  }

  return result
}

/**
 * 获取可用的年份列表（有订单数据的年份）
 */
export async function getAvailableYears(): Promise<number[]> {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以查看报表')
  }

  // 查询最早和最晚的订单日期
  const earliestOrder = await prisma.dailyOrder.findFirst({
    orderBy: { date: 'asc' },
    select: { date: true },
  })

  const latestOrder = await prisma.dailyOrder.findFirst({
    orderBy: { date: 'desc' },
    select: { date: true },
  })

  if (!earliestOrder || !latestOrder) {
    // 如果没有订单，返回当前年份
    return [new Date().getFullYear()]
  }

  const startYear = earliestOrder.date.getFullYear()
  const endYear = latestOrder.date.getFullYear()

  // 生成年份数组
  const years: number[] = []
  for (let year = startYear; year <= endYear; year++) {
    years.push(year)
  }

  // 如果没有数据，至少返回当前年份
  if (years.length === 0) {
    years.push(new Date().getFullYear())
  }

  return years
}

/**
 * 获取年度总营收
 * @param year 年份
 */
export async function getYearlyRevenue(year: number): Promise<{
  totalRevenue: number
  totalOrders: number
  averageMonthlyRevenue: number
}> {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以查看报表')
  }

  const monthlyData = await getMonthlyRevenue(year)

  const totalRevenue = monthlyData.reduce((sum, month) => sum + month.revenue, 0)
  const totalOrders = monthlyData.reduce((sum, month) => sum + month.orders, 0)
  const averageMonthlyRevenue = totalRevenue / 12

  return {
    totalRevenue,
    totalOrders,
    averageMonthlyRevenue,
  }
}

/**
 * 检查用户权限
 */
export async function checkUserPermission() {
  const user = await getCurrentUser()
  return {
    isAdmin: user?.role === 'ADMIN',
    isUser: user?.role === 'USER',
    user,
  }
}

