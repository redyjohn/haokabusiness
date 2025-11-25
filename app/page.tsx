import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, DollarSign, FileText, Receipt } from 'lucide-react'

const features = [
  {
    title: '客戶管理',
    description: '管理客戶資料，包括聯絡資訊和備註',
    href: '/customers',
    icon: Users,
  },
  {
    title: '價格管理',
    description: '維護價格項目，支援多幣別',
    href: '/prices',
    icon: DollarSign,
  },
  {
    title: '日報表',
    description: '輸入每日業務報表，記錄交易明細',
    href: '/reports',
    icon: FileText,
  },
  {
    title: '對帳單',
    description: '自動產生對帳單，追蹤帳款狀態',
    href: '/statements',
    icon: Receipt,
  },
]

export default function Home() {
  return (
    <main className="container mx-auto py-10">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-4">
          好客旅遊業帳務管理系統
        </h1>
        <p className="text-lg text-muted-foreground">
          取代 Excel 作業的現代化帳務管理解決方案
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <Card key={feature.href} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-2 mb-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle>{feature.title}</CardTitle>
                </div>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={feature.href}>
                  <Button variant="outline" className="w-full">
                    進入
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </main>
  )
}

