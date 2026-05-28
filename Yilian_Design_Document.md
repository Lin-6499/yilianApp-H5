# 《颐联“社区互助式智慧养老服务平台”设计方案》

## 1. 项目背景与目标
本项目旨在通过数字技术连接社区老年人、志愿者（互助者）、家属及社区管理者，构建一个“线上+线下”融合的智慧养老服务平台。核心理念是“互助”，即通过“时间银行”机制，鼓励低龄老人帮助高龄老人，或志愿者提供服务换取积分，实现社区资源的优化配置与情感连接。同时，为社区管理者提供高效的数字化管理工具，提升社区养老服务质量。

## 2. 用户角色定义
平台服务于四类用户群体，并根据使用场景分为 **移动端（App/小程序）** 和 **管理端（PC Web）**：

### 2.1 移动端用户（App/小程序）
1. **老年人（服务需求方）**：发布需求、查看健康数据、参与社区活动、一键求助。
2. **志愿者/互助者（服务提供方）**：承接任务、赚取积分（时间币）、参与志愿活动。
3. **家属（监护方）**：远程查看老人健康状况、代发布需求、接收紧急通知。

### 2.2 管理端用户（PC Web）
4. **社区管理员**：审核身份、管理活动、发布资讯、处理投诉、监控数据。

## 3. 功能模块设计 - 移动端 (UniApp)

### 3.1 首页 (Home)
- **紧急求助 (SOS)**: 醒目的红色按钮，一键拨打紧急联系人或社区中心电话，同时发送定位（集成高德地图SDK）。
- **快捷功能入口**:
  - “我要找人”（发布需求）
  - “我要帮忙”（承接任务）
  - “社区食堂”（订餐）
  - “健康档案”
- **社区公告**: 滚动展示社区通知、天气预报、防诈骗提醒。
- **热门活动**: 轮播图展示即将开始的社区文娱活动。

### 3.2 互助服务大厅 (Mutual Aid Service)
- **需求发布**:
  - 类型选择：生活照料（保洁/做饭）、陪聊陪护、代买代购、就医陪诊、技术指导（教用手机）。
  - 详情填写：时间、地点、悬赏积分（时间币）。
- **任务大厅**:
  - 志愿者可按距离、类型筛选任务。
  - 任务状态流转：待接单 -> 进行中（打卡/拍照） -> 待验收 -> 已完成（积分结算）。
- **时间银行**:
  - 积分记录：展示服务时长与积分收支明细。
  - 积分排行：激励机制，展示社区“互助达人”。

### 3.3 智慧健康 (Smart Health)
- **健康数据监测**:
  - 手动录入或对接智能设备（如手环、血压计）。
  - 数据项：血压、血糖、心率、睡眠质量。
  - 生成健康周报/月报，异常数据自动预警（通知家属）。
- **用药提醒**: 设置服药时间与剂量，到点语音提醒。
- **在线咨询**: 接入社区医生或AI健康助手，解答常见健康问题。

### 3.4 社区生活 (Community Life)
- **活动报名**: 广场舞、书法课、健康讲座等活动的发布与报名。
- **邻里圈**: 社区内部的社交论坛，分享生活点滴、二手置换。
- **老年大学**: 在线视频课程（养生、戏曲、法律常识）。

### 3.5 个人中心 (Profile)
- **身份认证**: 实名认证、志愿者资质审核。
- **家庭账户**: 绑定子女账号，授权数据查看。
- **我的订单/任务**: 历史记录查询。
- **设置**: 字体大小调节（适老化设计）、语音播报开关。

## 4. 功能模块设计 - 管理端 (PC Web)

### 4.1 仪表盘 (Dashboard)
- **数据概览**: 社区老人总数、今日活跃人数、待处理任务数、异常健康预警数。
- **快捷入口**: 快速跳转至审核、发布等高频功能。

### 4.2 用户管理 (User Management)
- **老人档案**: 查看老人基本信息、健康状况、紧急联系人。
- **志愿者审核**: 审核志愿者注册申请，查看资质证书。
- **家属绑定**: 管理老人与家属的绑定关系。

### 4.3 任务监管 (Task Supervision)
- **任务审核**: 审核发布的求助需求，防止违规内容。
- **纠纷处理**: 处理任务过程中的投诉与纠纷。
- **积分管理**: 手动调整积分，处理异常积分变动。

### 4.4 活动管理 (Activity Management)
- **活动发布**: 创建社区活动（时间、地点、人数限制、海报）。
- **报名管理**: 查看报名名单，导出签到表。
- **活动回顾**: 上传活动照片或总结文章。

### 4.5 内容发布 (Content Management)
- **公告通知**: 发布社区停水停电、防诈骗等通知。
- **轮播图设置**: 管理App首页轮播图内容。
- **健康资讯**: 发布养生知识文章。

## 5. 界面与交互设计原则（适老化）
- **大字体、高对比度**: 确保视力减退的老人能清晰阅读。
- **语音辅助**: 关键操作支持语音播报，输入支持语音转文字。
- **操作简化**: 减少层级，核心功能一键直达。
- **色彩温馨**: 使用暖色调，传递关怀与温暖。

## 6. 技术架构

### 6.1 总体架构
采用 **前后端分离** 架构。

当前代码落地形态为两套 Node.js API 服务，共用同一个 MySQL 数据库：
- 移动端 API：`bs_project/backend`（默认 `http://localhost:3000`）
- 管理端 API：`bs_admin/bs_admin_backer`（默认 `http://localhost:3001`）

后续如需收敛为“单一后端服务”，建议以统一网关/统一鉴权与统一响应结构为目标进行整合。

### 6.2 客户端 (Mobile) - 针对老人/家属/志愿者
- **框架**: UniApp (基于 Vue 3)
- **平台**: 
  - Android App (使用原生插件增强能力)
  - 微信小程序
- **核心技术**: 
  - **高德地图 SDK**: 实现精准定位、逆地理编码、路线规划。
  - **uView UI / Uni-UI**: 快速构建移动端界面。

