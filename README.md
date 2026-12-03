# 佳明运动数据同步与采集工具



![workflow](./assets/workflow.png)

<a style="display:inline-block;background-color:#FC5200;color:#fff;padding:5px 10px 5px 30px;font-size:11px;font-family:Helvetica, Arial, sans-serif;white-space:nowrap;text-decoration:none;background-repeat:no-repeat;background-position:10px center;border-radius:3px;background-image:url('https://badges.strava.com/logo-strava-echelon.png')" href='https://strava.com/athletes/84396978' target="_clean">
  关注作者Strava
  <img src='https://badges.strava.com/logo-strava.png' alt='Strava' style='margin-left:2px;vertical-align:text-bottom' height=13 width=51 />
</a>



[![](https://img.shields.io/badge/-Telegram-%2326A5E4?style=flat-square&logo=telegram&logoColor=ffffff)](https://t.me/garmindailysync)

## 【2025-12说明】开启了ECG功能的说明
开通了ECG功能的佳明账号，因为登录佳明时需要提供验证码，开通ECG后，这个验证码无法关闭，github上要中途要输入一次验证码，本同步脚本无法支持，下方的Web版本做了兼容，可以使用。 

## Web版本
如果你不熟悉代码，强烈推荐使用这个版本，在网页上填入账号点击就能同步数据，简洁好用。
[https://dailysync.vyzt.dev/](https://dailysync.vyzt.dev/)

## 其他仓库备份
gitlab: 
[https://gitlab.com/gooin/dailysync](https://gitlab.com/gooin/dailysync)

GitHub 上游仓库
[https://github.com/gooin/dailysync-rev](https://github.com/gooin/dailysync-rev)

## Docker版本
如果你懂一点代码，会使用 docker 可以使用此方案。

### 拉取代码
目前没有提供打包好的镜像，需要拉取下来自行打包使用
```shell
git clone https://gitlab.com/gooin/dailysync.git
```
### 修改配置文件
打开`.env`文件，按注释填入信息

### 修改docker-compsoe.yml 文件

可以通过修改文件中的`command`参数决定每次执行的功能，默认是国区同步到国际区

```shell
yarn sync_cn
```
同步国际区到中国区
```shell
yarn sync_global
```
迁移历史数据：中国区到国际区
```shell
yarn migrate_garmin_cn_to_global
```
迁移历史数据：国际区到中国区
```shell
yarn migrate_garmin_global_to_cn
```

### 打包运行一次项目
```shell
docker-compose up
```

### 配置系统定时任务
参照下文中的 `定时任务(Linux Only)`，把命令替换成使用
```shell
docker start daily-sync
```
## GitHub Actions 运行方案

本仓库提供两个方向的日常活动同步和历史迁移。日常同步在工作流启用后每 6 小时检查一次，也可手动运行。历史迁移仅手动运行。

| 工作流 | 方向 | 触发方式 |
| --- | --- | --- |
| `Sync Garmin CN to Garmin Global` | 中国区 → 国际区 | 定时、手动或推送到 `main` 时 |
| `Sync Garmin Global to Garmin CN` | 国际区 → 中国区 | 定时或手动 |
| `Migrate Garmin CN to Garmin Global` | 中国区 → 国际区 | 手动 |
| `Migrate Garmin Global to Garmin CN` | 国际区 → 中国区 | 手动 |

### 配置账号和会话

1. 在仓库打开 **Settings → Secrets and variables → Actions**，用 **New repository secret** 添加以下内容。

   | Secret | 内容 |
   | --- | --- |
   | `GARMIN_USERNAME`、`GARMIN_PASSWORD` | 中国区账号和密码 |
   | `GARMIN_GLOBAL_USERNAME`、`GARMIN_GLOBAL_PASSWORD` | 国际区账号和密码 |
   | `GARMIN_SESSIONS` | 在可信设备上登录两个佳明账号后取得的会话 JSON。顶层键为 `CN` 和 `GLOBAL`，每个键下包含对应的完整 `oauth1` 和 `oauth2` 对象。 |

2. 在 **Actions** 里打开所需方向的日常同步，选择 **Run workflow** 验证。一次成功运行也可能没有新活动可同步。
3. 查看失败步骤的日志。若在登录步骤遇到 `429`（请求过多），先确认 `GARMIN_SESSIONS` 已配置且包含两区会话，避免连续重跑。若佳明持续拒绝现有会话（例如 `401`），在可信设备上重新取得会话，更新同一个 Secret 后再运行。

工作流优先使用 `GARMIN_SESSIONS`，从而减少在 GitHub 托管环境用密码重新登录。四个工作流均以只读权限访问仓库，将会话数据库放在本次运行的临时目录。请仅通过 Actions Secrets 保存账号密码和会话，避免将它们写进源代码、日志或提交记录。

如果已有本地的 `准备佳明会话.command`，可用它生成 `GARMIN_SESSIONS`。也可以从可信设备上已有的会话中导出两区的 `oauth1`、`oauth2` 并按上表组合。保存后清理剪贴板中的会话内容。

### 上游近一年的更新

以本仓库分叉时的共同提交为起点，核对至 2026 年 12 月 3 日。以下为上游变更。 [查看 31 个提交](https://github.com/gooin/dailysync-rev/compare/0ce5af718e4721dc4696082475f6decbe8156311...b51c7e2b947d1f2ffe32b3381e2c0995a214877e)

- **登录会话。** 上游增加了本地导出和从环境变量读取两区 OAuth 会话的能力。它能减少用密码重新登录，但上游 README 仍记录了 GitHub 托管环境登录时的 `429` 限流。四个默认 Garmin 工作流尚未传入新增会话变量，仍包含提交会话数据库的步骤。 [会话改进 #17](https://github.com/gooin/dailysync-rev/pull/17) · [上游 README](https://github.com/gooin/dailysync-rev/blob/b51c7e2b947d1f2ffe32b3381e2c0995a214877e/README.md) · [上游工作流](https://github.com/gooin/dailysync-rev/tree/b51c7e2b947d1f2ffe32b3381e2c0995a214877e/.github/workflows)
- **同步和迁移。** 上游增加了可选的步数、睡眠和 HRV 等健康数据同步。历史迁移支持自动翻页和更快的去重，日常活动同步改用数据库记录进度，修复了两次同步间新增超过默认 10 条时可能漏同步的问题。 [健康数据 #18](https://github.com/gooin/dailysync-rev/pull/18) · [历史迁移 #19](https://github.com/gooin/dailysync-rev/pull/19) · [增量同步 #22](https://github.com/gooin/dailysync-rev/pull/22)
- **运行和维护。** 上游改进了 Docker 数据库持久化和运行依赖，并增加自动构建和测试检查。 [Docker #13](https://github.com/gooin/dailysync-rev/pull/13) · [Docker #14](https://github.com/gooin/dailysync-rev/pull/14) · [构建与检查 #23](https://github.com/gooin/dailysync-rev/pull/23)

## 使用前账号准备与配置

【重要重要重要！！！】请先参照 [账号准备](https://dailysync.vyzt.dev/docs/%E8%B4%A6%E5%8F%B7%E5%87%86%E5%A4%87) 进行账号配置，再来使用此工具

## 本地运行方案
首先确保运行此脚本的机器能够访问国际互联网, 如国外VPS、家庭全局科学的环境等， 否则无法正常登录佳明国际区

## 检查网络情况确保正常访问佳明服务

### 测试国际互联网网络连通性
```shell
wget google.com
```
执行后确保相应的数据类似如下再进行下面步骤，否则请检查网络环境（命令行也需要能访问国际互联网, 如果google在浏览器能正常访问，但是命令行无法ping通，google搜索关键词**命令行翻墙**，参考配置一下重试。） 如果用的时Clash，在左侧 General 下，将 TUN Mode 模式开启也可。
```shell
root@home:~# wget google.com

StatusCode        : 200
StatusDescription : OK
Content           : <!doctype html><html itemscope="" itemtype="http://schema.org/WebPage" lang="zh-HK"><head><meta con
                    tent="text/html; charset=UTF-8" http-equiv="Content-Type"><meta content="/images/branding/googleg/1
                    x/...
RawContent        : HTTP/1.1 200 OK
                    Connection: close
                    Conts...
Forms             : {f}
Headers           : {[ https://csp.withgoogle.com/csp/gws/other-hp], [Cache-Control, private, max
                    -age=0], [Content-Type, text/html; charset=UTF-8]...}
Images            : {@{innerHTML=; n value=zh-HK name=hl>; outerText=; tagName=I
                    NPUT; th}...}
Links             : {@{i id=gb_78; class=gbzt;
                     href=https://play.google.com/?hl=zh-TW&amp;tab=w8}...}
ParsedHtml        : mshtml.HTMLDocumentClass
RawContentLength  : 52716
```    
如果是如下显示则代表网络没有配置好，请先按上面说的方法解决再试。
```shell
root@home:~# wget google.com

--2023-07-06 20:26:18--  http://google.com/
Resolving google.com (google.com)... 142.251.42.238
Connecting to google.com (google.com)|142.251.42.238|:80... failed: Connection timed out.
Retrying.
```
### 测试佳明国际区网络连通性
```shell
ping sso.garmin.com
```
```shell
root@home:~# ping sso.garmin.com
PING sso.garmin.com.cdn.cloudflare.net (104.17.113.66) 56(84) bytes of data.
64 bytes from 104.17.113.66 (104.17.113.66): icmp_seq=1 ttl=63 time=1.92 ms
64 bytes from 104.17.113.66 (104.17.113.66): icmp_seq=2 ttl=63 time=1.27 ms
64 bytes from 104.17.113.66 (104.17.113.66): icmp_seq=3 ttl=63 time=2.43 ms

--- sso.garmin.com.cdn.cloudflare.net ping statistics ---

```
### 测试中国区网络连通性
```shell
ping sso.garmin.cn
```
```shell
root@home:~# ping sso.garmin.cn
PING sso.garmin.cn (61.150.74.194) 56(84) bytes of data.
64 bytes from 61.150.74.194: icmp_seq=1 ttl=63 time=1.69 ms
64 bytes from 61.150.74.194: icmp_seq=2 ttl=63 time=2.77 ms
64 bytes from 61.150.74.194: icmp_seq=3 ttl=63 time=7.12 ms

--- sso.garmin.cn ping statistics ---

```


### 安装 `NodeJS`
环境需求Node版本`18`及以上，推荐最新的LTS版本。
下载地址 [https://nodejs.org/en/](https://nodejs.org/en/)
### 开启 `yarn` 

`NodeJS` 安装完毕后，新打开一个管理员命令行窗口， 输入命令执行

```shell
corepack enable
```

### 安装依赖
在`README.md`同级目录打开命令行，执行

Windows在文件管理器中打开脚本所在的目录，在地址栏输入 `cmd` 然后回车，即可打开命令行，这个步骤不需要管理员权限

```shell
yarn
```
### 配置本地账号

在运行脚本的终端设置中国区的 `GARMIN_USERNAME`、`GARMIN_PASSWORD` 和国际区的 `GARMIN_GLOBAL_USERNAME`、`GARMIN_GLOBAL_PASSWORD` 环境变量。批量迁移时，可在运行环境中设置 `GARMIN_MIGRATE_NUM` 和 `GARMIN_MIGRATE_START` 来指定条数和起点。

### 运行脚本
注意： 如果执行不能成功，请尝试将梯子更换为美国IP，多更换几个ip试试

同步中国区到国际区
```shell
yarn sync_cn
```
同步国际区到中国区
```shell
yarn sync_global
```
迁移历史数据：中国区到国际区
```shell
yarn migrate_garmin_cn_to_global
```
迁移历史数据：国际区到中国区
```shell
yarn migrate_garmin_global_to_cn
```

#### 常见问题

如果上面ping都正常，却仍然不能正常运行，请尝试将梯子更换为美国IP

## 定时任务(Linux Only)
上面手动执行名称成功迁移后，可以添加定时任务来自动执行

`crontab -e` 打开定时任务编辑，按需添加： 

### 每3小时检查并同步国际区到中国区【可选】,注意PATH和SHELL两行也要写上
```cron
PATH=$PATH:/usr/local/bin:/usr/bin
SHELL=/bin/bash
0 */3 * * * cd /root/code/dailysync/ && yarn --cwd /root/code/dailysync/ sync_global >> /var/log/dailysync.log 2>&1
```
### 每3小时检查并同步中国区到国际区【可选】,注意PATH和SHELL两行也要写上
```cron
PATH=$PATH:/usr/local/bin:/usr/bin
SHELL=/bin/bash
0 */3 * * * cd /root/code/dailysync/ && yarn --cwd /root/code/dailysync/ sync_cn >> /var/log/dailysync.log 2>&1
```
其中 `/root/code/dailysync/`为脚本在机器上的目录地址，更换为您机器上的目录即可

![](./assets/crontab-e.png)

### 运行日志查看

```shell
tail -100f /var/log/dailysync.log
```

### 修改定时任务执行频率
当前为 `*/10 * * * *` 每 10 分钟执行一次

您可以按需修改， 参考网址 [https://crontab.guru/examples.html](https://crontab.guru/examples.html)

列举几个常用的：

每小时执行一次： `0 * * * *`

每6小时执行一次： `0 */6 * * *`

每12小时执行一次： `0 */12 * * *`


------------


**自动 安全 省心**

**如果看不到此文档的图片，请移步 [知乎链接](https://zhuanlan.zhihu.com/p/543799435)**

此工具实现了佳明运动活动数据（生理数据如睡眠，身体电量，**步数**
等除外）的一次性迁移与日常运动数据同步，实现同步运动数据到到Strava [Strava全球热图](https://www.strava.com/heatmap) 。 额外还实现了RQ数据采集记录跑力的长期趋势及自动签到。

## 功能

### 迁移数据

- 支持佳明账号中已有的运动数据从中国区一次性迁移到国际区。对应 `Action`: `Migrate Garmin CN to Garmin Global`
- 支持佳明账号中已有的运动数据从国际区一次性迁移到中国区。对应 `Action`: `Migrate Garmin Global to Garmin CN`

### 同步数据

- 开启定时工作流后，每 6 小时检查中国区账号是否有新活动，并将新活动上传到国际区。已在佳明绑定 Strava 的账号可继续通过佳明同步到 Strava。对应 `Sync Garmin CN to Garmin Global`。
- 如果您常用的是国际区，想要在国内运动软件（悦跑圈/咕咚/keep/郁金香等等）同步运动数据及微信运动中显示 【Garmin手表 骑行xx分钟】（[微信运动效果](./assets/wx_sport.jpg)）
  此工具可以实现自动反向同步中国区。 对应 `Action`: `Sync Garmin Global to Garmin CN`
  - 微信步数同步：
    - `iOS`: 佳明爱运动小程序绑定后，国际区->中国区同步仅能同步活动数据。出去运动不带手机的话，步数会记录在手表中，活动同步后，`Connect`会将步数上传到`健康` App 中，微信与健康应用链接，即可在微信运动中看到步数。
    - `Android`: 暂无可行方法。
- 如无特殊需求，强烈建议不要将两个同步脚本同时打开，按需开启一个即可！ 

## 说明

#### 免责声明：

本工具仅限用于学习和研究使用，不得用于商业或者非法用途。如有任何问题可联系本人删除。

#### 账号安全：

GitHub Actions 的账号、密码和会话通过仓库 Secrets 提供。佳明会话也能用于访问账号，请像保管密码一样保管。

#### 进群讨论

为方便讨论，请加我绿色软件：nononopass （下面扫码）我拉你进群。`nononopass`  我拉你进群。
![二维码扫码](./assets/wechat_qr.png)
