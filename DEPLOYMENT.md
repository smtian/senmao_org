# senmao.org 发布手册

唯一发布入口是 [GitHub Actions → CI](https://github.com/smtian/senmao_org/actions/workflows/ci.yml)。生产 Worker 为 `senmao-org`，仅托管 Astro 的 `dist/`。请勿同时开启 Workers Builds 自动发布。首次上线按下列顺序执行。

## 1. 本地与仓库

使用 `.nvmrc` 的 Node 和 `pnpm@12.21.0`，先用 `pnpm --version` 核对版本。请确认本地已安装 Chrome。首次执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm check:release
pnpm check:history
git status --short
git diff --check
```

- `check:release` 会构建并在随机回环端口启动 Wrangler，运行 Playwright、axe 和 24 次真实脚本加载的 Lighthouse 测试。查看 `.release/reports/summary.json`、Wrangler 日志和 `test-results/`。历史扫描需完整克隆与构建产物，仅覆盖常见文件名及凭据模式。旧提交含交换文件。如发现有效凭据，先撤销再处理历史。
- 在功能分支核对并提交本轮代码、配置、锁文件、文档、分享图和交换文件的索引删除。不要强制添加被忽略的文件。推送 PR，检查 `verify` 后合并到 main。为 main 设置规则，要求通过 `verify`。如需手动发布，请在合并前显式设置仓库变量 `AUTO_DEPLOY=false`，未设置时推送到 main 也会触发部署。
- PR 只能验证。工作流为 main 保存 `site-<SHA>-<attempt>` 工件 14 天，报告保存 7 天。压缩包外的 SHA-256 由验证任务传给部署任务。部署只使用同一轮的静态目录和 Wrangler 配置，校验 main 最新提交，过期则重新从最新 main 发起。生产任务互斥。

## 2. 站主授权

1. 登录 [Cloudflare](https://dash.cloudflare.com/)，确认 senmao.org 在目标账户内为 Active。备份 DNS、重定向规则、已有域名绑定与当前 Worker 版本。核对同名 Worker 的用途，避免覆盖其他服务。记录账户的 Account ID，勿使用 Zone ID。
2. 在 [API Tokens](https://dash.cloudflare.com/profile/api-tokens) 创建自定义令牌，权限选 Account → Workers Scripts → Edit，Account Resources 只选目标账户。设置合理到期时间并记录轮换日期。此权限可修改该账户的其他 Worker。域名与 DNS 由你手动配置，无需 DNS 写权限。参阅 [令牌创建](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) 和 [外部 CI](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)。
3. 打开 [GitHub Environments](https://github.com/smtian/senmao_org/settings/environments)，新建 `production`。Deployment branches and tags 选 Selected branches and tags，仅添加 **branch main**。有其他维护者时可设 required reviewers，确保有可批准的人。见 [环境保护](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)。
4. 在该环境的 **Environment secrets** 添加 `CLOUDFLARE_API_TOKEN`，在 **Environment variables** 添加 `CLOUDFLARE_ACCOUNT_ID`。切勿将令牌发送到聊天、提交至 Git 或粘贴到工作流日志。无需本机 wrangler login。

## 3. 首次部署与域名

1. 在 CI 选择 Run workflow → main，保持完整检查开启。默认只验证，勾选 `deploy` 后运行才会部署。如启用审核，核对 SHA 和报告再批准。记录运行链接与 Cloudflare 版本。配置已关闭 workers.dev 和版本预览，首次创建的 Worker 此时没有默认公开入口。**已有域名绑定的 Worker 会立即更新**。
2. 重新核对 NS、CAA、A/AAAA、CNAME 和已有 Worker 路由。保留 Spaceship 转发的 MX、SPF、其他 TXT、DKIM、DMARC 及子域。上线前后测试邮件转发。若有冲突，先确认记录归属和恢复方法。区域已 Active 时无需改 NS。
3. Workers & Pages → senmao-org → Settings → Domains & Routes → Add → [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)。分别绑定 `senmao.org` 和 `www.senmao.org`，等待两张主机名的证书可用。让 Cloudflare 创建记录，无需填写 IP。
4. 在该区域 Rules → Redirect Rules 新建 [Single Redirect](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/)。匹配表达式 `(http.host eq "www.senmao.org") or (http.host eq "senmao.org" and not ssl)`，目标 Dynamic 为 `concat("https://senmao.org", http.request.uri.path)`，保留 query string。先用 302 检查无循环，再改 301。不要覆盖其他子域。暂缓 HSTS preload。

## 4. 公网验收与恢复

```sh
curl -sSI 'http://www.senmao.org/publications/?domain=cs'
curl -sSI 'https://www.senmao.org/publications/?domain=cs'
curl -sSI http://senmao.org/
curl -sSI https://senmao.org/
curl -sSI https://senmao.org/not-a-real-page
for path in robots.txt sitemap-index.xml sitemap-0.xml rss.xml og/default.png; do
  curl -fsSI "https://senmao.org/$path" || break
done
```

- 检查前三个请求的 Location 保留路径和查询，首页 200 且带 CSP，缺失页真实 404，静态文件 200。浏览器检查 /_astro/ 的 immutable 缓存，CV 打印白底无隐私字段，Calendar 点击前无请求、点击后新标签打开正确预约页，无需提交预约。复测移动端首次加载、动画暂停、论文筛选与复制、Scholar、ORCID、RSS。
- [Search Console](https://search.google.com/search-console) 添加 Domain 属性，按提示新增 TXT，保留现有 SPF。提交 [sitemap-index.xml](https://senmao.org/sitemap-index.xml)，检查首页、研究及论文网址。跟踪实际 LCP、CLS、INP。没有足够访问量时可能没有现场数据。
- 异常时关闭仓库级 `AUTO_DEPLOY` 并取消排队发布。进入 Worker → Deployments 选择上一个可用版本并[回滚](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)。首次绑定前保存已验证的备用静态工件和 SHA256SUMS。首次无历史版本时撤销新增的域名绑定并按备份恢复原记录和规则。Worker 回滚不恢复域名或重定向。修复 main 后再手动发布。
- 24 小时内复查证书、缓存、外链与邮件，一周后检查索引和移动端体验。验收通过才打 `v1.0.0`。如需后续合并自动发布，在 [仓库 Actions Variables](https://github.com/smtian/senmao_org/settings/variables/actions) 添加 `AUTO_DEPLOY=true`。保留手动方式则保持 `AUTO_DEPLOY=false`。

## 5. Lab 工具维护

ShiftWard 和 ResearchLib 在用户本地运行。网站将 `public/rlib.py` 发布至 `https://senmao.org/rlib.py`，用于从 `smtian/research-lib` 的 main 分支安装或更新 `rlib` 和 `rlib-mcp`。站点仅从 `src/content/lab/` 的 MDX 生成详情页、Lab 列表、首页精选（`featured: true`）和 CV，无需拉取工具源码。ShiftWard 安装器 `public/shiftw.py` 随网站静态发布至 `https://senmao.org/shiftw.py`。首次安装和重跑安装命令时同步 `smtian/shift-ward` 的 main 分支，日常使用无需联网。仅更新工具时无需重新发布网站。安装步骤或参数变化时，在对应 MDX 更新 `LabCommands`，执行 `pnpm build` 后按上述流程发布。
