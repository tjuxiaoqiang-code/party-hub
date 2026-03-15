# Supabase 配置五步（PartyHub）

按顺序完成下面五步：创建项目 → 拿 API 密钥 → 执行 schema.sql → 配置 Auth 重定向 → 建 Storage 桶并设上传策略。

---

## 第一步：创建项目

1. 打开浏览器，访问：**https://supabase.com**
2. 登录或注册账号。
3. 在控制台点击 **New project**（新建项目）。
4. 填写：
   - **Organization**：选默认或你已有的组织。
   - **Name**：例如填 `party-hub`（可自定）。
   - **Database password**：设一个强密码并**保存好**（只设一次，忘记只能重置）。
   - **Region**：选离你近的，例如 **Singapore** 或 **Northeast Asia (Tokyo)**。
5. 点击 **Create new project**，等待约 1～2 分钟直到项目状态为 **Active**。

---

## 第二步：拿 API 密钥

1. 在项目左侧边栏最下方，点击 **Project Settings**（齿轮图标）。
2. 在设置页左侧选择 **API**。
3. 在 **Project API keys** 区域记下三处（可先复制到记事本）：
   - **Project URL**  
     形如：`https://xxxxxxxxxxxx.supabase.co`  
     → 用于 `.env.local` 的 `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public**  
     一长串以 `eyJ...` 开头的 key，右侧点 **Reveal** 可复制。  
     → 用于 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role**  
     同样一长串 key，**不要**暴露在前端或公开仓库。  
     → 用于 `SUPABASE_SERVICE_ROLE_KEY`（仅服务端）

---

## 第三步：在 SQL Editor 里执行 schema.sql

1. 左侧边栏点击 **SQL Editor**。
2. 点击 **New query**（新建查询）。
3. 打开本地的 **`party-hub/supabase/schema.sql`** 文件，**全选**（Ctrl+A / Cmd+A）并**复制**全部内容。
4. 回到 Supabase 的 SQL Editor，在输入框里**粘贴**。
5. 点击右下角 **Run**（或使用快捷键 Ctrl+Enter / Cmd+Enter）。
6. 若执行成功，底部会显示 “Success” 或 “Success. No rows returned”；若有报错，看错误信息（常见是已存在类型/表时重复执行，可忽略或按提示处理）。
7. 可到 **Table Editor** 里确认是否出现：`profiles`、`listings`、`categories`、`listing_photos`、`favorites`、`orders`、`chats`、`messages` 等表。

---

## 第四步：配置 Auth 重定向 URL

1. 左侧边栏点击 **Authentication**。
2. 在 Authentication 子菜单里点击 **URL Configuration**。
3. 填写：
   - **Site URL**  
     本地开发填：`http://localhost:3000`  
     若已部署，改为你的域名，如：`https://你的域名.com`
   - **Redirect URLs**  
     点击 **Add URL**，逐条添加（每行一个）：
     - `http://localhost:3000`
     - `http://localhost:3000/**`
     若已部署，再添加：
     - `https://你的域名.com`
     - `https://你的域名.com/**`
4. 点击 **Save** 保存。

---

## 第五步：建 Storage 桶 `listing-photos` 并设上传策略

### 5.1 创建桶

1. 左侧边栏点击 **Storage**。
2. 点击 **New bucket**。
3. 填写：
   - **Name**：必须填 **`listing-photos`**（和代码里一致）。
   - **Public bucket**：**勾选**（允许公开读商品图）。
4. 点击 **Create bucket**。

### 5.2 设置上传策略（Policy）

1. 在 Storage 列表里点击刚创建的 **listing-photos** 桶。
2. 上方或右侧切换到 **Policies** 标签。
3. 点击 **New policy**。
4. 若出现模板选择：
   - 选 **For full customization** 或 **Create policy from scratch**（完全自定义）。
5. 填写策略：
   - **Policy name**：例如 `Allow authenticated upload`
   - **Allowed operation(s)**：勾选 **INSERT**、**SELECT**、**UPDATE**、**DELETE**（或全选）。
   - **Target roles**：选 **authenticated**。
   - **USING expression**（谁可以读/删）：可填  
     `auth.role() = 'authenticated'`  
     或简单写：`true`（仅限该桶）。
   - **WITH CHECK expression**（谁可以写）：可填  
     `auth.role() = 'authenticated'`  
     或 `true`。
6. 若界面是“策略模板”形式，可选 **Allow access to authenticated users only** 或 **Allow authenticated uploads** 之类，然后保存。
7. 点击 **Save** 或 **Review** 后确认保存。

完成后，已登录用户即可通过 PartyHub 上传商品图片到 `listing-photos`。

---

## 检查清单

- [ ] 第一步：项目已创建且状态为 Active  
- [ ] 第二步：已复制 Project URL、anon public、service_role 到 `.env.local`  
- [ ] 第三步：`schema.sql` 在 SQL Editor 中执行成功，Table Editor 中能看到表  
- [ ] 第四步：Site URL 与 Redirect URLs 已保存  
- [ ] 第五步：Storage 中有 `listing-photos` 桶，且有一条允许 authenticated 的 Policy  

最后在项目根目录确认 **`.env.local`** 中有：

```env
NEXT_PUBLIC_SUPABASE_URL=https://你的项目id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon密钥
SUPABASE_SERVICE_ROLE_KEY=你的service_role密钥
```

保存后重启 `npm run dev`，再访问 http://localhost:3000 测试登录与发布商品。
