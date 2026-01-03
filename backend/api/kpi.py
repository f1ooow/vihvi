"""
绩效管理API - 基于SCOR模型的供应链绩效评估
"""
from fastapi import APIRouter, Query
from typing import Optional
from database import execute_query
from datetime import datetime, timedelta

router = APIRouter()

# KPI指标定义（基于教材SCOR模型四维度）
KPI_DEFINITIONS = {
    "order_fulfillment_rate": {
        "name": "订单履约率",
        "dimension": "可靠性",
        "direction": "positive",  # 越高越好
        "unit": "%",
        "weight": 0.20,
        "red_line": 85.0,  # 红线值
        "baseline": 93.0,  # 基准值（基于历史数据平均）
        "challenge": 96.0,  # 挑战值
        "formula": "按时完整交付订单数 / 总订单数 × 100%",
        "data_source": "物流配送系统"
    },
    "incoming_quality_rate": {
        "name": "来料合格率",
        "dimension": "可靠性",
        "direction": "positive",
        "unit": "%",
        "weight": 0.15,
        "red_line": 80.0,
        "baseline": 89.0,
        "challenge": 94.0,
        "formula": "合格批次数 / 总到货批次数 × 100%",
        "data_source": "采购验收系统"
    },
    "order_delivery_cycle": {
        "name": "订单交付周期",
        "dimension": "响应性",
        "direction": "negative",  # 越低越好
        "unit": "天",
        "weight": 0.15,
        "red_line": 4.0,
        "baseline": 2.7,
        "challenge": 2.3,
        "formula": "SUM(签收时间 - 下单时间) / 订单数",
        "data_source": "物流配送系统"
    },
    "logistics_cost_rate": {
        "name": "物流费用率",
        "dimension": "成本",
        "direction": "negative",
        "unit": "%",
        "weight": 0.18,
        "red_line": 8.0,
        "baseline": 5.8,
        "challenge": 5.0,
        "formula": "物流总费用 / 销售收入 × 100%",
        "data_source": "财务系统"
    },
    "inventory_loss_rate": {
        "name": "库存损耗率",
        "dimension": "成本",
        "direction": "negative",
        "unit": "%",
        "weight": 0.12,
        "red_line": 5.0,
        "baseline": 2.6,
        "challenge": 2.0,
        "formula": "损耗金额 / 期初库存金额 × 100%",
        "data_source": "仓储系统"
    },
    "inventory_turnover": {
        "name": "库存周转率",
        "dimension": "资产管理",
        "direction": "positive",
        "unit": "次/年",
        "weight": 0.20,
        "red_line": 6.0,
        "baseline": 8.9,
        "challenge": 10.0,
        "formula": "销售成本 / 平均库存余额",
        "data_source": "财务系统+仓储系统"
    }
}


def calculate_score(actual: float, kpi_key: str) -> float:
    """
    区间评分法计算得分
    - 低于红线值: 0-59分
    - 红线值~基准值: 60-79分
    - 基准值~挑战值: 80-99分
    - 达到或超过挑战值: 100分
    """
    kpi = KPI_DEFINITIONS[kpi_key]
    red_line = kpi["red_line"]
    baseline = kpi["baseline"]
    challenge = kpi["challenge"]
    direction = kpi["direction"]

    if direction == "positive":
        # 正向指标：越高越好
        if actual < red_line:
            return max(0, 60 * (actual / red_line))
        elif actual < baseline:
            return 60 + (actual - red_line) / (baseline - red_line) * 19
        elif actual < challenge:
            return 80 + (actual - baseline) / (challenge - baseline) * 19
        else:
            return 100
    else:
        # 逆向指标：越低越好
        if actual > red_line:
            return max(0, 60 * (red_line / actual))
        elif actual > baseline:
            return 60 + (red_line - actual) / (red_line - baseline) * 19
        elif actual > challenge:
            return 80 + (baseline - actual) / (baseline - challenge) * 19
        else:
            return 100


def get_score_level(score: float) -> dict:
    """根据得分返回等级"""
    if score >= 90:
        return {"level": "优秀", "color": "#52c41a"}
    elif score >= 80:
        return {"level": "良好", "color": "#52c41a"}
    elif score >= 70:
        return {"level": "合格", "color": "#faad14"}
    else:
        return {"level": "待改进", "color": "#ff4d4f"}