### 6.3 管理端 (PC Web) - 针对社区管理员
- **框架**: Vue 3 + Vite
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router (包含权限控制)
- **主要功能**: 数据可视化、表单管理、复杂列表操作。

### 6.4 后端服务 (Backend)
- **运行环境**: Node.js
- **框架**: Express
- **数据库**: MySQL 8.0+ (使用 `mysql2` 驱动)
- **API 设计**: RESTful API
- **认证鉴权**: JWT (JSON Web Token)，区分 User 与 Admin 角色权限。

## 7. 项目目录结构规划
```
x:\uniapp_project\
├── bs_project/          # 移动端 (UniApp)
│   ├── pages/           # 页面文件
│   ├── static/          # 静态资源
│   ├── common/          # 公共方法 (如 amap-wx.js)
│   ├── backend/         # 移动端后端服务 (Node.js / Express)
│   └── ...
├── bs_admin/            # 管理端项目目录
│   ├── bs_admin_front/  # PC前端 (Vue3 + Vite)
│   │   ├── src/
│   │   │   ├── layout/  # 布局组件
│   │   │   ├── views/   # 页面视图
│   │   │   ├── api/     # API 封装
│   │   │   ├── utils/   # 请求封装等工具
│   │   │   └── ...
│   │   └── ...
│   ├── bs_admin_backer/ # 后端服务 (Node.js)
│   │   ├── app.js       # 入口文件
│   │   ├── seed_admin.js# 数据库种子脚本
│   │   └── ...
│   └── ...
└── ...
```

## 8. 后续开发建议
1. **移动端**: 完善SOS紧急求助流程，优化地图定位体验；补齐“公告滚动展示”与“活动报名”体验。
2. **管理端**: 补齐活动报名管理（报名名单/导出签到表）、轮播图设置、健康资讯发布、仪表盘数据概览。
3. **后端**: 统一移动端/管理端响应结构与错误码；完善权限验证与审计日志；梳理积分流水类型与回滚策略。

## 9. 当前落地实现（与代码同步）

### 9.1 管理端（PC Web：`bs_admin_front`）
- 登录：管理员账号登录后写入 `adminToken`（JWT），路由守卫根据是否存在 token 控制访问
- 已完成页面
  - 用户列表：分页、角色筛选、关键字搜索、增删改
  - 身份审核：展示 `status=pending` 用户列表，支持通过/拒绝
  - 活动管理：活动列表、搜索、创建、编辑、删除
  - 发布活动：独立表单页面发布活动并跳转列表
  - 任务监管：任务列表（分页/筛选/搜索）、任务详情、状态变更、取消指派
  - 纠纷处理：纠纷列表（分页/筛选/搜索）、详情、处理/拒绝（可选同步更新任务状态）
  - 公告管理：公告列表（分页/筛选/搜索）、新增/编辑、删除、草稿/发布、置顶
- 交互与本地化
  - Element Plus 全局中文本地化

### 9.2 管理端后端（API：`bs_admin_backer`）
- 端口：默认 `3001`
- 鉴权：`Authorization: Bearer <token>`（除登录接口外均需）
- 已完成接口：用户管理、身份审核、活动管理、任务监管（列表/详情/状态流转/取消指派）、纠纷处理、公告管理
- 运行时自动建表：`task_disputes`、`announcements`（若不存在）

### 9.3 移动端后端（API：`bs_project/backend`）
- 端口：默认 `3000`
- 已挂载模块：认证、任务、商品、通知、活动、健康、家属绑定
- 说明：该服务与管理端后端共用 `yilian_elderly_care` 数据库
- 关键策略
  - 待审核账号不可登录：`status=pending`（或 `rejected`）在登录接口会被拒绝
  - 任务保障：发布者可取消待接单任务并返还积分；已超时未接单的任务在拉取“我发布的任务”时自动撤回并返还积分
  - 纠纷发起：发布者可对已完成任务发起纠纷（提交纠纷原因），由管理端处理

## 10. 管理端接口清单（`bs_admin_backer`）

### 10.1 认证
- `POST /api/admin/login`
  - body：`{ username, password }`
  - resp：`{ token, user: { id, username, role } }`

### 10.2 用户管理（需管理员 JWT）
- `GET /api/admin/users?page=&limit=&role=&search=`
  - resp：`{ users, total, page, totalPages }`
- `POST /api/admin/users`（创建用户，默认写入 `status=active`）
- `PUT /api/admin/users/:id`
- `DELETE /api/admin/users/:id`

### 10.3 身份审核（需管理员 JWT）
- `GET /api/admin/audit?page=&limit=&role=`
  - resp：`{ users, total, page, totalPages }`（仅 `status=pending`）
- `POST /api/admin/audit/:id/approve`
- `POST /api/admin/audit/:id/reject`

### 10.4 活动管理（需管理员 JWT）
- `GET /api/admin/activities?page=&limit=&search=`
  - resp：`{ activities, total, page, totalPages }`
- `POST /api/admin/activities`
- `PUT /api/admin/activities/:id`
- `DELETE /api/admin/activities/:id`

### 10.5 任务监管（需管理员 JWT）
- `GET /api/admin/tasks?page=&limit=&status=&search=`
  - resp：`{ data, total, page, totalPages }`
- `GET /api/admin/tasks/:id`
- `PUT /api/admin/tasks/:id/status`
- `POST /api/admin/tasks/:id/unassign`
- `GET /api/admin/tasks/disputes?page=&limit=&status=&search=`
- `GET /api/admin/tasks/disputes/:id`
- `POST /api/admin/tasks/disputes/:id/resolve`
- `POST /api/admin/tasks/disputes/:id/reject`

### 10.6 公告管理（需管理员 JWT）
- `GET /api/admin/announcements?page=&limit=&search=&status=`
  - resp：`{ data, total, page, totalPages }`
- `POST /api/admin/announcements`
- `PUT /api/admin/announcements/:id`
- `DELETE /api/admin/announcements/:id`

