# PartyHub 配置指南（逐步操作）

按下面顺序做完，即可在本地或服务器上跑通整个项目。

---

## 第一步：安装依赖并确认能启动

### 1.1 进入项目目录

```bash
cd /Users/yueqiangzheng/party-hub
```

（若项目在其他路径，请改成你的实际路径。）

### 1.2 安装依赖

```bash
npm install
```

若使用 yarn 或 pnpm：

```bash
yarn install
# 或
pnpm install
```

### 1.3 先不配环境变量，试运行（会报错是正常的）

```bash
npm run dev
```

浏览器打开：**http://localhost:3000**

此时页面可能报错（例如 Supabase 未配置），没关系，说明 Next.js 已能跑起来。先 **Ctrl+C 停止**，继续下一步。

---

## 第二步：配置 Supabase

**仅需 Supabase 五步时，可直接看：** [docs/SUPABASE-SETUP.md](SUPABASE-SETUP.md)（创建项目 → 拿 API 密钥 → 执行 schema → Auth 重定向 → Storage 桶与策略）。

### 2.1 创建 Supabase 项目

1. 打开：<https://supabase.com>，登录或注册。
2. 点击 **New project**。
3. 填写：
   - **Name**：例如 `party-hub`
   - **Database password**：设一个强密码并**记下来**（后面不用再填，但别丢）。
   - **Region**：选离你近的（如 Singapore）。
4. 点击 **Create new project**，等待项目创建完成。

### 2.2 获取 API 密钥

1. 在项目左侧点 **Project Settings**（齿轮图标）。
2. 左侧选 **API**。
3. 记下这三项（后面填到 `.env.local`）：
   - **Project URL** → 对应 `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** 的 key → 对应 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** 的 key → 对应 `SUPABASE_SERVICE_ROLE_KEY`  
     （不要泄露到前端，仅服务端用。）

### 2.3 执行数据库脚本

1. 左侧点 **SQL Editor**。
2. 点 **New query**。
3. 打开本项目的 `supabase/schema.sql`，**全选并复制**全部内容。
4. 粘贴到 SQL Editor 的输入框。
5. 点击 **Run**（或 Ctrl/Cmd + Enter）。
6. 若没有报错，会看到 “Success” 或类似提示，表、RLS、触发器、Realtime 都已建好。

### 2.4 配置登录重定向（Auth URL）

1. 左侧点 **Authentication**。
2. 再点 **URL Configuration**。
3. 填写：
   - **Site URL**：本地开发填 `http://localhost:3000`；上线后改成你的域名，如 `https://partyhub.example.com`。
   - **Redirect URLs**：点击 **Add URL**，添加：
     - `http://localhost:3000`
     - `http://localhost:3000/**`
     - 若已上线，再加：`https://你的域名` 和 `https://你的域名/**`
4. 点 **Save**。

### 2.5 创建存储桶（上传商品图）

1. 左侧点 **Storage**。
2. 点 **New bucket**。
3. 填写：
   - **Name**：`listing-photos`（必须和代码里一致）。
   - **Public bucket**：**勾选**（商品图要公开访问）。
4. 点 **Create bucket**。
5. 创建好后，点进 `listing-photos` 这个桶，再点 **Policies**。
6. 点 **New policy**，选 **For full customization**（或 “自定义”）。
7. 策略名可填：`Allow authenticated upload`。
8. **Allowed operation**：勾选 **INSERT**、**UPDATE**、**SELECT**、**DELETE**（或全选）。
9. **Target roles**：选 `authenticated`。
10. **USING expression** 和 **WITH CHECK expression** 可先简单写：

    - USING：`auth.uid()::text IS NOT NULL`
    - WITH CHECK：`auth.uid()::text IS NOT NULL`

    或直接用 “Allow all for authenticated” 的模板（若 Supabase 界面有提供）。
11. 保存策略。

这样登录用户才能上传商品图片。

---

## 第三步：配置环境变量

### 3.1 创建 `.env.local`

在项目**根目录**（和 `package.json` 同级）创建文件：`.env.local`。

### 3.2 填入 Supabase 与 Stripe 变量

打开 `.env.example` 作参考，在 `.env.local` 里写入（把占位符换成你的真实值）：

