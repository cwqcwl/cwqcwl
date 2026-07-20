Page({
  data: {
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],

    // 开始日期
    startYear: new Date().getFullYear(),
    startMonth: new Date().getMonth(),
    startDay: null,
    startDateStr: '',
    startCalendarDays: [],

    // 结束日期
    endYear: new Date().getFullYear(),
    endMonth: new Date().getMonth(),
    endDay: null,
    endDateStr: '',
    endCalendarDays: [],

    previewCount: null,
    canExport: false
  },

  onShow() {
    this._buildStartCalendar(this.data.startYear, this.data.startMonth);
    this._buildEndCalendar(this.data.endYear, this.data.endMonth);
  },

  // 构建开始日期日历
  _buildStartCalendar(year, month) {
    const days = this._buildCalendar(year, month);
    const selectedDay = this.data.startDay;
    const calendarDays = days.map(d => ({
      ...d,
      selected: !d.empty && d.day === selectedDay
    }));
    this.setData({ startYear: year, startMonth: month, startCalendarDays: calendarDays });
  },

  // 构建结束日期日历
  _buildEndCalendar(year, month) {
    const days = this._buildCalendar(year, month);
    const selectedDay = this.data.endDay;
    const calendarDays = days.map(d => ({
      ...d,
      selected: !d.empty && d.day === selectedDay
    }));
    this.setData({ endYear: year, endMonth: month, endCalendarDays: calendarDays });
  },

  _buildCalendar(year, month) {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const isTodayMonth = today.getFullYear() === year && today.getMonth() === month;

    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push({ empty: true, day: '' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        empty: false,
        day: d,
        isToday: isTodayMonth && today.getDate() === d
      });
    }
    return days;
  },

  // 开始日期导航
  prevStartMonth() {
    let { startYear, startMonth } = this.data;
    startMonth--;
    if (startMonth < 0) { startMonth = 11; startYear--; }
    this._buildStartCalendar(startYear, startMonth);
  },
  nextStartMonth() {
    let { startYear, startMonth } = this.data;
    startMonth++;
    if (startMonth > 11) { startMonth = 0; startYear++; }
    this._buildStartCalendar(startYear, startMonth);
  },

  // 结束日期导航
  prevEndMonth() {
    let { endYear, endMonth } = this.data;
    endMonth--;
    if (endMonth < 0) { endMonth = 11; endYear--; }
    this._buildEndCalendar(endYear, endMonth);
  },
  nextEndMonth() {
    let { endYear, endMonth } = this.data;
    endMonth++;
    if (endMonth > 11) { endMonth = 0; endYear++; }
    this._buildEndCalendar(endYear, endMonth);
  },

  // 选择开始日期
  selectStartDay(e) {
    const idx = e.currentTarget.dataset.idx;
    const dayObj = this.data.startCalendarDays[idx];
    if (dayObj.empty) return;

    const { startYear, startMonth } = this.data;
    const startDateStr = `${startYear}-${(startMonth + 1 + '').padStart(2, '0')}-${(dayObj.day + '').padStart(2, '0')}`;

    const calendarDays = this.data.startCalendarDays.map((d, i) => ({
      ...d,
      selected: i === idx && !d.empty
    }));

    this.setData({
      startCalendarDays: calendarDays,
      startDay: dayObj.day,
      startDateStr
    }, () => {
      this._updatePreview();
    });
  },

  // 选择结束日期
  selectEndDay(e) {
    const idx = e.currentTarget.dataset.idx;
    const dayObj = this.data.endCalendarDays[idx];
    if (dayObj.empty) return;

    const { endYear, endMonth } = this.data;
    const endDateStr = `${endYear}-${(endMonth + 1 + '').padStart(2, '0')}-${(dayObj.day + '').padStart(2, '0')}`;

    const calendarDays = this.data.endCalendarDays.map((d, i) => ({
      ...d,
      selected: i === idx && !d.empty
    }));

    this.setData({
      endCalendarDays: calendarDays,
      endDay: dayObj.day,
      endDateStr
    }, () => {
      this._updatePreview();
    });
  },

  _updatePreview() {
    const { startDateStr, endDateStr } = this.data;
    if (!startDateStr || !endDateStr) {
      this.setData({ previewCount: null, canExport: false });
      return;
    }

    const startTime = new Date(startDateStr).getTime();
    const endTime = new Date(endDateStr + ' 23:59:59').getTime();

    if (startTime > endTime) {
      this.setData({ previewCount: -1, canExport: false });
      return;
    }

    const todos = wx.getStorageSync("todos") || [];
    const count = todos.filter(t => {
      if (!t.done || !t.doneTime) return false;
      const doneMs = new Date(t.doneTime).getTime();
      return doneMs >= startTime && doneMs <= endTime;
    }).length;

    this.setData({ previewCount: count, canExport: count > 0 });
  },

  doExport() {
    if (!this.data.canExport) return;

    const { startDateStr, endDateStr } = this.data;
    const startTime = new Date(startDateStr).getTime();
    const endTime = new Date(endDateStr + ' 23:59:59').getTime();

    const todos = wx.getStorageSync("todos") || [];
    const records = todos
      .filter(t => {
        if (!t.done || !t.doneTime) return false;
        const doneMs = new Date(t.doneTime).getTime();
        return doneMs >= startTime && doneMs <= endTime;
      })
      .sort((a, b) => new Date(a.doneTime) - new Date(b.doneTime));

    // 生成 CSV
    let csv = '\uFEFF';
    csv += `序号,星标,待办内容,创建时间,完成时间\n`;
    records.forEach((t, i) => {
      csv += `${i + 1},"${t.starred ? '是' : '否'}","${t.text}","${t.createTime || '未知'}","${t.doneTime}"\n`;
    });

    const date = new Date();
    const dateStr = `${date.getFullYear()}${(date.getMonth()+1+'').padStart(2,'0')}${(date.getDate()+'').padStart(2,'0')}`;
    const fileName = `待办记录_${startDateStr.replace(/-/g,'')}_至_${endDateStr.replace(/-/g,'')}.csv`;
    const filePath = wx.env.USER_DATA_PATH + '/' + fileName;

    wx.getFileSystemManager().writeFile({
      filePath, data: csv, encoding: 'utf8',
      success: () => {
        wx.shareFileMessage({
          filePath, fileName,
          success: () => {
            wx.showToast({ title: '导出成功', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 1000);
          },
          fail: () => {
            wx.openDocument({
              filePath, showMenu: true, fileType: 'csv',
              success: () => wx.showToast({ title: '已打开', icon: 'success' })
            });
          }
        });
      },
      fail: () => wx.showToast({ title: '导出失败', icon: 'none' })
    });
  }
});