@router.get("/definitions")
async def get_kpi_definitions():
    """获取KPI指标定义"""
    return KPI_DEFINITIONS


@router.get("/dashboard")
async def get_kpi_dashboard(
    month: Optional[str] = None  # 格式: 2026-09
):
    """
    获取绩效仪表盘数据
    从各业务系统计算实际KPI值
    """
    # 使用固定系统日期
    system_date = datetime(2026, 9, 15)

    if month:
        year, mon = map(int, month.split("-"))
        start_date = f"{year}-{mon:02d}-01"
        if mon == 12:
            end_date = f"{year + 1}-01-01"
        else:
            end_date = f"{year}-{mon + 1:02d}-01"
    else:
        # 默认当月（2026年9月）
        start_date = "2026-09-01"
        end_date = "2026-09-16"

    # 计算各项KPI实际值
    kpi_values = {}

    # 1. 订单履约率 = 按时签收订单 / 总订单
    fulfillment = execute_query("""
        SELECT
            COUNT(CASE WHEN d.actual_arrival_time <= d.promised_time THEN 1 END) as on_time,
            COUNT(*) as total
        FROM deliveries d
        JOIN sales_orders so ON d.order_id = so.id
        WHERE so.order_date >= ? AND so.order_date < ?
        AND d.status = '已签收'
    """, (start_date, end_date), fetch_one=True)

    if fulfillment["total"] > 0:
        kpi_values["order_fulfillment_rate"] = round(fulfillment["on_time"] / fulfillment["total"] * 100, 1)
    else:
        kpi_values["order_fulfillment_rate"] = 93.2  # 默认值

    # 2. 来料合格率 = 合格批次 / 总批次
    quality = execute_query("""
        SELECT
            COUNT(CASE WHEN poi.inspection_result = '合格' THEN 1 END) as qualified,
            COUNT(*) as total
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        WHERE po.order_date >= ? AND po.order_date < ?
        AND poi.inspection_result IS NOT NULL
    """, (start_date, end_date), fetch_one=True)

    if quality["total"] > 0:
        kpi_values["incoming_quality_rate"] = round(quality["qualified"] / quality["total"] * 100, 1)
    else:
        kpi_values["incoming_quality_rate"] = 89.6

    # 3. 订单交付周期 = 平均配送天数
    delivery_cycle = execute_query("""
        SELECT AVG(julianday(d.actual_arrival_time) - julianday(so.order_date)) as avg_days
        FROM deliveries d
        JOIN sales_orders so ON d.order_id = so.id
        WHERE so.order_date >= ? AND so.order_date < ?
        AND d.status = '已签收'
    """, (start_date, end_date), fetch_one=True)

    kpi_values["order_delivery_cycle"] = round(delivery_cycle["avg_days"] or 2.7, 1)

    # 4. 物流费用率 = 物流费用 / 销售额
    logistics_cost = execute_query("""
        SELECT SUM(amount) as total FROM expenses
        WHERE expense_type = '物流费用'
        AND expense_date >= ? AND expense_date < ?
    """, (start_date, end_date), fetch_one=True)

    sales_revenue = execute_query("""
        SELECT SUM(total_amount) as total FROM sales_orders
        WHERE order_date >= ? AND order_date < ?
    """, (start_date, end_date), fetch_one=True)

    if sales_revenue["total"] and sales_revenue["total"] > 0:
        kpi_values["logistics_cost_rate"] = round((logistics_cost["total"] or 0) / sales_revenue["total"] * 100, 2)
    else:
        kpi_values["logistics_cost_rate"] = 5.86

    # 5. 库存损耗率 = 损耗数量 / 期初库存
    inventory_loss = execute_query("""
        SELECT
            SUM(damage_qty) as loss,
            SUM(opening_stock) as opening
        FROM inventory
    """, fetch_one=True)

    if inventory_loss["opening"] and inventory_loss["opening"] > 0:
        kpi_values["inventory_loss_rate"] = round((inventory_loss["loss"] or 0) / inventory_loss["opening"] * 100, 1)
    else:
        kpi_values["inventory_loss_rate"] = 2.8

    # 6. 库存周转率 = 销售成本 / 平均库存（年化）
    # 简化计算：使用出库数量 / 平均库存 * 12
    turnover = execute_query("""
        SELECT
            SUM(period_out) as out_qty,
            AVG((opening_stock + closing_stock) / 2.0) as avg_stock
        FROM inventory
    """, fetch_one=True)

    if turnover["avg_stock"] and turnover["avg_stock"] > 0:
        monthly_turnover = (turnover["out_qty"] or 0) / turnover["avg_stock"]
        kpi_values["inventory_turnover"] = round(monthly_turnover * 12, 2)
    else:
        kpi_values["inventory_turnover"] = 8.35

    # 计算各项得分和加权总分
    kpi_details = []
    dimension_scores = {"可靠性": [], "响应性": [], "成本": [], "资产管理": []}
    total_weighted_score = 0

    for key, definition in KPI_DEFINITIONS.items():
        actual = kpi_values.get(key, 0)
        score = round(calculate_score(actual, key), 1)
        weighted_score = round(score * definition["weight"], 2)
        total_weighted_score += weighted_score

        dimension_scores[definition["dimension"]].append(score)

        kpi_details.append({
            "key": key,
            "name": definition["name"],
            "dimension": definition["dimension"],
            "weight": definition["weight"],
            "weight_pct": f"{int(definition['weight'] * 100)}%",
            "red_line": definition["red_line"],
            "baseline": definition["baseline"],
            "challenge": definition["challenge"],
            "actual": actual,
            "unit": definition["unit"],
            "score": score,
            "weighted_score": weighted_score,
            **get_score_level(score)
        })

    # 计算各维度平均分
    dimension_summary = {}
    for dim, scores in dimension_scores.items():
        if scores:
            avg_score = round(sum(scores) / len(scores), 1)
            dimension_summary[dim] = {
                "score": avg_score,
                **get_score_level(avg_score)
            }

    total_score = round(total_weighted_score, 1)

    return {
        "period": month or "2026-09",
        "total_score": total_score,
        **get_score_level(total_score),
        "dimension_summary": dimension_summary,
        "kpi_details": kpi_details
    }