```env
# Supabase（第二步已拿到）
NEXT_PUBLIC_SUPABASE_URL=https://你的项目id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon密钥
SUPABASE_SERVICE_ROLE_KEY=你的service_role密钥

# Stripe（第四步再填）
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

先只填 Supabase 三行也可以，保存后继续。

---

## 第四步：配置 Stripe（支付）

### 4.1 获取 Stripe 密钥

1. 打开：<https://dashboard.stripe.com>，登录或注册。
2. 右上角切到 **Test mode**（测试模式，开关打开）。
3. 点 **Developers** → **API keys**。
4. 记下：
   - **Publishable key**（以 `pk_test_` 开头）→ `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key**（以 `sk_test_` 开头）→ `STRIPE_SECRET_KEY`

把这两个填进 `.env.local`。

### 4.2 本地测试：用 Stripe CLI 收 Webhook

支付成功后，Stripe 会调你后端的 `/api/webhooks/stripe`。本地没有公网地址，用 Stripe CLI 转发：

1. 安装 Stripe CLI：<https://stripe.com/docs/stripe-cli#install>
2. 终端登录：`stripe login`
3. 在项目根目录执行：

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

4. 终端里会显示一行：`Ready! Your webhook signing secret is whsec_xxxxx`。
5. 把 `whsec_xxxxx` 复制到 `.env.local` 的 `STRIPE_WEBHOOK_SECRET`。
6. **保持这个终端窗口开着**，再开一个新终端跑 `npm run dev`。这样本地支付测试时，Webhook 才会被转发到你的 Next.js。

### 4.3 上线后的 Webhook（部署时再做）

1. Stripe Dashboard → **Developers** → **Webhooks**。
2. **Add endpoint**。
3. **Endpoint URL**：`https://你的域名/api/webhooks/stripe`。
4. 选择事件：勾选 **payment_intent.succeeded**。
5. 创建后，在详情里复制 **Signing secret**，在服务器环境变量里设成 `STRIPE_WEBHOOK_SECRET`（替换掉本地的 `whsec_xxx`）。

---

## 第五步：设置管理员（可选）

只有管理员能进 `/admin`（置顶/下架商品、封禁用户）。

1. 在本地先跑起项目：`npm run dev`。
2. 打开 http://localhost:3000，点 **Login Or Register**，注册一个账号。
3. 打开 Supabase 项目 → **Table Editor** → 选表 **profiles**。
4. 找到你刚注册的那一行（看 `full_name` 或创建时间），复制该行的 **id**（UUID）。
5. 打开 **SQL Editor**，执行（把 `你的用户UUID` 换成上面复制的 id）：

```sql
update profiles set role = 'admin' where id = '你的用户UUID';
```

6. 刷新 PartyHub 页面，再点 **Admin**（或访问 http://localhost:3000/admin），应能进入管理后台。

---

## 第六步：再次启动并自测

### 6.1 启动开发服务器

```bash
cd /Users/yueqiangzheng/party-hub
npm run dev
```

### 6.2 本地测试支付时（可选）

若你要测 “Buy now” 支付，在**另一个终端**先执行：

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

再在浏览器里用 Stripe 测试卡号（如 `4242 4242 4242 4242`）完成一笔支付。

### 6.3 建议自测清单

- 打开 http://localhost:3000，首页能正常打开。
- 注册 / 登录能成功。
- 发布一个 listing（选一张图上传），能在市场页和详情页看到。
- 市场页筛选、排序、收藏能点。
- 若已配 Stripe：从详情页 “Buy now” 能跳到支付页并完成测试支付；支付后订单历史里能看到订单。

---

## 常见问题

**Q：登录后跳 404 或报错？**  
检查 Supabase **Authentication → URL Configuration** 里 **Redirect URLs** 是否包含 `http://localhost:3000` 和 `http://localhost:3000/**`。

**Q：上传商品图报 403 / Policy 错误？**  
检查 Storage 桶名是否为 `listing-photos`、是否为 **Public bucket**，以及该桶的 Policy 是否对 `authenticated` 开放 INSERT/SELECT。

**Q：支付成功但订单没出现？**  
本地必须同时运行 `stripe listen --forward-to localhost:3000/api/webhooks/stripe`，并且 `.env.local` 里的 `STRIPE_WEBHOOK_SECRET` 是 CLI 显示的那个 `whsec_xxx`。

**Q：进不了 /admin？**  
只有 `profiles.role = 'admin'` 的用户能进，请按第五步用 SQL 把自己设为 admin。

---

按上述步骤做完，即表示「安装与运行」和「Supabase / Stripe 配置」都已完成；若某一步报错，把报错信息或截图发出来，可以继续排查。