## 11. 移动端接口清单（`bs_project/backend`）
- `POST /api/auth/login`（待审核/拒绝账号不可登录）、`POST /api/auth/register`（以实际实现为准）
- `GET /api/tasks`（任务大厅）
- `POST /api/tasks`（发布任务，含积分扣减与流水记录）
- `POST /api/tasks/:id/accept`（接单）
- `POST /api/tasks/:id/complete`（完成任务，积分结算）
- `POST /api/tasks/:id/cancel`（发布者取消待接单任务并返还积分）
- `POST /api/tasks/:id/dispute`（发布者对已完成任务发起纠纷：提交纠纷原因）
- `GET /api/tasks/my?type=published|accepted`（我的任务）
  - 说明：拉取 `type=published` 时会自动撤回“已超时且仍待接单”的任务并返还积分
- `GET /api/activities`、`POST /api/activities/:id/signup`（活动与报名，以实际实现为准）
- `GET /api/health/...`（健康档案相关）
- `GET /api/family/...`（家属绑定相关）

## 12. 系统功能结构图

```mermaid
flowchart TB
  system[颐联社区互助式智慧养老服务平台]
  
  mobile[移动端用户<br/>老年人/志愿者/家属]
  admin[管理端用户<br/>社区管理员]
  
  system --> mobile
  system --> admin
  
  %% 移动端功能模块
  mobile_home[首页]
  mobile_service[互助服务大厅]
  mobile_health[智慧健康]
  mobile_life[社区生活]
  mobile_profile[个人中心]
  
  mobile --> mobile_home
  mobile --> mobile_service
  mobile --> mobile_health
  mobile --> mobile_life
  mobile --> mobile_profile
  
  %% 首页子功能
  home_sos[紧急求助SOS]
  home_quick[快捷功能入口]
  home_notice[社区公告]
  home_activity[热门活动]
  
  mobile_home --> home_sos
  mobile_home --> home_quick
  mobile_home --> home_notice
  mobile_home --> home_activity
  
  %% 快捷功能子功能
  quick_find[我要找人]
  quick_help[我要帮忙]
  quick_canteen[社区食堂]
  quick_health[健康档案]
  
  home_quick --> quick_find
  home_quick --> quick_help
  home_quick --> quick_canteen
  home_quick --> quick_health
  
  %% 互助服务大厅子功能
  service_publish[需求发布]
  service_hall[任务大厅]
  service_bank[时间银行]
  
  mobile_service --> service_publish
  mobile_service --> service_hall
  mobile_service --> service_bank
  
  %% 需求发布子功能
  publish_type[类型选择]
  publish_detail[详情填写]
  
  service_publish --> publish_type
  service_publish --> publish_detail
  
  publish_type1[生活照料]
  publish_type2[陪聊陪护]
  publish_type3[代买代购]
  publish_type4[就医陪诊]
  publish_type5[技术指导]
  
  publish_type --> publish_type1
  publish_type --> publish_type2
  publish_type --> publish_type3
  publish_type --> publish_type4
  publish_type --> publish_type5
  
  publish_detail1[时间地点]
  publish_detail2[悬赏积分]
  
  publish_detail --> publish_detail1
  publish_detail --> publish_detail2
  
  %% 任务大厅子功能
  hall_filter[任务筛选]
  hall_status[任务状态流转]
  
  service_hall --> hall_filter
  service_hall --> hall_status
  
  hall_status1[待接单]
  hall_status2[进行中]
  hall_status3[待验收]
  hall_status4[已完成]
  
  hall_status --> hall_status1
  hall_status --> hall_status2
  hall_status --> hall_status3
  hall_status --> hall_status4
  
  %% 时间银行子功能
  bank_record[积分记录]
  bank_rank[积分排行]
  
  service_bank --> bank_record
  service_bank --> bank_rank
  
  %% 智慧健康子功能
  health_monitor[健康数据监测]
  health_medicine[用药提醒]
  health_consult[在线咨询]
  
  mobile_health --> health_monitor
  mobile_health --> health_medicine
  mobile_health --> health_consult
  
  %% 健康数据监测子功能
  monitor_input[手动录入]
  monitor_device[智能设备对接]
  monitor_report[健康报告]
  monitor_alert[异常预警]
  
  health_monitor --> monitor_input
  health_monitor --> monitor_device
  health_monitor --> monitor_report
  health_monitor --> monitor_alert
  
  %% 社区生活子功能
  life_activity[活动报名]
  life_circle[邻里圈]
  life_university[老年大学]
  
  mobile_life --> life_activity
  mobile_life --> life_circle
  mobile_life --> life_university
  
  %% 个人中心子功能
  profile_auth[身份认证]
  profile_family[家庭账户]
  profile_order[我的订单/任务]
  profile_setting[设置]
  
  mobile_profile --> profile_auth
  mobile_profile --> profile_family
  mobile_profile --> profile_order
  mobile_profile --> profile_setting
  
  %% 设置子功能
  setting_font[字体大小调节]
  setting_voice[语音播报开关]
  
  profile_setting --> setting_font
  profile_setting --> setting_voice
  
  %% 管理端功能模块
  admin_dashboard[仪表盘]
  admin_user[用户管理]
  admin_task[任务监管]
  admin_activity[活动管理]
  admin_content[内容发布]
  
  admin --> admin_dashboard
  admin --> admin_user
  admin --> admin_task
  admin --> admin_activity
  admin --> admin_content
  
  %% 仪表盘子功能
  dashboard_overview[数据概览]
  dashboard_quick[快捷入口]
  
  admin_dashboard --> dashboard_overview
  admin_dashboard --> dashboard_quick
  
  dashboard_overview1[老人总数]
  dashboard_overview2[活跃人数]
  dashboard_overview3[待处理任务]
  dashboard_overview4[健康预警]
  
  dashboard_overview --> dashboard_overview1
  dashboard_overview --> dashboard_overview2
  dashboard_overview --> dashboard_overview3
  dashboard_overview --> dashboard_overview4
  
  %% 用户管理子功能
  user_elderly[老人档案]
  user_volunteer[志愿者审核]
  user_family[家属绑定]
  
  admin_user --> user_elderly
  admin_user --> user_volunteer
  admin_user --> user_family
  
  %% 任务监管子功能
  task_review[任务审核]
  task_dispute[纠纷处理]
  task_points[积分管理]
  
  admin_task --> task_review
  admin_task --> task_dispute
  admin_task --> task_points
  
  %% 活动管理子功能
  activity_publish[活动发布]
  activity_signup[报名管理]
  activity_review[活动回顾]
  
  admin_activity --> activity_publish
  admin_activity --> activity_signup
  admin_activity --> activity_review
  
  %% 内容发布子功能
  content_notice[公告通知]
  content_banner[轮播图设置]
  content_health[健康资讯]
  
  admin_content --> content_notice
  admin_content --> content_banner
  admin_content --> content_health
```

