Page({
  data: {
    id: '',
    text: '',
    starred: false,
    originalText: ''
  },

  onLoad(options) {
    const id = options.id;
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' });
      wx.navigateBack();
      return;
    }

    const todos = wx.getStorageSync("todos") || [];
    const todo = todos.find(t => t.id === id);
    if (!todo) {
      wx.showToast({ title: '待办不存在', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.setData({
      id,
      text: todo.text,
      originalText: todo.text,
      starred: todo.starred || false
    });
  },

  onInput(e) {
    this.setData({ text: e.detail.value });
  },

  toggleStar() {
    this.setData({ starred: !this.data.starred });
  },

  onSave() {
    const text = this.data.text.trim();
    if (!text) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    let todos = wx.getStorageSync("todos") || [];
    todos = todos.map(t => {
      if (t.id === this.data.id) {
        return { ...t, text, starred: this.data.starred };
      }
      return t;
    });

    wx.setStorageSync("todos", todos);
    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 600);
  },

  onCancel() {
    if (this.data.text !== this.data.originalText) {
      wx.showModal({
        title: '确认放弃',
        content: '有未保存的修改，确定放弃吗？',
        success: (res) => {
          if (res.confirm) wx.navigateBack();
        }
      });
    } else {
      wx.navigateBack();
    }
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个待办吗？删除后无法恢复。',
      confirmColor: '#ff5960',
      success: (res) => {
        if (res.confirm) {
          let todos = wx.getStorageSync("todos") || [];
          todos = todos.filter(t => t.id !== this.data.id);
          wx.setStorageSync("todos", todos);
          wx.showToast({ title: '已删除', icon: 'success' });
          setTimeout(() => wx.navigateBack(), 600);
        }
      }
    });
  }
});
