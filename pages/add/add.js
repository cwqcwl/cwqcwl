// 格式化日期为 YYYY.MM.DD
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1 + '').padStart(2, '0');
  const day = (d.getDate() + '').padStart(2, '0');
  return `${year}.${month}.${day}`;
}

Page({
  data: { text: '' },
  onInput(e) { this.setData({ text: e.detail.value }); },
  onSave() {
    const text = this.data.text.trim();
    if (!text) { wx.showToast({ title: '请输入内容', icon: 'none' }); return; }
    let todos = wx.getStorageSync("todos") || [];
    todos.unshift({ id: Date.now().toString(), text, done: false, createTime: formatDate(new Date()) });
    wx.setStorageSync("todos", todos);
    wx.showToast({ title: '添加成功', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 800);
  },
  onCancel() { wx.navigateBack(); }
});