## 12. 数据库表概要（`yilian_elderly_care`）

### 12.1 核心业务表
- `users`：用户（`role`：elderly/volunteer/family/admin；`status`：pending/active/rejected）
- `tasks`：互助任务（`status`：pending/assigned/in_progress/completed/cancelled）
- `points_log`：积分流水（task_reward/task_payment/mall_exchange/system_grant/donation）
- `activities`：社区活动
- `activity_signups`、`activity_participants`：活动报名/参与
- `health_records`、`health_data`：健康数据（两套结构并存，建议后续统一）
- `products`、`orders`：积分商城与订单
- `notifications`：通知
- `family_elderly_bindings`：家属与老人绑定关系
- `task_disputes`：任务纠纷（移动端发起，管理端处理）
- `announcements`：公告（管理端创建，后续对接移动端首页滚动公告）

### 12.2 实体属性图（矩形实体 / 椭圆属性 / 下划线主键）
说明：实体用矩形，属性用椭圆，主键字段使用下划线。

#### 12.2.1 用户（users）
用户：主要包含用户编号、身份证号、头像、创建时间、积分、居住地址、紧急联系人、紧急联系人电话、更新时间、审核状态、用户名、真实姓名、手机号、密码、角色。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  user[用户]
  user_pk([<u>用户编号</u>])
  user_name([用户名])
  user_pwd([密码])
  user_role([角色])
  user_role1([老人])
  user_role2([志愿者])
  user_role3([家属])
  user_role4([管理员])
  user_phone([手机号])
  user_realname([真实姓名])
  user_idcard([身份证号])
  user_avatar([头像])
  user_points([积分])
  user_address([居住地址])
  user_emergency_contact([紧急联系人])
  user_emergency_phone([紧急联系人电话])
  user_created_at([创建时间])
  user_updated_at([更新时间])
  user_status([审核状态])
  user_status1([待审核])
  user_status2([已激活])
  user_status3([已拒绝])

  user --- user_pk
  user --- user_name
  user --- user_pwd
  user --- user_role
  user_role --- user_role1
  user_role --- user_role2
  user_role --- user_role3
  user_role --- user_role4
  user --- user_phone
  user --- user_realname
  user --- user_idcard
  user --- user_avatar
  user --- user_points
  user --- user_address
  user --- user_emergency_contact
  user --- user_emergency_phone
  user --- user_created_at
  user --- user_updated_at
  user --- user_status
  user_status --- user_status1
  user_status --- user_status2
  user_status --- user_status3
```

#### 12.2.2 任务（tasks）
任务：主要包含任务编号、发布者ID、标题、详情、任务类型、悬赏积分、任务状态、服务地点、预约时间、接单志愿者ID、完成验证码、受益人ID、创建时间、更新时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  task[任务]
  task_pk([<u>任务编号</u>])
  task_publisher([发布者ID])
  task_title([标题])
  task_description([详情])
  task_category([任务类型])
  task_category1([保洁])
  task_category2([做饭])
  task_category3([陪聊陪护])
  task_category4([代买代购])
  task_category5([就医陪诊])
  task_category6([技术指导])
  task_category7([其他])
  task_points_reward([悬赏积分])
  task_status([任务状态])
  task_status1([待接单])
  task_status2([已接单])
  task_status3([进行中])
  task_status4([已完成])
  task_status5([已取消])
  task_location([服务地点])
  task_scheduled_time([预约时间])
  task_volunteer([接单志愿者ID])
  task_completion_code([完成验证码])
  task_beneficiary([受益人ID（代发布）])
  task_created_at([创建时间])
  task_updated_at([更新时间])

  task --- task_pk
  task --- task_publisher
  task --- task_title
  task --- task_description
  task --- task_category
  task_category --- task_category1
  task_category --- task_category2
  task_category --- task_category3
  task_category --- task_category4
  task_category --- task_category5
  task_category --- task_category6
  task_category --- task_category7
  task --- task_points_reward
  task --- task_status
  task_status --- task_status1
  task_status --- task_status2
  task_status --- task_status3
  task_status --- task_status4
  task_status --- task_status5
  task --- task_location
  task --- task_scheduled_time
  task --- task_volunteer
  task --- task_completion_code
  task --- task_beneficiary
  task --- task_created_at
  task --- task_updated_at
```

#### 12.2.3 积分流水（points_log）
积分流水：主要包含流水编号、用户ID、变动积分、变动类型、描述、关联ID、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  points[积分流水]
  points_pk([<u>流水编号</u>])
  points_user([用户ID])
  points_amount([变动积分])
  points_type([变动类型])
  points_type1([任务奖励])
  points_type2([任务扣款])
  points_type3([商城兑换])
  points_type4([系统发放])
  points_type5([捐赠])
  points_description([描述])
  points_related([关联ID])
  points_created_at([创建时间])

  points --- points_pk
  points --- points_user
  points --- points_amount
  points --- points_type
  points_type --- points_type1
  points_type --- points_type2
  points_type --- points_type3
  points_type --- points_type4
  points_type --- points_type5
  points --- points_description
  points --- points_related
  points --- points_created_at
