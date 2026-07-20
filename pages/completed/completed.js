Page({
  data: {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],
    monthRecords: [],
    selectedDay: null,
    selectedDayRecords: [],
    selectedDateLabel: '',
    monthStats: { total: 0, starred: 0, todayCount: 0 }
  },

  onShow() {
    this._buildCalendar(this.data.year, this.data.month);
  },

  // 构建日历数据
  _buildCalendar(year, month) {
    const todos = wx.getStorageSync("todos") || [];
    const allDone = todos.filter(t => t.done && t.doneTime);

    // 本月第一天是周几
    const firstDay = new Date(year, month, 1).getDay();
    // 本月总天数
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // 今天
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

    // 构建日历格子（前补空）
    const calendarDays = [];
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push({ empty: true, day: '', idx: i });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = `${year}-${month}-${d}`;
      const isToday = dayStr === todayStr;
      const recordsOnDay = allDone.filter(t => {
        const dt = new Date(t.doneTime);
        return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === d;
      });
      calendarDays.push({
        empty: false,
        day: d,
        hasRecord: recordsOnDay.length > 0,
        recordCount: recordsOnDay.length,
        isToday,
        selected: false
      });
    }

    // 本月记录
    const monthRecords = allDone
      .filter(t => {
        const dt = new Date(t.doneTime);
        return dt.getFullYear() === year && dt.getMonth() === month;
      })
      .sort((a, b) => new Date(b.doneTime) - new Date(a.doneTime));

    const monthStats = {
      total: monthRecords.length,
      starred: monthRecords.filter(t => t.starred).length,
      todayCount: allDone.filter(t => {
        const dt = new Date(t.doneTime);
        return dt.getFullYear() === today.getFullYear() &&
               dt.getMonth() === today.getMonth() &&
               dt.getDate() === today.getDate();
      }).length
    };

    this.setData({ year, month, calendarDays, monthRecords, monthStats, selectedDay: null, selectedDayRecords: [] });
  },

  prevMonth() {
    let { year, month } = this.data;
    month--;
    if (month < 0) { month = 11; year--; }
    this._buildCalendar(year, month);
  },

  nextMonth() {
    let { year, month } = this.data;
    month++;
    if (month > 11) { month = 0; year++; }
    this._buildCalendar(year, month);
  },

  selectDay(e) {
    const idx = e.currentTarget.dataset.idx;
    const dayObj = this.data.calendarDays[idx];
    if (dayObj.empty) return;

    const { year, month } = this.data;
    const todos = wx.getStorageSync("todos") || [];
    const allDone = todos.filter(t => t.done && t.doneTime);

    const recordsOnDay = allDone
      .filter(t => {
        const dt = new Date(t.doneTime);
        return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === dayObj.day;
      })
      .sort((a, b) => new Date(b.doneTime) - new Date(a.doneTime));

    // 更新选中状态
    const calendarDays = this.data.calendarDays.map((d, i) => ({
      ...d,
      selected: i === idx && !d.empty
    }));

    const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const selectedDateLabel = `${year}年${monthNames[month]}${dayObj.day}日`;

    this.setData({ calendarDays, selectedDay: dayObj.day, selectedDayRecords: recordsOnDay, selectedDateLabel });
  },

  // 导出本月记录
  exportMonth() {
    const { year, month, monthRecords } = this.data;
    if (monthRecords.length === 0) {
      wx.showToast({ title: '本月无记录', icon: 'none' });
      return;
    }
    const startStr = `${year}-${(month + 1 + '').padStart(2, '0')}-01`;
    const endDay = new Date(year, month + 1, 0).getDate();
    const endStr = `${year}-${(month + 1 + '').padStart(2, '0')}-${endDay}`;
    this._exportRecords(monthRecords, startStr, endStr);
  },

  _exportRecords(records, startStr, endStr) {
    let csv = '\uFEFF';
    csv += `序号,星标,待办内容,创建时间,完成时间\n`;
    records.forEach((t, i) => {
      csv += `${i + 1},"${t.starred ? '是' : '否'}","${t.text}","${t.createTime || '未知'}","${t.doneTime}"\n`;
    });

    const date = new Date();
    const dateStr = `${date.getFullYear()}${(date.getMonth()+1+'').padStart(2,'0')}${(date.getDate()+'').padStart(2,'0')}`;
    const fileName = `待办记录_${startStr.replace(/-/g,'')}_至_${endStr.replace(/-/g,'')}.csv`;
    const filePath = wx.env.USER_DATA_PATH + '/' + fileName;

    wx.getFileSystemManager().writeFile({
      filePath, data: csv, encoding: 'utf8',
      success: () => {
        wx.shareFileMessage({
          filePath, fileName,
          success: () => wx.showToast({ title: '导出成功', icon: 'success' }),
          fail: () => {
            wx.openDocument({
              filePath, showMenu: true, fileType: 'csv',
              success: () => wx.showToast({ title: '已打开，可长按保存', icon: 'success' }),
              fail: () => {
                wx.showModal({
                  title: '无法导出',
                  content: '当前环境不支持分享与打开文件，请稍后在微信中重试导出。',
                  showCancel: false,
                  confirmText: '我知道了'
                });
              }
            });
          }
        });
      },
      fail: () => wx.showToast({ title: '导出失败', icon: 'none' })
    });
  }
});
