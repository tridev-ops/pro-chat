export const getTime = (timeStamp: string) => {
    const dt = new Date(timeStamp)
    const timeString = dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    return timeString
}

export const getDate = (timeStamp: string) => {
    const dt = new Date(timeStamp)
    const today = new Date()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const getWeekStart = (date: Date) =>
        new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate() - ((date.getDay() + 6) % 7)
        ).getTime()

    if (dt.toDateString() === today.toDateString()) {
        return 'Today'
    }

    if (dt.toDateString() === yesterday.toDateString()) {
        return 'Yesterday'
    }

    if (getWeekStart(dt) === getWeekStart(today)) {
        return dt.toLocaleDateString('en-GB', { weekday: 'short' })
    }

    const day = dt.getDate()
    const month = dt.getMonth()
    const year = dt.getFullYear()
    const monthArr = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec'
    ]
    const dateString = `${monthArr[month]} ${day} ${year}`
    return dateString
}