```

#### 12.2.4 社区活动（activities）
社区活动：主要包含活动编号、活动标题、活动详情、活动地点、开始时间、结束时间、最大参与人数、活动海报、组织方、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  activity[社区活动]
  activity_pk([<u>活动编号</u>])
  activity_title([活动标题])
  activity_description([活动详情])
  activity_location([活动地点])
  activity_start([开始时间])
  activity_end([结束时间])
  activity_max([最大参与人数])
  activity_image([活动海报])
  activity_organizer([组织方])
  activity_created_at([创建时间])

  activity --- activity_pk
  activity --- activity_title
  activity --- activity_description
  activity --- activity_location
  activity --- activity_start
  activity --- activity_end
  activity --- activity_max
  activity --- activity_image
  activity --- activity_organizer
  activity --- activity_created_at
```

#### 12.2.5 活动报名（activity_signups）
活动报名：主要包含报名编号、活动ID、用户ID、报名状态、报名时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  signup[活动报名]
  signup_pk([<u>报名编号</u>])
  signup_activity([活动ID])
  signup_user([用户ID])
  signup_status([报名状态])
  signup_status1([已报名])
  signup_status2([已参加])
  signup_status3([已取消])
  signup_time([报名时间])

  signup --- signup_pk
  signup --- signup_activity
  signup --- signup_user
  signup --- signup_status
  signup_status --- signup_status1
  signup_status --- signup_status2
  signup_status --- signup_status3
  signup --- signup_time
```

#### 12.2.6 活动参与（activity_participants）
活动参与：主要包含参与编号、活动ID、用户ID、加入时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  participant[活动参与]
  participant_pk([<u>参与编号</u>])
  participant_activity([活动ID])
  participant_user([用户ID])
  participant_joined([加入时间])

  participant --- participant_pk
  participant --- participant_activity
  participant --- participant_user
  participant --- participant_joined
```

#### 12.2.7 健康档案（health_data）
健康档案：主要包含数据编号、用户ID、收缩压、舒张压、心率、血糖、测量时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  health_data[健康档案]
  health_data_pk([<u>数据编号</u>])
  health_data_user([用户ID])
  health_data_systolic([收缩压])
  health_data_diastolic([舒张压])
  health_data_heart_rate([心率])
  health_data_blood_sugar([血糖])
  health_data_measured([测量时间])

  health_data --- health_data_pk
  health_data --- health_data_user
  health_data --- health_data_systolic
  health_data --- health_data_diastolic
  health_data --- health_data_heart_rate
  health_data --- health_data_blood_sugar
  health_data --- health_data_measured
```

#### 12.2.8 健康记录（health_records）
健康记录：主要包含记录编号、用户ID、收缩压、舒张压、心率、血糖、体温、记录时间、备注、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  health_record[健康记录]
  health_record_pk([<u>记录编号</u>])
  health_record_user([用户ID])
  health_record_systolic([收缩压])
  health_record_diastolic([舒张压])
  health_record_heart_rate([心率])
  health_record_blood_sugar([血糖])
  health_record_temperature([体温])
  health_record_date([记录时间])
  health_record_remark([备注])
  health_record_created([创建时间])

  health_record --- health_record_pk
  health_record --- health_record_user
  health_record --- health_record_systolic
  health_record --- health_record_diastolic
  health_record --- health_record_heart_rate
  health_record --- health_record_blood_sugar
  health_record --- health_record_temperature
  health_record --- health_record_date
  health_record --- health_record_remark
  health_record --- health_record_created
```

#### 12.2.9 商品（products）
商品：主要包含商品编号、商品名称、商品描述、商品图片、兑换积分、库存、商品类型、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  product[商品]
  product_pk([<u>商品编号</u>])
  product_name([商品名称])
  product_description([商品描述])
  product_image([商品图片])
  product_price([兑换积分])
  product_stock([库存])
  product_category([商品类型])
  product_category1([实物])
  product_category2([服务])
  product_created([创建时间])

  product --- product_pk
  product --- product_name
  product --- product_description
  product --- product_image
  product --- product_price
  product --- product_stock
  product --- product_category
  product_category --- product_category1
  product_category --- product_category2
  product --- product_created
```

#### 12.2.10 兑换订单（orders）
兑换订单：主要包含订单编号、用户ID、商品ID、消耗积分、订单状态、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  order[兑换订单]
  order_pk([<u>订单编号</u>])
  order_user([用户ID])
  order_product([商品ID])
  order_points([消耗积分])
  order_status([订单状态])
  order_status1([待处理])
  order_status2([已发货])
  order_status3([已完成])
  order_status4([已取消])
  order_created([创建时间])

  order --- order_pk
  order --- order_user
  order --- order_product
  order --- order_points
  order --- order_status
  order_status --- order_status1
  order_status --- order_status2
  order_status --- order_status3
  order_status --- order_status4
  order --- order_created
```

#### 12.2.11 通知（notifications）
通知：主要包含通知编号、用户ID、通知标题、通知内容、是否已读、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  notice[通知]
  notice_pk([<u>通知编号</u>])
  notice_user([用户ID])
  notice_title([通知标题])
  notice_content([通知内容])
  notice_read([是否已读])
  notice_read1([未读])
  notice_read2([已读])
  notice_created([创建时间])

  notice --- notice_pk
  notice --- notice_user
  notice --- notice_title
  notice --- notice_content
  notice --- notice_read
  notice_read --- notice_read1
  notice_read --- notice_read2
  notice --- notice_created
```

#### 12.2.12 家属绑定（family_elderly_bindings）
家属绑定：主要包含绑定编号、家属ID、老人ID、备注名、绑定状态、创建时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  binding[家属绑定]
  binding_pk([<u>绑定编号</u>])
  binding_family([家属ID])
  binding_elderly([老人ID])
  binding_nickname([备注名])
  binding_status([绑定状态])
  binding_status1([待审核])
  binding_status2([已通过])
  binding_status3([已拒绝])
  binding_created([创建时间])

  binding --- binding_pk
  binding --- binding_family
  binding --- binding_elderly
  binding --- binding_nickname
  binding --- binding_status
  binding_status --- binding_status1
  binding_status --- binding_status2
  binding_status --- binding_status3
  binding --- binding_created
```

