# 06 · 分析同步

## 触发条件

用户在三位一体分析完成后说出以下任一关键词：
- "同步"
- "保存分析"
- "写入记录"

## 执行步骤

### 1. 收集当前分析数据

从本次对话中提取最近一次三位一体分析的完整结果，构造如下 JSON：

```json
{
  "stock_code": "601899",
  "stock_name": "紫金矿业",
  "analysis_date": "2026-05-28",
  "price_at_analysis": 31.62,
  "timeframe": {
    "daily": {
      "state": "弱",
      "dif": -0.7861,
      "dea": -0.7066,
      "macd_hist": -0.159,
      "cross_signal": "无",
      "state_detail": "DIF和DEA均在零轴下方"
    },
    "60min": {
      "state": null,
      "note": "数据源受限未获取"
    }
  },
  "moving_average": {
    "ma55": 33.71,
    "ma233": 29.40,
    "price_vs_ma55": "下方压制",
    "price_vs_ma233": "上方支撑",
    "ma_arrangement": "多头排列",
    "breakthrough_type": "A类典型跌破"
  },
  "structure": {
    "divergence": "绿柱面积缩小，疑似底背离酝酿中",
    "recent_crosses": [
      {"date": "2026-05-15", "type": "死叉", "dif": -0.265, "dea": -0.132}
    ]
  },
  "conclusion": {
    "operation": "观望",
    "certainty": "中低",
    "resonance": "未共振",
    "key_levels": {"support": 29.40, "resistance": 33.71},
    "summary": "日线弱势，等待金叉确认中偏强后再关注"
  },
  "tags": [],
  "prediction": null,
  "verification": null
}
```

### 2. 写入 JSON 文件（备份）

```bash
mkdir -p ~/makelife/trinity-analysis/data/records
```

将 JSON 写入 `~/makelife/trinity-analysis/data/records/{date}_{stock_code}.json`

### 3. 调用同步 API

```bash
curl -X POST http://localhost:3000/api/sync \
  -H "Content-Type: application/json" \
  -d @~/makelife/trinity-analysis/data/records/{date}_{stock_code}.json
```

### 4. 确认结果

API 返回 `{"success": true, "id": "...", "message": "分析记录已同步"}` 即为成功。

向用户确认：
> 已同步到复盘系统。记录ID: {id}，可在 http://localhost:3000/records/{id} 查看详情。

## 注意事项

- 确保 dev server 正在运行（`cd ~/makelife/trinity-analysis && npm run dev`）
- 如果 API 调用失败，提示用户启动 dev server
- 60分钟数据如果无法获取，state 设为 null 并在 note 中说明原因
- analysis_date 使用分析当天的日期，格式 YYYY-MM-DD
- price_at_analysis 使用分析时的最新收盘价或实时价
