// 格式化日期为 YYYY.MM.DD
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1 + '').padStart(2, '0');
  const day = (d.getDate() + '').padStart(2, '0');
  return `${year}.${month}.${day}`;
}

Page({
  data: {
    todos: [],
    undoneList: [],
    doneList: [],
    undoneCount: 0,
    doneCount: 0
  },

  onShow() {
    this.loadTodos();
  },

  loadTodos() {
    let todos = wx.getStorageSync("todos") || [];

    const done = todos.filter(t => t.done);
    let undone = todos.filter(t => !t.done)
      .sort((a, b) => {
        if (a.starred && !b.starred) return -1;
        if (!a.starred && b.starred) return 1;
        return (a.createTime || '').localeCompare(b.createTime || '');
      });

    this.setData({
      todos,
      undoneList: undone,
      doneList: done,
      undoneCount: undone.length,
      doneCount: done.length
    });
  },

  toggleTodo(e) {
    const id = e.currentTarget.dataset.id;
    let todos = wx.getStorageSync("todos") || [];
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    // 如果是要标记完成，弹出确认
    if (!todo.done) {
      wx.showModal({
        title: '确认完成',
        content: '确定完成「' + todo.text + '」吗？',
        confirmColor: '#4CAF50',
        success: (res) => {
          if (res.confirm) {
            todos = todos.map(t => t.id === id ? { ...t, done: true, doneTime: formatDate(new Date()) } : t);
            wx.setStorageSync("todos", todos);
            this.loadTodos();
          }
        }
      });
    } else {
      // 取消完成不需要确认
      todos = todos.map(t => t.id === id ? { ...t, done: false, doneTime: null } : t);
      wx.setStorageSync("todos", todos);
      this.loadTodos();
    }
  },

  toggleStar(e) {
    const id = e.currentTarget.dataset.id;
    let todos = wx.getStorageSync("todos") || [];
    todos = todos.map(t => t.id === id ? { ...t, starred: !t.starred } : t);
    wx.setStorageSync("todos", todos);
    this.loadTodos();
  },

  // 跳转到编辑页面
  goEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/edit/edit?id=' + id });
  },

  goAdd() {
    wx.navigateTo({ url: '/pages/add/add' });
  },

  // 跳转已完成记录页
  goCompleted() {
    wx.navigateTo({ url: '/pages/completed/completed' });
  },

  // 跳转到日历选择导出页面
  showExportPicker() {
    wx.navigateTo({ url: '/pages/export/export' });
  }
});