#### 12.2.13 任务纠纷（task_disputes）
任务纠纷：主要包含纠纷编号、任务ID、举报人ID、纠纷原因、纠纷描述、证据地址、处理状态、处理结果、管理员ID、创建时间、更新时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  dispute[任务纠纷]
  dispute_pk([<u>纠纷编号</u>])
  dispute_task([任务ID])
  dispute_reporter([举报人ID])
  dispute_reason([纠纷原因])
  dispute_description([纠纷描述])
  dispute_evidence([证据地址])
  dispute_status([处理状态])
  dispute_status1([待处理])
  dispute_status2([已解决])
  dispute_status3([已拒绝])
  dispute_resolution([处理结果])
  dispute_admin([管理员ID])
  dispute_created([创建时间])
  dispute_updated([更新时间])

  dispute --- dispute_pk
  dispute --- dispute_task
  dispute --- dispute_reporter
  dispute --- dispute_reason
  dispute --- dispute_description
  dispute --- dispute_evidence
  dispute --- dispute_status
  dispute_status --- dispute_status1
  dispute_status --- dispute_status2
  dispute_status --- dispute_status3
  dispute --- dispute_resolution
  dispute --- dispute_admin
  dispute --- dispute_created
  dispute --- dispute_updated
```

#### 12.2.14 公告（announcements）
公告：主要包含公告编号、公告标题、公告内容、发布状态、是否置顶、创建时间、更新时间。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  announcement[公告]
  announcement_pk([<u>公告编号</u>])
  announcement_title([公告标题])
  announcement_content([公告内容])
  announcement_status([发布状态])
  announcement_status1([草稿])
  announcement_status2([已发布])
  announcement_pinned([是否置顶])
  announcement_pinned1([否])
  announcement_pinned2([是])
  announcement_created([创建时间])
  announcement_updated([更新时间])

  announcement --- announcement_pk
  announcement --- announcement_title
  announcement --- announcement_content
  announcement --- announcement_status
  announcement_status --- announcement_status1
  announcement_status --- announcement_status2
  announcement --- announcement_pinned
  announcement_pinned --- announcement_pinned1
  announcement_pinned --- announcement_pinned2
  announcement --- announcement_created
  announcement --- announcement_updated
```

### 12.3 概念结构设计图（E-R 图）
说明：由于系统实体较多，以下按“核心业务”“家属绑定”“管理内容”拆成 3 张概念结构图，均采用 Chen 记法，矩形为实体、椭圆为属性、菱形为关系，边上的 1、n、m 表示基数。

#### 12.3.1 核心业务概念结构图
核心业务：主要包含用户、任务、活动、健康记录、商品、订单、通知、积分流水、任务纠纷。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  user[用户]
  user_pk([<u>用户编号</u>])
  user_name([用户名])
  user_role([角色])
  user_phone([手机号])
  user_status([审核状态])

  task[任务]
  task_pk([<u>任务编号</u>])
  task_title([标题])
  task_category([任务类型])
  task_points([悬赏积分])
  task_status([任务状态])
  task_location([服务地点])
  task_time([预约时间])

  activity[活动]
  activity_pk([<u>活动编号</u>])
  activity_title([活动标题])
  activity_place([活动地点])
  activity_start([开始时间])
  activity_end([结束时间])

  health[健康记录]
  health_pk([<u>记录编号</u>])
  health_bp([血压])
  health_hr([心率])
  health_sugar([血糖])
  health_time([记录时间])

  product[商品]
  product_pk([<u>商品编号</u>])
  product_name([商品名称])
  product_points([兑换积分])
  product_stock([库存])

  order[兑换订单]
  order_pk([<u>订单编号</u>])
  order_points([消耗积分])
  order_status([订单状态])
  order_created([创建时间])

  notice[通知]
  notice_pk([<u>通知编号</u>])
  notice_title([通知标题])
  notice_content([通知内容])
  notice_read([是否已读])

  points[积分流水]
  points_pk([<u>流水编号</u>])
  points_amount([变动积分])
  points_type([变动类型])
  points_desc([描述])

  dispute[任务纠纷]
  dispute_pk([<u>纠纷编号</u>])
  dispute_reason([纠纷原因])
  dispute_status([处理状态])
  dispute_result([处理结果])

  publish{发布}
  accept{接单}
  sign{报名}
  sign_time([报名时间])
  record{记录}
  exchange{兑换}
  contain{包含}
  receive{接收}
  generate{生成}
  report{发起}
  relate{关联}

  user --- user_pk
  user --- user_name
  user --- user_role
  user --- user_phone
  user --- user_status
  task --- task_pk
  task --- task_title
  task --- task_category
  task --- task_points
  task --- task_status
  task --- task_location
  task --- task_time
  activity --- activity_pk
  activity --- activity_title
  activity --- activity_place
  activity --- activity_start
  activity --- activity_end
  health --- health_pk
  health --- health_bp
  health --- health_hr
  health --- health_sugar
  health --- health_time
  product --- product_pk
  product --- product_name
  product --- product_points
  product --- product_stock
  order --- order_pk
  order --- order_points
  order --- order_status
  order --- order_created
  notice --- notice_pk
  notice --- notice_title
  notice --- notice_content
  notice --- notice_read
  points --- points_pk
  points --- points_amount
  points --- points_type
  points --- points_desc
  dispute --- dispute_pk
  dispute --- dispute_reason
  dispute --- dispute_status
  dispute --- dispute_result

  user -- "1" --> publish
  publish -- "n" --> task
  user -- "1" --> accept
  accept -- "n" --> task
  user -- "m" --> sign
  sign -- "n" --> activity
  sign --- sign_time
  user -- "1" --> record
  record -- "n" --> health
  user -- "1" --> exchange
  exchange -- "n" --> order
  product -- "1" --> contain
  contain -- "n" --> order
  user -- "1" --> receive
  receive -- "n" --> notice
  user -- "1" --> generate
  generate -- "n" --> points
  user -- "1" --> report
  report -- "n" --> dispute
  task -- "1" --> relate
  relate -- "n" --> dispute
