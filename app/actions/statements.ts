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

// 对账单明细项
export interface StatementItem {
  date: Date
  type: 'order' | 'payment'
  description: string
  receivable: number // 应收金额（订单为正，收款为负）
  payment: number // 收款金额
  balance: number // 累计余额
}

// 对账单数据
export interface StatementData {
  customer: {
    id: number
    code: string
    companyName: string | null
    contactPerson: string | null
  }
  period: {
    startDate: Date
    endDate: Date
  }
  summary: {
    previousBalance: number // 前期余额
    currentReceivable: number // 本期应收
    currentPayment: number // 本期已收
    currentBalance: number // 目前欠款
  }
  items: StatementItem[]
}

/**
 * 生成对账单数据
 * @param customerId 客户ID
 * @param startDate 开始日期
 * @param endDate 结束日期
 */
export async function generateStatement(
  customerId: number,
  startDate: Date,
  endDate: Date
): Promise<StatementData> {
  // 获取客户信息
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      code: true,
      companyName: true,
      contactPerson: true,
    },
  })

  if (!customer) {
    throw new Error('客户不存在')
  }

  // 1. 计算前期余额（开始日期之前的所有应收 - 已收）
  const previousOrders = await prisma.dailyOrder.findMany({
    where: {
      customerId,
      date: {
        lt: startDate,
      },
    },
    select: {
      receivableAmount: true,
    },
  })

  const previousPayments = await prisma.payment.findMany({
    where: {
      customerId,
      date: {
        lt: startDate,
      },
    },
    select: {
      amount: true,
    },
  })

  const previousReceivable = previousOrders.reduce(
    (sum, order) => sum + Number(order.receivableAmount),
    0
  )
  const previousPayment = previousPayments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  )
  const previousBalance = previousReceivable - previousPayment

  // 2. 查询本期订单（日期区间内）
  const currentOrders = await prisma.dailyOrder.findMany({
    where: {
      customerId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      id: true,
      date: true,
      receivableAmount: true,
      headcount: true,
      note: true,
      productPrice: {
        select: {
          category: true,
          area: true,
          days: true,
        },
      },
    },
    orderBy: {
      date: 'asc',
    },
  })

  // 3. 查询本期收款（日期区间内）
  const currentPayments = await prisma.payment.findMany({
    where: {
      customerId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      id: true,
      date: true,
      amount: true,
      note: true,
    },
    orderBy: {
      date: 'asc',
    },
  })

  // 4. 计算本期应收和已收
  const currentReceivable = currentOrders.reduce(
    (sum, order) => sum + Number(order.receivableAmount),
    0
  )
  const currentPayment = currentPayments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  )

  // 5. 计算目前欠款
  const currentBalance = previousBalance + currentReceivable - currentPayment

  // 6. 合并订单和收款，按日期排序生成明细
  const items: StatementItem[] = []
  let runningBalance = previousBalance

  // 添加订单明细
  for (const order of currentOrders) {
    const receivable = Number(order.receivableAmount)
    runningBalance += receivable

    const description = `訂單 #${order.id} - ${order.productPrice.category} ${order.productPrice.area} ${order.productPrice.days}天 (${order.headcount}人)${order.note ? ` - ${order.note}` : ''}`

    items.push({
      date: order.date,
      type: 'order',
      description,
      receivable,
      payment: 0,
      balance: runningBalance,
    })
  }

  // 添加收款明细
  for (const payment of currentPayments) {
    const amount = Number(payment.amount)
    runningBalance -= amount

    const description = `收款${payment.note ? ` - ${payment.note}` : ''}`

    items.push({
      date: payment.date,
      type: 'payment',
      description,
      receivable: 0,
      payment: amount,
      balance: runningBalance,
    })
  }

  // 按日期排序
  items.sort((a, b) => a.date.getTime() - b.date.getTime())

  return {
    customer,
    period: {
      startDate,
      endDate,
    },
    summary: {
      previousBalance,
      currentReceivable,
      currentPayment,
      currentBalance,
    },
    items,
  }
}

/**
 * 获取所有客户（用于下拉选择）
 */
export async function getAllCustomersForStatement() {
  return await prisma.customer.findMany({
    select: {
      id: true,
      code: true,
      companyName: true,
      contactPerson: true,
    },
    orderBy: { code: 'asc' },
  })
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