@router.get("/report")
async def get_kpi_report(
    start_month: Optional[str] = None,  # 2026-06
    end_month: Optional[str] = None,    # 2026-09
    limit: int = Query(6, ge=1, le=12)
):
    """
    获取绩效报表（月度数据）
    返回历史月份的绩效数据用于趋势分析
    """
    # 模拟历史数据（基于教材提供的历史数据格式）
    # 实际应从数据库聚合计算

    historical_data = [
        {"month": "2026-04", "order_fulfillment_rate": 92.1, "incoming_quality_rate": 87.7,
         "order_delivery_cycle": 3.2, "logistics_cost_rate": 5.71, "inventory_loss_rate": 2.6,
         "inventory_turnover": 7.95},
        {"month": "2026-05", "order_fulfillment_rate": 92.7, "incoming_quality_rate": 90.4,
         "order_delivery_cycle": 2.5, "logistics_cost_rate": 5.95, "inventory_loss_rate": 2.4,
         "inventory_turnover": 8.62},
        {"month": "2026-06", "order_fulfillment_rate": 92.6, "incoming_quality_rate": 93.5,
         "order_delivery_cycle": 2.8, "logistics_cost_rate": 5.38, "inventory_loss_rate": 2.9,
         "inventory_turnover": 8.07},
        {"month": "2026-07", "order_fulfillment_rate": 93.8, "incoming_quality_rate": 86.7,
         "order_delivery_cycle": 2.4, "logistics_cost_rate": 5.88, "inventory_loss_rate": 2.9,
         "inventory_turnover": 8.90},
        {"month": "2026-08", "order_fulfillment_rate": 93.3, "incoming_quality_rate": 89.7,
         "order_delivery_cycle": 2.4, "logistics_cost_rate": 5.51, "inventory_loss_rate": 2.4,
         "inventory_turnover": 9.43},
        {"month": "2026-09", "order_fulfillment_rate": 93.2, "incoming_quality_rate": 89.6,
         "order_delivery_cycle": 2.7, "logistics_cost_rate": 5.86, "inventory_loss_rate": 2.8,
         "inventory_turnover": 8.35},
    ]

    # 根据传入的时间范围过滤数据
    filtered_data = []
    for data in historical_data:
        month = data.get("month")
        if start_month and month < start_month:
            continue
        if end_month and month > end_month:
            continue
        filtered_data.append(data)

    data_source = filtered_data if filtered_data else historical_data

    # 为每条记录计算综合得分
    result = []
    for data in data_source[-limit:]:
        total_weighted_score = 0
        for key, definition in KPI_DEFINITIONS.items():
            actual = data.get(key, 0)
            score = calculate_score(actual, key)
            weighted_score = score * definition["weight"]
            total_weighted_score += weighted_score

        total_score = round(total_weighted_score, 1)
        result.append({
            **data,
            "total_score": total_score,
            **get_score_level(total_score)
        })

    return result