```

#### 12.3.2 家属绑定概念结构图
家属绑定：主要包含家属用户、老人用户及绑定关系。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  familyUser[家属用户]
  family_pk([<u>家属编号</u>])
  family_name([姓名])
  family_phone([手机号])

  elderUser[老人用户]
  elder_pk([<u>老人编号</u>])
  elder_name([姓名])
  elder_phone([手机号])

  bind{绑定}
  bind_nickname([备注名])
  bind_status([绑定状态])
  bind_created([创建时间])

  familyUser --- family_pk
  familyUser --- family_name
  familyUser --- family_phone
  elderUser --- elder_pk
  elderUser --- elder_name
  elderUser --- elder_phone
  bind --- bind_nickname
  bind --- bind_status
  bind --- bind_created

  familyUser -- "m" --> bind
  bind -- "n" --> elderUser
```

#### 12.3.3 管理内容概念结构图
管理内容：主要包含管理员、用户、活动、公告、任务纠纷与积分流水之间的管理关系。
```mermaid
%%{init: {'flowchart': {'htmlLabels': true}} }%%
flowchart TB
  admin[管理员]
  admin_pk([<u>管理员编号</u>])
  admin_name([账号])
  admin_pwd([密码])
  admin_role([角色])

  user[用户]
  user_pk([<u>用户编号</u>])
  user_name([用户名])
  user_status([审核状态])

  activity[活动]
  activity_pk([<u>活动编号</u>])
  activity_title([活动标题])
  activity_place([活动地点])
  activity_start([开始时间])
  activity_end([结束时间])

  noticeBoard[公告]
  notice_pk([<u>公告编号</u>])
  notice_title([公告标题])
  notice_status([发布状态])
  notice_pin([是否置顶])

  task[任务]
  task_pk([<u>任务编号</u>])
  task_title([标题])
  task_status([任务状态])

  dispute[任务纠纷]
  dispute_pk([<u>纠纷编号</u>])
  dispute_reason([纠纷原因])
  dispute_status([处理状态])

  points[积分流水]
  points_pk([<u>流水编号</u>])
  points_amount([变动积分])
  points_type([变动类型])

  audit{审核}
  manageUser{管理}
  manageTask{管理}
  manageActivity{管理}
  publish{发布}
  handle{处理}
  adjust{调整}

  admin --- admin_pk
  admin --- admin_name
  admin --- admin_pwd
  admin --- admin_role
  user --- user_pk
  user --- user_name
  user --- user_status
  activity --- activity_pk
  activity --- activity_title
  activity --- activity_place
  activity --- activity_start
  activity --- activity_end
  noticeBoard --- notice_pk
  noticeBoard --- notice_title
  noticeBoard --- notice_status
  noticeBoard --- notice_pin
  task --- task_pk
  task --- task_title
  task --- task_status
  dispute --- dispute_pk
  dispute --- dispute_reason
  dispute --- dispute_status
  points --- points_pk
  points --- points_amount
  points --- points_type

  admin -- "1" --> audit
  audit -- "n" --> user
  admin -- "1" --> manageUser
  manageUser -- "n" --> user
  admin -- "1" --> manageTask
  manageTask -- "n" --> task
  admin -- "1" --> manageActivity
  manageActivity -- "n" --> activity
  admin -- "1" --> publish
  publish -- "n" --> noticeBoard
  admin -- "1" --> handle
  handle -- "n" --> dispute
  admin -- "1" --> adjust
  adjust -- "n" --> points
```

## 13. 本地运行方式（开发）

### 13.1 MySQL
- 导入 `bs_project/backend/yilian_elderly_care.sql` 初始化数据与表结构
- 默认数据库：`yilian_elderly_care`（MySQL 8.0+）

### 13.2 启动移动端后端（端口 3000）
在 `x:\uniapp_project\bs_project\backend`：
- `npm run dev` 或 `npm run start`

### 13.3 启动管理端后端（端口 3001）
在 `x:\uniapp_project\bs_admin\bs_admin_backer`：
- `node app.js`

### 13.4 启动管理端前端（Vite）
在 `x:\uniapp_project\bs_admin\bs_admin_front`：
- `npm run dev`
  - Vite 默认端口可能自动递增（如 5173/5174/5175）
  - 已配置代理：`/api -> http://localhost:3001`

## 14. 下一步迭代建议（按优先级）
1. 活动运营补全：报名名单查看、导出签到表、活动回顾（图文）
2. 内容中心联动：移动端首页“滚动公告”读取已发布公告；首页轮播图配置
3. 仪表盘数据概览：老人总数、今日活跃、待处理任务/纠纷、异常健康预警等
4. 积分管理：异常积分流水处理、管理员手动调整与记录（可审计）
5. 统一响应结构：移动端与管理端接口返回体规范化（例如统一 `{ data, message, code }`）
6. 统一鉴权与权限：细分管理员权限、接口级权限校验、审计日志

## 15. 指标口径与数据口径（Dashboard）
- 时间范围与时区
  - 统计以数据库服务器所在时区为准，按自然日（00:00–23:59:59）划分。
  - 建议统一使用“系统配置的时区（例如 Asia/Shanghai）”，避免前端/数据库跨时区差异。
- 指标定义
  - 今日活跃数：当天产生过“活跃事件”的去重用户数。当前实现使用 `points_log` 当日去重用户（有积分增减即算活跃）。后续建议口径扩大为：登录、发布/接单/完成任务、报名活动、上报健康数据、产生积分流水等任一行为视为活跃。
  - 待处理任务数：`tasks.status IN ('pending','assigned','in_progress')` 的数量（可按状态细分）。
  - 纠纷待处理数：`task_disputes.status='pending'` 的数量。
  - 健康预警数：当前返回 0（未接入规则）。建议基于 `health_data/health_records` 与阈值规则（如血压≥140/90、低血糖<3.9 mmol/L、心率异常、睡眠质量持续低于阈值）按“最近24小时首次预警去重”口径计算，按严重程度分级（红/橙/黄）。
