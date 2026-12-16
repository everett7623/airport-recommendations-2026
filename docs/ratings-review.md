# 机场推荐星级复核

> 复核日期：2026-12-16。推荐度与证据可信度分别展示。本轮对照 VPSKnow 2026-12-15 已合并到 main 的风险分区，把暂停推荐区下调为 1 星；没有新增节点实测，也不把观察记录写成已确认跑路。SsrDog 上游明确维持观察中、不升暂停推荐，仍为 2 星。

星级评估适用场景、已有性能样本、价格与服务风险；证据可信度评估来源独立性、时效性和覆盖范围。资料不足标为待评，不等同于服务质量差。四星表示值得优先短期对比，不能解读为所有节点长期稳定。

1 星：暂停推荐；2 星：实质体验限制或争议待核；3 星：场景候选或短期观察；4 星：有样本或使用记录支持的较优候选；5 星：需近期多日、多网络及售后证据，本轮不授予。

证据高：近期独立多来源连续实测及售后记录齐全；证据中：有可复核样本或使用记录，但范围、时效或独立性不完整；证据低：仅产品资料、待核投诉或入口探针。本轮没有证据高的条目。

资料检索覆盖 VPSKnow、GitHub 用户反馈、外部使用记录和公开探针，不宣称穷尽全网。投诉不能单独认定跑路，官网探针不代表节点可用性；转载及推广榜单不自动加分，无 AFF 不加分。

评分保存在 data/ratings.json，日常同步不覆盖；新机场显示待评，维护状态最多两星。评分日期与上游数据版本分开显示。

