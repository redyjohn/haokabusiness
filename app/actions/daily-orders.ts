'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { UserRole } from '@prisma/client'

// 获取当前用户（需要替换为实际认证逻辑）
async function getCurrentUser() {
  // TODO: 从 session 或 token 获取当前用户
  return {
    id: '1',
    role: 'ADMIN' as UserRole,
  }
}

// 获取所有客户（用于下拉选择）
export async function getAllCustomers() {
  return await prisma.customer.findMany({
    select: {
      id: true,
      code: true,
      companyName: true,
      contactPerson: true,
      discountRate: true,
    },
    orderBy: { code: 'asc' },
  })
}

// 获取产品价格（根据类别、地区、天数）
export async function getProductPrices(filters?: {
  category?: string
  area?: string
  days?: number
}) {
  const where: any = {}
  
  if (filters?.category) {
    where.category = filters.category
  }
  if (filters?.area) {
    where.area = filters.area
  }
  if (filters?.days) {
    where.days = filters.days
  }

  return await prisma.productPrice.findMany({
    where,
    orderBy: [
      { category: 'asc' },
      { area: 'asc' },
      { days: 'asc' },
    ],
  })
}

// 获取所有类别
export async function getCategories() {
  const result = await prisma.productPrice.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  })
  return result.map((r) => r.category)
}

// 获取所有地区（根据类别）
export async function getAreasByCategory(category: string) {
  const result = await prisma.productPrice.findMany({
    where: { category },
    select: { area: true },
    distinct: ['area'],
    orderBy: { area: 'asc' },
  })
  return result.map((r) => r.area).filter(Boolean)
}

// 获取所有天数（根据类别和地区）
export async function getDaysByCategoryAndArea(category: string, area: string) {
  const result = await prisma.productPrice.findMany({
    where: { category, area },
    select: { days: true },
    distinct: ['days'],
    orderBy: { days: 'asc' },
  })
  return result.map((r) => r.days)
}

// 根据类别、地区、天数获取产品价格
export async function getProductPriceByFilters(
  category: string,
  area: string,
  days: number
) {
  return await prisma.productPrice.findFirst({
    where: {
      category,
      area,
      days,
    },
  })
}

// 创建日报表订单
export async function createDailyOrder(data: {
  date: Date
  customerId: number
  productPriceId: number
  headcount: number
  unitPrice: number
  unitCost: number
  cashDiscount: number
  receivableAmount: number
  profit: number
  note?: string
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('未登录')
  }

  const order = await prisma.dailyOrder.create({
    data: {
      date: data.date,
      customerId: data.customerId,
      productPriceId: data.productPriceId,
      headcount: data.headcount,
      unitPrice: data.unitPrice,
      unitCost: data.unitCost,
      cashDiscount: data.cashDiscount,
      receivableAmount: data.receivableAmount,
      profit: data.profit,
      note: data.note,
      createdById: user.id,
    },
  })

  revalidatePath('/reports')
  return order
}

// 检查用户权限
export async function checkUserPermission() {
  const user = await getCurrentUser()
  return {
    isAdmin: user?.role === 'ADMIN',
    isUser: user?.role === 'USER',
    user,
  }
}