- 趋势数据
  - 新增用户：`users.created_at` 按日计数。
  - 新增任务：`tasks.created_at` 按日计数。
  - 纠纷：`task_disputes.created_at` 按日计数。
  - 积分收支：`points_log` 按日聚合（正数=收入，负数=支出绝对值）。
- 呈现规则
  - 横轴日期优先显示 `MM-DD`，窄屏旋转 45°；图例与网格增加留白避免裁切。
  - 饼图类别较多时，关闭扇区外侧标签，改用底部滚动图例展示分类。

## 16. 权限模型与角色矩阵
- 角色：`admin`（管理员）、`elderly`（老人）、`volunteer`（志愿者）、`family`（家属）
- 鉴权：JWT（`Authorization: Bearer <token>`），管理端接口均需管理员 JWT。
- 能力边界（示例）：
  - 管理端（admin）：用户管理、审核、任务监管、纠纷处理、活动与内容发布、积分调整、公告管理。
  - 老人（elderly）：发布任务、查看/撤销未接单任务、完成后发起纠纷、查看活动与公告、健康数据查看/上报（后续）。
  - 志愿者（volunteer）：接单与打卡、提交完成、查看活动、参与时间银行。
  - 家属（family）：绑定老人、代发需求、查看健康预警与通知。
- 最小权限原则：接口在后端按角色校验（例如仅 admin 可访问 `/api/admin/**`）。

## 17. API 响应规范与错误码（建议）
- 响应体统一为：`{ code, message, data }`
  - `code=0` 表示成功，`message` 可为空，`data` 为业务数据。
  - 错误示例：`{ code: 4001, message: 'Unauthorized', data: null }`
- 错误码建议区间
  - 0：成功
  - 400x：鉴权与权限（未登录/Token 失效/无权限）
  - 404x：资源不存在
  - 422x：参数不合法/业务校验失败
  - 500x：服务器错误
  - 10xxx：用户领域；20xxx：任务领域；30xxx：活动领域；40xxx：内容领域；50xxx：健康领域
- 分页约定：`page`（从1开始）、`limit`、`total`、`totalPages`

## 18. 安全策略与合规
- 认证与会话
  - 管理端：JWT 存储在 `localStorage`，401 时清除并跳转登录；建议后续支持刷新令牌与主动失效。
  - JWT 秘钥 `JWT_SECRET` 使用环境变量管理，定期轮换；生产环境不得使用默认值。
- 密码与敏感数据
  - 账户密码使用 `bcrypt` 加盐哈希存储；禁止明文日志；接口不得回传密码字段。
- 输入与接口安全
  - 使用参数化查询防 SQL 注入；上传文件需校验类型与大小；所有写操作需权限校验与审计。
- 访问控制与速率限制（建议）
  - 管理端登录与敏感接口应加简易限流与登录失败次数限制；管理端后台建议仅内网或 VPN 访问。
- 数据隐私
  - 健康与身份证类敏感信息仅对授权角色可见；日志中敏感字段打码。

## 19. 审计日志与可追溯（建议）
- 核心行为记录
  - 管理员操作：用户创建/角色变更/删除、审核通过/拒绝、活动与公告的增删改、积分调整。
  - 任务流水：状态变更（含操作者与时间）、取消指派、纠纷处理决定与理由。
  - 积分流水：全部通过 `points_log` 记录，描述包含来源与说明。
- 审计字段：`operator_id`、`operator_role`、`action`、`resource_type`、`resource_id`、`before`/`after` 摘要、`created_at`。

## 20. 数据库枚举与数据字典
- `users.role`：`elderly` | `volunteer` | `family` | `admin`
- `users.status`：`pending` | `active` | `rejected`
- `tasks.status`：`pending` | `assigned` | `in_progress` | `completed` | `cancelled`
- `points_log.type`：`task_reward` | `task_payment` | `mall_exchange` | `system_grant` | `donation`
- `task_disputes.status`：`pending` | `resolved` | `rejected`
- `announcements.status`：`draft` | `published`

## 21. 运维部署与环境
- Node 环境：建议 Node.js 18+，设置 `TZ=Asia/Shanghai`
- 环境变量（示例）
  - `PORT=3001`
  - `DB_HOST=localhost`、`DB_PORT=3306`、`DB_USER=root`、`DB_PASSWORD=***`、`DB_NAME=yilian_elderly_care`
  - `JWT_SECRET=<强随机值>`
- 进程与日志
  - 建议使用 `pm2` 或容器化部署（Docker）；统一日志目录，区分访问日志与错误日志。
- 备份与迁移
  - 数据库定期全量备份；结构变更采用迁移脚本（例如 Flyway/自研 migrations）。

## 22. 测试策略
- 接口测试：认证、分页、筛选、错误路径（401/403/404/422/500）
- 任务流转用例：发布 → 接单 → 进行中 → 完成 → 发起纠纷 → 管理端处理（含取消/回退/强制完成）
- 积分用例：发布扣减、完成奖励、取消回滚、管理员调整（正/负）、异常值拦截
- 审核用例：`pending → active/rejected`，被拒绝账户登录拦截
- 仪表盘用例：有无数据、窄屏适配、趋势计算边界（跨月/跨年）

## 23. 性能与优化建议
- 索引：`users(role,status,created_at)`、`tasks(status,created_at,publisher_id,volunteer_id)`、`points_log(user_id,created_at,type)`、`task_disputes(status,created_at)`、`activities(start_time)`
- 慢查询：分页大表时优先使用覆盖索引与条件下推；避免 `SELECT *`；必要时采用游标或时间分片。
- 缓存：热点公告与活动可短期缓存；统计类接口可在分钟级做缓存层，避免高并发重复计算。

## 24. 风险与合规提示
- 健康数据为敏感信息，须符合本地数据保护法规；对外提供数据前需要脱敏与授权。
- 积分具有“价值属性”，需防作弊、防刷，关键操作（转移/调整）必须审计并可追溯。