| 机场 | 推荐度 | 证据可信度 | 状态 | 判断依据 | 来源 |
|---|---|---|---|---|---|
| 69云 | 待评 | 低 | 待评 | 地区与套餐资料可供初筛，缺近期连续节点测试与售后证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 超级飞鱼 | 3/5 | 中 | 短期候选 | 已有节点样本；仍需长期稳定性和出口环境复查。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 二猫云 | 2/5 | 低 | 争议待核 | 存在节点超时反馈，缺后续恢复证据。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/8) |
| 飞猫云 | 1/5 | 低 | 暂停推荐 | 2026-12-15 移入暂停推荐区：充值不到账为单源反馈、尚未独立核实。暂停新购与续费，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/18) |
| 光年梯 | 1/5 | 低 | 暂停推荐 | 2026-12-15 同簇连带观察：入口与客服正常、暂无投诉。仍暂停新购与续费，不作跑路定性。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 光速云 | 1/5 | 中 | 暂停推荐 | 2026-12-15 高危观察：复测大面积超时且面板仍在售，已撤出分类推荐。收款未坐实，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/16) |
| 环球梯 | 1/5 | 中 | 暂停推荐 | 2026-12-15 六个面板前端正常，但公开 API 返回 502，与闪电鼠疑同源故障。未满 72 小时不判跑路，暂停新购与续费。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 寰宇云 | 2/5 | 中 | 运营待核 | 更换运营方后旧口碑不能直接沿用。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/2) |
| 极连云 | 2/5 | 低 | 争议待核 | 客户端限制和售后争议需核实，缺近期独立性能证据。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/6) |
| 极速Cloud | 3/5 | 中 | 短期候选 | 有节点实测，失败节点和出口环境限制仍需复查。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 锦云 | 2/5 | 低 | 争议待核 | 首轮记录与后续不稳定投诉冲突，需重新测试。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/20) |
| 九云 | 2/5 | 中 | 体验受限 | 视频及流媒体样本存在限制，仅作为小额备用候选。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 可信云 | 1/5 | 中 | 暂停推荐 | 上游记录全节点超时，未见足以恢复推荐的复核。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 肯の机 | 待评 | 低 | 待评 | 协议和套餐已描述，但缺当前AI及流媒体实测。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 快狸 | 1/5 | 低 | 暂停推荐 | 2026-12-15 同簇连带观察：旧面板域返回 521，官网监测正常，更像入口轮换。暂停新购与续费，不作跑路定性。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 鲤云 | 4/5 | 中 | 短期候选 | 有节点测试，仍缺多日晚高峰和售后证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 灵猫网络 | 1/5 | 低 | 暂停推荐 | 2026-12-15 同簇连带观察：面板与公开 API 正常、暂无投诉。仍暂停新购与续费，不作跑路定性。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 榴莲云 | 1/5 | 中 | 暂停推荐 | 2026-12-15 商家公告后台升级并暂停服务，预计约 48 小时恢复。暂停新购与续费；超期无恢复再升级，当前不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 龙猫云 | 1/5 | 低 | 暂停推荐 | 2026-12-15 上游静默移出推荐目录，未写入已确认下架名单。不再推荐，也不据此认定跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 喵喵网络 | 3/5 | 中 | 备用候选 | 已核对一次性流量产品，节点及出口风险需持续跟踪。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 秒秒云 | 待评 | 低 | 待评 | 价格和协议信息可参考，缺可复核连续性能记录。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 魔戒 | 2/5 | 低 | 可用待核 | 按量定位适合备用，但公开状态探针异常需人工验证。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://jichang.gg/rankings/all) |
| 拼好连 | 3/5 | 中 | 短期候选 | 已有测试与接入资料，试用下线且部分节点失败。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/9) |
| 轻语机场 | 4/5 | 中 | 短期候选 | 有首轮测试和套餐资料，长期稳定性仍未建立。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 全球云 | 1/5 | 中 | 暂停推荐 | 2026-12-13 专用客户端 API 全部主机不可用，官网入口仅剩线路检测页，已撤出分类推荐。不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/3) |
| 山水云 | 3/5 | 中 | 短期候选 | 有近期样本，但部分地区节点表现不一致。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 闪电鼠 | 1/5 | 中 | 暂停推荐 | 2026-12-15 公开接口异常，与环球梯疑同源故障。单源未充分核实且未满 72 小时，不判跑路，暂停新购与续费。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 神行加速 | 1/5 | 低 | 暂停推荐 | 2026-12-15 同簇连带观察：面板与短链仍正常，暂未见跑路实据。仍暂停新购与续费。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 瞬云 | 待评 | 低 | 待评 | 线路和解锁目前主要为产品说明，缺连续实测。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 速界 | 2/5 | 中 | 线路差异 | 不同运营商样本差异较大，不能作为通用高分推荐。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 网际快车 | 4/5 | 中 | 备用候选 | 试用与按量定位明确，但全线和长期解锁证据不充分。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 微风网络 | 1/5 | 中 | 暂停推荐 | 2026-12-15 维持高危观察：旧入口无解析、订阅关闭，多位用户反馈全超时。暂停新购与续费，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 唯兔云 | 1/5 | 低 | 暂停推荐 | 2026-12-15 多条不可用与不退费投诉，但面板监测仍正常。维持暂缓观察，暂停新购与续费，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 无忧链接 | 1/5 | 中 | 暂停推荐 | 2026-12-15 高危观察：原入口已断，公开反馈自 11-28 起全节点超时，首月展示期满未恢复。收款状态未核实，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 新华云 | 待评 | 低 | 待评 | 低价和节点宣传缺当前连续测试支持；无AFF不加分。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 星岛梦 | 2/5 | 中 | 体验受限 | 已有复测但性能表现偏弱，不作为主力高分推荐。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 熊猫cloud | 4/5 | 中 | 短期候选 | 有节点测试与套餐复核，品牌变更及长期表现需跟踪。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 一翻云 | 2/5 | 低 | 争议待核 | 不可用和客服反馈缺后续解决证据。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/19) |
| 影子 | 2/5 | 中 | 节点差异 | 首轮不同节点结果差异较大，缺连续稳定性证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 宇宙云 | 1/5 | 中 | 暂停推荐 | 2026-12-15 维持高危观察：多用户全超时与退款失联，跳转面板仍在售。未定性为已确认跑路，暂停新购与续费。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/5)、[来源3](https://github.com/everett7623/airport-recommendations-2026/issues/21) |
| AmyTelecom | 2/5 | 低 | 可用待核 | 接入方式已核对，仍缺近期连续性能记录；历史社区异常不等于当前停服。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://linux.do/t/topic/2221355) |
| ANDY CLOUD | 4/5 | 中 | 短期候选 | 有近期节点样本，低价不抵消持续稳定性证据缺口。 | [来源1](https://vpsknow.com/airport-recommendations) |
| Bitz Net | 待评 | 低 | 待评 | 试用入口及公开探针可参考，缺独立节点性能样本。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://jichang.gg/rankings/all) |
| Bywave | 2/5 | 中 | 风险观察 | 历史断线和售后争议未被连续恢复证据充分覆盖。 | [来源1](https://vpsknow.com/airport-recommendations) |
| COCODUCK VPN | 4/5 | 中 | 短期候选 | 首轮测试提供参考，仍缺长期稳定性和售后证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| 边缘节点 | 1/5 | 低 | 暂停推荐 | 2026-12-15 频发全失效为单源反馈，尚未独立核实。暂停新购与续费，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| Fastlink | 3/5 | 中 | 恢复观察 | 近期复测提供恢复线索，但历史投诉需持续复查。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/12)、[来源3](https://github.com/everett7623/airport-recommendations-2026/issues/15) |
| FlowerCloud | 待评 | 低 | 待评 | 历史知名度不能替代当前节点及售后证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| Gatern | 待评 | 低 | 待评 | 订阅与一年期套餐已核对，缺独立连续性能记录。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://jichang.gg/rankings/all) |
| ImmTelecom | 4/5 | 中 | 短期候选 | 有节点样本，社区历史故障与当前稳定性仍需复查。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://linux.do/t/topic/2221355) |
| Kuromis | 待评 | 低 | 待评 | 高价及无AFF分类均不构成服务性能证据。 | [来源1](https://vpsknow.com/airport-recommendations) |
| M78光之国 | 3/5 | 中 | 备用候选 | 有初步测试，部分节点异常和出口环境限制需注意。 | [来源1](https://vpsknow.com/airport-recommendations) |
| MESL | 4/5 | 中 | 升级待核 | 有样本及外部使用记录；升级兼容性与历史故障降低推荐确定性。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/xiaoming2028/MESL)、[来源3](https://linux.do/t/topic/2495546) |
| Nexitally | 待评 | 低 | 待评 | 官方接入资料明确，但本次缺近期可审计连续测试。 | [来源1](https://vpsknow.com/airport-recommendations) |
| Nice加速专线机场 | 2/5 | 低 | 争议待核 | 节点测试与封号工单投诉需分别核查，暂不高分。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/25) |
| SKYLUMO | 1/5 | 中 | 暂停推荐 | 上游记录售后失联，另有用户节点异常投诉。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/everett7623/airport-recommendations-2026/issues/7) |
| SsrDog | 2/5 | 中 | 观察中 | 2026-12-15 多个独立反馈有节点全红与客服争议。上游维持观察中并保留官网，明确不升为暂停推荐；未做账号内实测，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| TAG | 4/5 | 中 | 优先短测 | 站内样本与外部长期使用记录相互补充；倍率和全线表现仍需自行验证。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/xiaoming2028/PAC) |
| TNTCloud | 1/5 | 中 | 暂停推荐 | 节点不稳与客服失联记录仍在，继续留在风险尾部。仅建议小额短周期验证，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| U1S1 | 1/5 | 低 | 暂停推荐 | 2026-12-15 旧面板域失效，现行官网监测仍正常，另有未核实的客户端单源反馈。暂停新购与续费，不定性为跑路。 | [来源1](https://vpsknow.com/airport-recommendations) |
| ViKing Links | 2/5 | 低 | 可用待核 | 公开入口探针异常，仅作为待核线索而非全节点停服结论。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://jichang.gg/rankings/all) |
| WgetCloud | 4/5 | 中 | 主力候选 | 外部长期使用记录有参考价值，但缺本次同环境连续测试。 | [来源1](https://vpsknow.com/airport-recommendations)、[来源2](https://github.com/xiaoming2028/PAC) |
| YToo | 待评 | 低 | 待评 | 地区覆盖和历史资料不足以支持当前高星推荐。 | [来源1](https://vpsknow.com/airport-recommendations) |
