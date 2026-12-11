import * as XLSX from 'xlsx'

/**
 * rows: 数据数组
 * columns: [{ label: '昵称', prop: 'nickname', format?: fn }]
 * filename: 文件名（不含扩展名）
 */
export function exportExcel(rows, columns, filename) {
  const data = rows.map(row => {
    const obj = {}
    columns.forEach(c => {
      obj[c.label] = c.format ? c.format(row[c.prop], row) : row[c.prop]
    })
    return obj
  })

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

  const date = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `${filename}_${date}.xlsx`)
}
