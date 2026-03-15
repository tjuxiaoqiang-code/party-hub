# Orders 测试数据导入指南

在 Supabase SQL Editor 中按顺序执行以下步骤。

## 步骤 1：执行迁移（若未执行过）

打开 `supabase/migrations/20250315_orders_extended.sql`，复制全部内容到 SQL Editor 执行。

## 步骤 2：获取你的 Vendor 用户 UUID

1. 打开 Supabase Dashboard
2. 进入 **Authentication** → **Users**
3. 找到你的 vendor 账号，点击复制 **User UID**（形如 `a1b2c3d4-e5f6-7890-abcd-ef1234567890`）

## 步骤 3：创建 Listings（若还没有）

执行 `supabase/seed-dashboard.sql` 中的函数定义部分（`CREATE OR REPLACE FUNCTION seed_dashboard_data...` 到 `$$;`），然后执行：

```sql
SELECT seed_dashboard_data('你的vendor用户UUID'::uuid, NULL);
```

例如：`SELECT seed_dashboard_data('a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid, NULL);`

## 步骤 4：插入 Orders 测试数据

执行 `supabase/seed-orders.sql` 中的全部内容（包含函数定义），然后执行：

```sql
SELECT seed_orders_data('你的vendor用户UUID'::uuid);
```

例如：`SELECT seed_orders_data('a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid);`

## 一键执行（推荐）

若已执行过 schema 和迁移，可直接在 SQL Editor 中：

1. 先执行 `seed-dashboard.sql` 全文
2. 执行 `SELECT seed_dashboard_data('你的UUID'::uuid, NULL);`
3. 再执行 `seed-orders.sql` 全文
4. 执行 `SELECT seed_orders_data('你的UUID'::uuid);`

完成后刷新 Dashboard 的 Orders 页面即可看到 18 条测试订单。
