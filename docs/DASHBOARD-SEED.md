# Vendor Dashboard 数据库与测试数据

Vendor Dashboard 使用的表已在主 schema 中定义；测试数据通过种子脚本插入。

## 一、Dashboard 依赖的表（已在 schema.sql 中）

| 表名 | 用途 |
|------|------|
| `profiles` | 用户资料，Dashboard 顶栏与「我的」数据 |
| `listings` | 商品/Listing，Dashboard 的 Products、Top Products |
| `listing_photos` | 商品图片，Top Products 展示 |
| `orders` | 订单，Dashboard 的 Revenue、Orders、Recent Transactions |

无需再建新表即可使用当前 Dashboard 功能。

## 二、可选表（访问统计）

若希望后续用「真实访问量」做 Unique Visits 等指标，可执行：

**文件**：`supabase/migrations/20250306_listing_views.sql`

在 Supabase SQL Editor 中打开该文件，复制全部内容并执行即可创建 `listing_views` 表（用于记录 listing 被谁在何时查看）。

## 三、插入测试数据（推荐）

### 步骤 1：确保已执行主 schema

在 Supabase SQL Editor 中已运行过 **`supabase/schema.sql`**，保证存在 `profiles`、`listings`、`listing_photos`、`orders` 等表。

### 步骤 2：获取你的用户 UUID

1. 打开 Supabase 控制台 → **Authentication** → **Users**
2. 找到你的账号（或先注册一个）
3. 复制该用户的 **UUID**（形如 `a1b2c3d4-e5f6-7890-abcd-ef1234567890`）

### 步骤 3：执行种子脚本

1. 打开 **SQL Editor** → **New query**
2. 打开项目中的 **`supabase/seed-dashboard.sql`**
3. **先执行「创建函数」部分**：从 `CREATE OR REPLACE FUNCTION seed_dashboard_data` 到该函数结束的 `$$;`，整段复制并执行
4. 再执行**一次**下面的调用（把 `YOUR_VENDOR_USER_ID` 换成你在步骤 2 复制的 UUID）：

```sql
-- 只插入 8 个测试商品（你作为卖家）
SELECT seed_dashboard_data('YOUR_VENDOR_USER_ID'::uuid, NULL);
```

若你还有**第二个账号**（买家），希望 Dashboard 里出现「最近交易」和收入：

```sql
-- 插入 8 个商品 + 5 笔测试订单（需要第二个用户的 UUID）
SELECT seed_dashboard_data(
  '你的卖家账号UUID'::uuid,
  '你的买家账号UUID'::uuid
);
```

### 步骤 4：验证

- 打开 **Table Editor**，查看 `listings`、`listing_photos`、`orders`（若传了买家 UUID）是否有新数据
- 登录 PartyHub，进入 **/dashboard**，应能看到：
  - **Products**：8 个测试商品
  - **Total Revenue / Orders / Recent Transactions**：若执行了带买家 UUID 的调用，会有 5 笔订单与对应金额

## 四、测试数据内容概览

- **8 个 listings**：气球、婚礼、灯饰、生日、摄影棚、桌椅、装饰、灯组合，价格 18–120，部分设为 `is_featured`
- **5 张 listing_photos**：前 5 个 listing 各一张 Unsplash 图片 URL
- **5 笔 orders**（仅当传入 `p_buyer_id`）：金额 25–89，状态含 paid、pending、completed

重复执行 `SELECT seed_dashboard_data(...)` 会**继续追加**商品和订单；若需清空后重来，可在 SQL Editor 中先删除再重跑（注意外键顺序）：

```sql
-- 慎用：会删除该用户作为卖家的所有订单和 listing
-- DELETE FROM orders WHERE seller_id = '你的UUID';
-- DELETE FROM listing_photos WHERE listing_id IN (SELECT id FROM listings WHERE seller_id = '你的UUID');
-- DELETE FROM listings WHERE seller_id = '你的UUID';
```

## 五、小结

- Dashboard 所需表：已在 **schema.sql** 中，无需新建。
- 可选表：**20250306_listing_views.sql**，用于后续访问统计。
- 测试数据：执行 **seed-dashboard.sql** 中的函数定义 + `SELECT seed_dashboard_data(...)`，按需传入卖家 UUID 和可选买家 UUID。