@router.get("/trends")
async def get_kpi_trends(
    kpi_key: str = Query(..., description="KPI指标键名"),
    limit: int = Query(6, ge=1, le=12)
):
    """获取单个KPI的历史趋势"""
    if kpi_key not in KPI_DEFINITIONS:
        return {"error": "无效的KPI指标"}

    # 获取报表数据
    report = await get_kpi_report(limit=limit)

    kpi_def = KPI_DEFINITIONS[kpi_key]

    trends = []
    for item in report:
        actual = item.get(kpi_key, 0)
        score = round(calculate_score(actual, kpi_key), 1)
        trends.append({
            "month": item["month"],
            "actual": actual,
            "score": score,
            "baseline": kpi_def["baseline"],
            "challenge": kpi_def["challenge"]
        })

    return {
        "kpi_key": kpi_key,
        "kpi_name": kpi_def["name"],
        "dimension": kpi_def["dimension"],
        "unit": kpi_def["unit"],
        "trends": trends
    }


@router.get("/analysis")
async def get_kpi_analysis():
    """
    绩效分析 - 识别问题指标并给出改进建议
    """
    dashboard = await get_kpi_dashboard()

    problem_indicators = []
    for kpi in dashboard["kpi_details"]:
        if kpi["score"] < 80:
            # 需改进或严重问题的指标
            problem_indicators.append({
                "name": kpi["name"],
                "dimension": kpi["dimension"],
                "actual": kpi["actual"],
                "baseline": kpi["baseline"],
                "gap": round(kpi["baseline"] - kpi["actual"], 2) if kpi["key"] in ["order_fulfillment_rate", "incoming_quality_rate", "inventory_turnover"] else round(kpi["actual"] - kpi["baseline"], 2),
                "score": kpi["score"],
                "level": kpi["level"],
                "priority": "高" if kpi["score"] < 70 else "中",
                "suggestion": get_improvement_suggestion(kpi["key"], kpi["actual"], kpi["baseline"])
            })

    return {
        "total_score": dashboard["total_score"],
        "level": dashboard["level"],
        "problem_count": len(problem_indicators),
        "problem_indicators": sorted(problem_indicators, key=lambda x: x["score"])
    }


def get_improvement_suggestion(kpi_key: str, actual: float, baseline: float) -> str:
    """根据KPI类型生成改进建议"""
    suggestions = {
        "order_fulfillment_rate": "建议加强订单跟踪管理，优化配送路线，提高准时交付率",
        "incoming_quality_rate": "建议与供应商签订质量标准协议，制定来料验收检查表，加强入库质检",
        "order_delivery_cycle": "建议优化仓储拣货流程，引入智能路线规划，缩短配送响应时间",
        "logistics_cost_rate": "建议整合配送路线，提高车辆装载率，优化物流资源配置",
        "inventory_loss_rate": "建议改善仓储条件，加强库存盘点管理，优化存储环境温湿度控制",
        "inventory_turnover": "建议优化采购批量，提高采购频次，减少库存积压"
    }
    return suggestions.get(kpi_key, "建议深入分析问题原因，制定针对性改进措施")
