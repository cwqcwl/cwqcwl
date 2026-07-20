App({
  onLaunch() {
    const todos = wx.getStorageSync("todos") || [];
    this.globalData.todos = todos;
  },
  globalData: {
    todos: []
  }
});
