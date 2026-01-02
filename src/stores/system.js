/**
 * 系统年份状态管理
 * 用于支持教学软件的年份切换功能
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSystemStore = defineStore('system', () => {
  // 基准年份（数据库数据的年份）
  const BASE_YEAR = 2026
  const FIXED_MONTH = 1   // 固定月份：01月
  const FIXED_DAY = 22    // 固定日期：22日

  // 当前系统年份（可切换）
  const systemYear = ref(BASE_YEAR)

  // 年份偏移量
  const yearOffset = computed(() => systemYear.value - BASE_YEAR)

  // 系统日期对象
  const systemDate = computed(() =>
    new Date(systemYear.value, FIXED_MONTH - 1, FIXED_DAY)
  )

  // 格式化的系统日期（中文）
  const formattedDate = computed(() =>
    `${systemYear.value}年01月22日`
  )

  // ISO 格式的系统日期
  const systemDateISO = computed(() =>
    `${systemYear.value}-01-22`
  )

  // 系统月份（YYYY-MM）
  const systemMonth = computed(() =>
    `${systemYear.value}-01`
  )

  // 上一年
  const prevYear = computed(() => systemYear.value - 1)

  /**
   * 将基准年日期字符串转换为显示年日期
   * @param {string} dateStr - 基准年日期，如 '2026-01-15' 或 '2026年01月15日'
   * @returns {string} 偏移后的日期
   */
  function offsetDate(dateStr) {
    if (!dateStr || yearOffset.value === 0) return dateStr
    // 匹配 2025 或 2026 开头的年份
    return dateStr.replace(/\b(202[56])\b/g, (_, y) =>
      String(parseInt(y) + yearOffset.value)
    )
  }

  /**
   * 将显示年日期转换回基准年日期（用于数据库查询）
   * @param {string} dateStr - 显示年日期
   * @returns {string} 基准年日期
   */
  function deoffsetDate(dateStr) {
    if (!dateStr || yearOffset.value === 0) return dateStr
    const currentYear = systemYear.value
    const prevDisplayYear = currentYear - 1
    // 将当前显示年份转回基准年
    return dateStr
      .replace(new RegExp(`\\b${currentYear}\\b`, 'g'), String(BASE_YEAR))
      .replace(new RegExp(`\\b${prevDisplayYear}\\b`, 'g'), String(BASE_YEAR - 1))
  }

  /**
   * 偏移年份数字
   * @param {number} year - 基准年份（如 2026）
   * @returns {number} 偏移后的年份
   */
  function offsetYear(year) {
    return year + yearOffset.value
  }

  /**
   * 生成带年份的单号
   * @param {string} prefix - 前缀如 'PO-', 'IN-'
   * @param {string} suffix - 后缀如 '0122-001'
   * @returns {string} 完整单号如 'PO-2028-0122-001'
   */
  function generateOrderNo(prefix, suffix) {
    return `${prefix}${systemYear.value}-${suffix}`
  }

  /**
   * 设置系统年份
   * @param {number} year - 年份（2026-2035）
   */
  function setYear(year) {
    if (year >= 2026 && year <= 2035) {
      systemYear.value = year
    }
  }

  return {
    // 常量
    BASE_YEAR,
    FIXED_MONTH,
    FIXED_DAY,
    // 状态
    systemYear,
    // 计算属性
    yearOffset,
    systemDate,
    formattedDate,
    systemDateISO,
    systemMonth,
    prevYear,
    // 方法
    offsetDate,
    deoffsetDate,
    offsetYear,
    generateOrderNo,
    setYear
  }
})
