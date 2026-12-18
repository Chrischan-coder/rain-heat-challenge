# 共享方案服务

前端 GitHub Pages 可独立使用。跨成员同步需要部署 Cloudflare Worker 与 D1。

在本目录使用已登录 Cloudflare 的 Wrangler：

1. `npx wrangler d1 create yunhe-scenarios`，将返回的 database_id 填入 wrangler.toml。
2. `npx wrangler d1 execute yunhe-scenarios --remote --file=schema.sql`。
3. `npx wrangler secret put ACCESS_CODE`，输入约定的准入码 0707。
4. `npx wrangler deploy`。
5. 在网站的 index.html 中，将 SHARED_API 设置为部署后的 Worker HTTPS 地址并提交。

所有持有准入码的成员均可读取、发布和删除共享方案。四位码安全性有限，公开研究演示使用时应防止滥用。正式使用建议增加账户认证、限流和审计。不要提交密钥或数据库凭据。
